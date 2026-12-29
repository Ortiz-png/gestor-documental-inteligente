from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin
from app.models.entities import Documento, RolEnum, Usuario
from app.schemas.schemas import UsuarioEstadoUpdate, UsuarioOut, UsuarioRoleUpdate

router = APIRouter(prefix="/api/v1/usuarios", tags=["Usuarios y Roles"])


def _count_active_admins(db: Session) -> int:
    return (
        db.scalar(
            select(func.count(Usuario.id)).where(
                Usuario.rol == RolEnum.ADMIN.value,
                Usuario.activo.is_(True),
            )
        )
        or 0
    )


@router.get("", response_model=list[UsuarioOut])
def list_users(
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> list[UsuarioOut]:
    users = db.scalars(select(Usuario).order_by(Usuario.creado_en.desc())).all()
    counts = dict(
        db.execute(
            select(Documento.usuario_id, func.count(Documento.id))
            .where(Documento.eliminado.is_(False))
            .group_by(Documento.usuario_id)
        ).all()
    )
    return [
        UsuarioOut(
            id=u.id,
            nombre=u.nombre,
            email=u.email,
            rol=u.rol,
            activo=u.activo,
            creado_en=u.creado_en,
            total_documentos=counts.get(u.id, 0),
        )
        for u in users
    ]


@router.patch("/{user_id}/rol", response_model=UsuarioOut)
def update_user_role(
    user_id: int,
    payload: UsuarioRoleUpdate,
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> UsuarioOut:
    user = db.get(Usuario, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado.")

    if user.rol == RolEnum.ADMIN.value and payload.rol != RolEnum.ADMIN and _count_active_admins(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede revocar el último administrador activo del sistema.",
        )

    user.rol = payload.rol.value
    db.commit()
    db.refresh(user)
    return UsuarioOut(
        id=user.id, nombre=user.nombre, email=user.email, rol=user.rol, activo=user.activo, creado_en=user.creado_en
    )


@router.patch("/{user_id}/estado", response_model=UsuarioOut)
def update_user_status(
    user_id: int,
    payload: UsuarioEstadoUpdate,
    _admin: Annotated[Usuario, Depends(require_admin)],
    db: Annotated[Session, Depends(get_db)],
) -> UsuarioOut:
    user = db.get(Usuario, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado.")

    if user.rol == RolEnum.ADMIN.value and not payload.activo and _count_active_admins(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede desactivar al último administrador activo.",
        )

    user.activo = payload.activo
    db.commit()
    db.refresh(user)
    return UsuarioOut(
        id=user.id, nombre=user.nombre, email=user.email, rol=user.rol, activo=user.activo, creado_en=user.creado_en
    )
