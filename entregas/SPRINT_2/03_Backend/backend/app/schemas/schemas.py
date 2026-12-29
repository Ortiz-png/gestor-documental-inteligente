from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.entities import EstadoDocEnum, RolEnum


# --- Auth & Usuarios ---
class RegisterRequest(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    usuario: "UsuarioOut"


class ProfileUpdateRequest(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=120)
    password_actual: str | None = Field(default=None, min_length=1, max_length=128)
    password_nueva: str | None = Field(default=None, min_length=8, max_length=128)


class UsuarioRoleUpdate(BaseModel):
    rol: RolEnum


class UsuarioEstadoUpdate(BaseModel):
    activo: bool


class UsuarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nombre: str
    email: str
    rol: str
    activo: bool
    creado_en: datetime
    total_documentos: int = 0


# --- Categorías ---
class CategoriaCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)
    descripcion: str = Field(default="", max_length=500)


class CategoriaUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=100)
    descripcion: str | None = Field(default=None, max_length=500)
    activa: bool | None = None


class CategoriaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nombre: str
    descripcion: str
    activa: bool
    creado_en: datetime
    total_documentos: int = 0


# --- Análisis IA & Documentos ---
class HallazgoOut(BaseModel):
    tipo: str
    texto: str


class AnalisisIAOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    resumen: str
    palabras_clave: list[str]
    categoria_sugerida: str
    puntaje_calidad: float
    hallazgos: list[dict]
    estado_ia: str
    generado_en: datetime


class DocumentoUpdate(BaseModel):
    titulo: str | None = Field(default=None, min_length=2, max_length=200)
    categoria_id: int | None = None
    estado: EstadoDocEnum | None = None


class DocumentoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    titulo: str
    nombre_archivo: str
    tipo_mime: str
    tamano_bytes: int
    estado: str
    usuario_id: int
    usuario_nombre: str = ""
    categoria_id: int
    categoria_nombre: str = ""
    creado_en: datetime
    actualizado_en: datetime
    analisis_ia: AnalisisIAOut | None = None


class DocumentoDetalleOut(DocumentoOut):
    texto_extraido: str = ""


class DocumentoListResponse(BaseModel):
    total: int
    page: int
    limit: int
    items: list[DocumentoOut]


# --- Búsquedas ---
class BusquedaItemOut(BaseModel):
    documento: DocumentoOut
    relevancia: float
    snippet: str


class BusquedaResponse(BaseModel):
    termino: str
    total: int
    items: list[BusquedaItemOut]


class HistorialOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    termino_busqueda: str
    resultados_encontrados: int
    fecha_consulta: datetime


# --- Dashboard ---
class DashboardMetricasOut(BaseModel):
    total_documentos: int
    procesados_ia: int
    porcentaje_procesados: float
    categorias_activas: int
    categorias_totales: int
    calidad_promedio: float
    distribucion_categorias: list[dict]
    tendencia_semanal: list[dict]
