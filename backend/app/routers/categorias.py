from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_admin
from app.models.entities import Categoria, Documento, Usuario
from app.schemas.schemas import CategoriaCreate, CategoriaOut, CategoriaUpdate

router = APIRouter(prefix="/api/v1/categorias", tags=["Categorías"])


@router.get("", response_model=list[CategoriaOut])
def list_categories(
    _user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    incluir_inactivas: bool = Query(default=False),
) -> list[CategoriaOut]:
    stmt = select(Categoria).order_by(Categoria.nombre.asc())
    if not incluir_inactivas:
        stmt = stmt.where(Categoria.activa.is_(True))
    cats = db.scalars(stmt).all()

    counts = dict(
        db.execute(
            select(Documento.categoria_id, func.count(Documento.id))
            .where(Documento.eliminado.is_(False))
            .group_by(Documento.categoria_id)
        ).all()
    )
    return [
        CategoriaOut(
            id=c.id,
            nombre=c.nombre,
            descripcion=c.descripcion,
            activa=c.activa,
            creado_en=c.creado_en,
            total_documentos=counts.get(c.id, 0),
        )
        for c in cats
    ]


@router.post("", response_model=CategoriaOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoriaCreate,
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> CategoriaOut:
    nombre = payload.nombre.strip()
    dup = db.scalar(select(Categoria).where(func.lower(Categoria.nombre) == nombre.lower()))
    if dup:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe una categoría con ese nombre.")

    cat = Categoria(nombre=nombre, descripcion=payload.descripcion.strip(), activa=True)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return CategoriaOut(
        id=cat.id, nombre=cat.nombre, descripcion=cat.descripcion, activa=cat.activa, creado_en=cat.creado_en
    )


@router.patch("/{categoria_id}", response_model=CategoriaOut)
def update_category(
    categoria_id: int,
    payload: CategoriaUpdate,
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> CategoriaOut:
    cat = db.get(Categoria, categoria_id)
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoría no encontrada.")

    if payload.nombre is not None:
        nuevo = payload.nombre.strip()
        dup = db.scalar(
            select(Categoria).where(func.lower(Categoria.nombre) == nuevo.lower(), Categoria.id != categoria_id)
        )
        if dup:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ya existe otra categoría con ese nombre.")
        cat.nombre = nuevo

    if payload.descripcion is not None:
        cat.descripcion = payload.descripcion.strip()
    if payload.activa is not None:
        cat.activa = payload.activa

    db.commit()
    db.refresh(cat)
    return CategoriaOut(
        id=cat.id, nombre=cat.nombre, descripcion=cat.descripcion, activa=cat.activa, creado_en=cat.creado_en
    )


@router.delete("/{categoria_id}", response_model=CategoriaOut)
def deactivate_category(
    categoria_id: int,
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> CategoriaOut:
    cat = db.get(Categoria, categoria_id)
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Categoría no encontrada.")
    cat.activa = False
    db.commit()
    db.refresh(cat)
    return CategoriaOut(
        id=cat.id, nombre=cat.nombre, descripcion=cat.descripcion, activa=cat.activa, creado_en=cat.creado_en
    )
