from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import (
    BigInteger,
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class RolEnum(str, Enum):
    ADMIN = "admin"
    USUARIO = "usuario"


class EstadoDocEnum(str, Enum):
    BORRADOR = "Borrador"
    REVISION = "Revisión"
    APROBADO = "Aprobado"
    ARCHIVADO = "Archivado"


class Usuario(Base):
    __tablename__ = "usuarios"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(150), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    rol: Mapped[str] = mapped_column(String(20), default=RolEnum.USUARIO.value, nullable=False)
    activo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    documentos: Mapped[list["Documento"]] = relationship("Documento", back_populates="usuario")
    consultas: Mapped[list["HistorialConsulta"]] = relationship("HistorialConsulta", back_populates="usuario")


class Categoria(Base):
    __tablename__ = "categorias"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nombre: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    descripcion: Mapped[str] = mapped_column(Text, default="", nullable=False)
    activa: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    documentos: Mapped[list["Documento"]] = relationship("Documento", back_populates="categoria")


class Documento(Base):
    __tablename__ = "documentos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    titulo: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    nombre_archivo: Mapped[str] = mapped_column(String(255), nullable=False)
    ruta_almacenamiento: Mapped[str] = mapped_column(Text, nullable=False)
    tipo_mime: Mapped[str] = mapped_column(String(100), nullable=False)
    tamano_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    texto_extraido: Mapped[str] = mapped_column(Text, default="", nullable=False)
    estado: Mapped[str] = mapped_column(String(20), default=EstadoDocEnum.BORRADOR.value, nullable=False, index=True)
    eliminado: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)

    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False, index=True)
    categoria_id: Mapped[int] = mapped_column(ForeignKey("categorias.id"), nullable=False, index=True)
    creado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    actualizado_en: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="documentos")
    categoria: Mapped["Categoria"] = relationship("Categoria", back_populates="documentos")
    analisis_ia: Mapped["AnalisisIA | None"] = relationship(
        "AnalisisIA", back_populates="documento", uselist=False, cascade="all, delete-orphan"
    )


class AnalisisIA(Base):
    __tablename__ = "analisis_ia"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    documento_id: Mapped[int] = mapped_column(ForeignKey("documentos.id"), unique=True, nullable=False)
    resumen: Mapped[str] = mapped_column(Text, default="", nullable=False)
    palabras_clave: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    categoria_sugerida: Mapped[str] = mapped_column(String(100), default="", nullable=False)
    puntaje_calidad: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    hallazgos: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
    estado_ia: Mapped[str] = mapped_column(String(30), default="completado", nullable=False)
    generado_en: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    documento: Mapped["Documento"] = relationship("Documento", back_populates="analisis_ia")


class HistorialConsulta(Base):
    __tablename__ = "historial_consultas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuarios.id"), nullable=False, index=True)
    termino_busqueda: Mapped[str] = mapped_column(String(255), nullable=False)
    resultados_encontrados: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    fecha_consulta: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="consultas")
