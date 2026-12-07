from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import init_db
from app.routers import auth, busquedas, categorias, dashboard, documentos, usuarios


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "API REST del Gestor Documental Inteligente (Proyecto #21 SENA ADSO Ficha 3407799). "
        "Incluye autenticación JWT/RBAC, gestión de categorías, carga segura de documentos "
        "(PDF/DOCX/TXT), extracción automática de texto, resúmenes con IA y búsqueda Full-Text."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Sistema"])
def health_check() -> dict:
    return {"status": "ok", "app": settings.app_name, "version": settings.app_version}


app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(categorias.router)
app.include_router(documentos.router)
app.include_router(busquedas.router)
app.include_router(dashboard.router)
