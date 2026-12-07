import re
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import AnalisisIA, Documento, HistorialConsulta, RolEnum, Usuario
from app.routers.documentos import serialize_documento
from app.schemas.schemas import BusquedaItemOut, BusquedaResponse, HistorialOut

router = APIRouter(prefix="/api/v1/busquedas", tags=["Búsquedas Inteligentes"])


def _build_snippet(text: str, query: str, radius: int = 90) -> str:
    clean = re.sub(r"\s+", " ", text or "").strip()
    if not clean:
        return ""
    if not query:
        return clean[:180] + ("..." if len(clean) > 180 else "")

    idx = clean.lower().find(query.lower())
    if idx == -1:
        return clean[:180] + ("..." if len(clean) > 180 else "")

    start = max(0, idx - radius)
    end = min(len(clean), idx + len(query) + radius)
    prefix = "..." if start > 0 else ""
    suffix = "..." if end < len(clean) else ""
    return f"{prefix}{clean[start:end]}{suffix}"


def _score_relevance(doc: Documento, query: str) -> float:
    if not query:
        return 1.0
    q = query.lower()
    score = 0.0
    if q in doc.titulo.lower():
        score += 3.0
    if doc.analisis_ia and q in doc.analisis_ia.resumen.lower():
        score += 2.0
    if doc.analisis_ia and any(q in k.lower() for k in (doc.analisis_ia.palabras_clave or [])):
        score += 2.0
    hits = doc.texto_extraido.lower().count(q)
    score += min(hits * 0.5, 3.0)
    return round(score, 2)


@router.get("", response_model=BusquedaResponse)
def search_documents(
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    q: str = Query(default="", max_length=255),
    categoria_id: int | None = Query(default=None),
    estado: str | None = Query(default=None),
) -> BusquedaResponse:
    term = q.strip()
    filters = [Documento.eliminado.is_(False)]
    if current_user.rol != RolEnum.ADMIN.value:
        filters.append(Documento.usuario_id == current_user.id)
    if categoria_id is not None:
        filters.append(Documento.categoria_id == categoria_id)
    if estado:
        filters.append(Documento.estado == estado)

    stmt = (
        select(Documento)
        .outerjoin(AnalisisIA, AnalisisIA.documento_id == Documento.id)
        .options(
            selectinload(Documento.usuario),
            selectinload(Documento.categoria),
            selectinload(Documento.analisis_ia),
        )
        .where(*filters)
    )

    if term:
        like_pat = f"%{term}%"
        stmt = stmt.where(
            or_(
                Documento.titulo.ilike(like_pat),
                Documento.nombre_archivo.ilike(like_pat),
                Documento.texto_extraido.ilike(like_pat),
                AnalisisIA.resumen.ilike(like_pat),
            )
        )

    docs = db.scalars(stmt.order_by(Documento.creado_en.desc()).limit(50)).all()
    scored = [
        BusquedaItemOut(
            documento=serialize_documento(d),
            relevancia=_score_relevance(d, term),
            snippet=_build_snippet(d.texto_extraido or (d.analisis_ia.resumen if d.analisis_ia else ""), term),
        )
        for d in docs
    ]
    scored.sort(key=lambda item: item.relevancia, reverse=True)

    if term:
        db.add(
            HistorialConsulta(
                usuario_id=current_user.id,
                termino_busqueda=term,
                resultados_encontrados=len(scored),
            )
        )
        db.commit()

    return BusquedaResponse(termino=term, total=len(scored), items=scored)


@router.get("/historial", response_model=list[HistorialOut])
def get_search_history(
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> list[HistorialOut]:
    rows = db.scalars(
        select(HistorialConsulta)
        .where(HistorialConsulta.usuario_id == current_user.id)
        .order_by(HistorialConsulta.fecha_consulta.desc())
        .limit(20)
    ).all()
    seen: set[str] = set()
    unique: list[HistorialOut] = []
    for r in rows:
        key = r.termino_busqueda.lower()
        if key not in seen:
            seen.add(key)
            unique.append(HistorialOut.model_validate(r))
        if len(unique) >= 5:
            break
    return unique
