from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import AnalisisIA, Categoria, Documento, EstadoDocEnum, RolEnum, Usuario, utc_now
from app.schemas.schemas import (
    AnalisisIAOut,
    DocumentoDetalleOut,
    DocumentoListResponse,
    DocumentoOut,
    DocumentoUpdate,
)
from app.services.ai_service import analyze_document
from app.services.extractor_service import extract_text_from_file, validate_and_store_file

router = APIRouter(prefix="/api/v1/documentos", tags=["Documentos y Análisis IA"])


def serialize_documento(doc: Documento, include_text: bool = False) -> DocumentoOut | DocumentoDetalleOut:
    analisis = None
    if doc.analisis_ia:
        analisis = AnalisisIAOut.model_validate(doc.analisis_ia)
    base_data = {
        "id": doc.id,
        "titulo": doc.titulo,
        "nombre_archivo": doc.nombre_archivo,
        "tipo_mime": doc.tipo_mime,
        "tamano_bytes": doc.tamano_bytes,
        "estado": doc.estado,
        "usuario_id": doc.usuario_id,
        "usuario_nombre": doc.usuario.nombre if doc.usuario else "",
        "categoria_id": doc.categoria_id,
        "categoria_nombre": doc.categoria.nombre if doc.categoria else "",
        "creado_en": doc.creado_en,
        "actualizado_en": doc.actualizado_en,
        "analisis_ia": analisis,
    }
    if include_text:
        return DocumentoDetalleOut(**base_data, texto_extraido=doc.texto_extraido)
    return DocumentoOut(**base_data)


def _get_doc_or_404(db: Session, doc_id: int) -> Documento:
    stmt = (
        select(Documento)
        .options(
            selectinload(Documento.usuario),
            selectinload(Documento.categoria),
            selectinload(Documento.analisis_ia),
        )
        .where(Documento.id == doc_id, Documento.eliminado.is_(False))
    )
    doc = db.scalar(stmt)
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Documento no encontrado.")
    return doc


def _assert_can_access(doc: Documento, user: Usuario) -> None:
    if user.rol != RolEnum.ADMIN.value and doc.usuario_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para acceder o modificar este documento.",
        )


@router.post("", response_model=DocumentoDetalleOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    titulo: Annotated[str, Form(min_length=2, max_length=200)],
    categoria_id: Annotated[int, Form()],
    archivo: Annotated[UploadFile, File()],
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentoDetalleOut:
    categoria = db.get(Categoria, categoria_id)
    if not categoria or not categoria.activa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoría no encontrada o inactiva.")

    orig_name, stored_path, mime_type, size_bytes = await validate_and_store_file(archivo)
    extracted_text = extract_text_from_file(stored_path, mime_type)

    active_cats = list(db.scalars(select(Categoria.nombre).where(Categoria.activa.is_(True))).all())
    ai_data = analyze_document(extracted_text, titulo.strip(), active_cats, categoria.nombre)

    doc = Documento(
        titulo=titulo.strip(),
        nombre_archivo=orig_name,
        ruta_almacenamiento=stored_path,
        tipo_mime=mime_type,
        tamano_bytes=size_bytes,
        texto_extraido=extracted_text,
        estado=EstadoDocEnum.REVISION.value,
        usuario_id=current_user.id,
        categoria_id=categoria.id,
    )
    db.add(doc)
    db.flush()

    analisis = AnalisisIA(documento_id=doc.id, **ai_data)
    db.add(analisis)
    db.commit()

    saved = _get_doc_or_404(db, doc.id)
    return serialize_documento(saved, include_text=True)  # type: ignore[return-value]


@router.get("", response_model=DocumentoListResponse)
def list_documents(
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    categoria_id: int | None = Query(default=None),
    estado: str | None = Query(default=None),
) -> DocumentoListResponse:
    filters = [Documento.eliminado.is_(False)]
    if current_user.rol != RolEnum.ADMIN.value:
        filters.append(Documento.usuario_id == current_user.id)
    if categoria_id is not None:
        filters.append(Documento.categoria_id == categoria_id)
    if estado:
        filters.append(Documento.estado == estado)

    total = db.scalar(select(func.count(Documento.id)).where(*filters)) or 0
    stmt = (
        select(Documento)
        .options(
            selectinload(Documento.usuario),
            selectinload(Documento.categoria),
            selectinload(Documento.analisis_ia),
        )
        .where(*filters)
        .order_by(Documento.creado_en.desc())
        .offset((page - 1) * limit)
        .limit(limit)
    )
    docs = db.scalars(stmt).all()
    return DocumentoListResponse(
        total=total,
        page=page,
        limit=limit,
        items=[serialize_documento(d) for d in docs],
    )


@router.get("/{doc_id}", response_model=DocumentoDetalleOut)
def get_document(
    doc_id: int,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentoDetalleOut:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)
    return serialize_documento(doc, include_text=True)  # type: ignore[return-value]


@router.patch("/{doc_id}", response_model=DocumentoDetalleOut)
def update_document(
    doc_id: int,
    payload: DocumentoUpdate,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentoDetalleOut:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)

    if payload.titulo is not None:
        doc.titulo = payload.titulo.strip()
    if payload.categoria_id is not None:
        cat = db.get(Categoria, payload.categoria_id)
        if not cat or not cat.activa:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoría no encontrada o inactiva.")
        doc.categoria_id = cat.id
    if payload.estado is not None:
        doc.estado = payload.estado.value

    doc.actualizado_en = utc_now()
    db.commit()
    refreshed = _get_doc_or_404(db, doc.id)
    return serialize_documento(refreshed, include_text=True)  # type: ignore[return-value]


@router.delete("/{doc_id}", status_code=status.HTTP_200_OK)
def delete_document(
    doc_id: int,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> dict:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)
    doc.eliminado = True
    doc.actualizado_en = utc_now()
    db.commit()
    return {"detail": "Documento eliminado lógicamente.", "id": doc_id}


@router.get("/{doc_id}/descargar")
def download_document(
    doc_id: int,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> FileResponse:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)
    path = Path(doc.ruta_almacenamiento)
    if not path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archivo físico no disponible en disco.")
    return FileResponse(path=str(path), filename=doc.nombre_archivo, media_type=doc.tipo_mime)


@router.post("/{doc_id}/reprocesar", response_model=DocumentoDetalleOut)
def reprocess_document_ai(
    doc_id: int,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> DocumentoDetalleOut:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)

    if Path(doc.ruta_almacenamiento).exists():
        doc.texto_extraido = extract_text_from_file(doc.ruta_almacenamiento, doc.tipo_mime)

    active_cats = list(db.scalars(select(Categoria.nombre).where(Categoria.activa.is_(True))).all())
    ai_data = analyze_document(doc.texto_extraido, doc.titulo, active_cats, doc.categoria.nombre)

    if doc.analisis_ia:
        for key, value in ai_data.items():
            setattr(doc.analisis_ia, key, value)
        doc.analisis_ia.generado_en = utc_now()
    else:
        db.add(AnalisisIA(documento_id=doc.id, **ai_data))

    doc.actualizado_en = utc_now()
    db.commit()
    refreshed = _get_doc_or_404(db, doc.id)
    return serialize_documento(refreshed, include_text=True)  # type: ignore[return-value]


@router.get("/{doc_id}/exportar")
def export_document_metadata(
    doc_id: int,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> JSONResponse:
    doc = _get_doc_or_404(db, doc_id)
    _assert_can_access(doc, current_user)
    payload = serialize_documento(doc, include_text=False).model_dump(mode="json")
    return JSONResponse(
        content=payload,
        headers={"Content-Disposition": f'attachment; filename="ficha_documento_{doc.id}.json"'},
    )
