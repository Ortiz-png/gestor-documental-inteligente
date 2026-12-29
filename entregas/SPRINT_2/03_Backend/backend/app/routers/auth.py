from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token, get_current_user, hash_password, verify_password
from app.models.entities import Documento, RolEnum, Usuario
from app.schemas.schemas import LoginRequest, ProfileUpdateRequest, RegisterRequest, TokenResponse, UsuarioOut

router = APIRouter(prefix="/api/v1/auth", tags=["Autenticación"])


def _to_usuario_out(db: Session, user: Usuario) -> UsuarioOut:
    total_docs = db.scalar(
        select(func.count(Documento.id)).where(Documento.usuario_id == user.id, Documento.eliminado.is_(False))
    ) or 0
    return UsuarioOut(
        id=user.id,
        nombre=user.nombre,
        email=user.email,
        rol=user.rol,
        activo=user.activo,
        creado_en=user.creado_en,
        total_documentos=total_docs,
    )


@router.post("/register", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Annotated[Session, Depends(get_db)]) -> UsuarioOut:
    existing = db.scalar(select(Usuario).where(func.lower(Usuario.email) == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="El correo ya está registrado.")

    user = Usuario(
        nombre=payload.nombre.strip(),
        email=payload.email.lower().strip(),
        password_hash=hash_password(payload.password),
        rol=RolEnum.USUARIO.value,
        activo=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _to_usuario_out(db, user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Annotated[Session, Depends(get_db)]) -> TokenResponse:
    user = db.scalar(select(Usuario).where(func.lower(Usuario.email) == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos.",
        )
    if not user.activo:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="La cuenta se encuentra desactivada.",
        )

    token = create_access_token(user_id=user.id, rol=user.rol)
    return TokenResponse(access_token=token, usuario=_to_usuario_out(db, user))


@router.get("/me", response_model=UsuarioOut)
def get_me(
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> UsuarioOut:
    return _to_usuario_out(db, current_user)


@router.patch("/me", response_model=UsuarioOut)
def update_me(
    payload: ProfileUpdateRequest,
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
) -> UsuarioOut:
    if payload.nombre is not None:
        current_user.nombre = payload.nombre.strip()

    if payload.password_nueva is not None:
        if not payload.password_actual or not verify_password(payload.password_actual, current_user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La contraseña actual es incorrecta.",
            )
        current_user.password_hash = hash_password(payload.password_nueva)

    db.commit()
    db.refresh(current_user)
    return _to_usuario_out(db, current_user)
