"""Script semilla reproducible para inicializar usuarios, categorías y documentos demo."""
from pathlib import Path

from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal, init_db
from app.core.security import hash_password
from app.models.entities import AnalisisIA, Categoria, Documento, EstadoDocEnum, RolEnum, Usuario
from app.services.ai_service import analyze_document

SEED_DOCS = [
    (
        "Arquitectura Backend FastAPI y PostgreSQL",
        "arquitectura_fastapi_v2.txt",
        "Técnico",
        EstadoDocEnum.APROBADO.value,
        "El backend del Gestor Documental Inteligente se implementa en Python 3.12 con FastAPI y PostgreSQL 18. "
        "Incluye autenticación OAuth2 con JWT y Argon2id, validación estricta de archivos PDF/DOCX/TXT, "
        "extracción automática de texto e índices GIN para búsqueda Full-Text Search.",
    ),
    (
        "Contrato de Confidencialidad Proveedores TI",
        "nda_proveedores_2026.txt",
        "Contratos",
        EstadoDocEnum.REVISION.value,
        "Cláusula de confidencialidad: las partes se comprometen a proteger la información técnica, credenciales "
        "y código fuente durante 36 meses conforme a la Ley 1581 de 2012 de protección de datos personales.",
    ),
    (
        "Presupuesto Anual Infraestructura Cloud 2026",
        "presupuesto_infra_2026.txt",
        "Finanzas",
        EstadoDocEnum.APROBADO.value,
        "El presupuesto anual contempla servidores Linux para FastAPI, instancia PostgreSQL 18 con respaldos diarios "
        "automatizados y cuota de procesamiento IA para resúmenes ejecutivos y clasificación documental.",
    ),
    (
        "Guía de Pruebas Funcionales con Pytest",
        "guia_pytest_adso.txt",
        "Académico",
        EstadoDocEnum.APROBADO.value,
        "Manual práctico ADSO Ficha 3407799 para ejecutar pruebas automatizadas en FastAPI con pytest y httpx TestClient "
        "validando autenticación JWT, control RBAC, carga de documentos y búsquedas inteligentes.",
    ),
]


def run_seed() -> None:
    init_db()
    storage = Path(settings.storage_dir)
    storage.mkdir(parents=True, exist_ok=True)

    with SessionLocal() as db:
        admin = db.scalar(select(Usuario).where(Usuario.email == "admin@documind.local"))
        if not admin:
            admin = Usuario(
                nombre="Santiago Ortiz Claros",
                email="admin@documind.local",
                password_hash=hash_password("Admin1234!"),
                rol=RolEnum.ADMIN.value,
                activo=True,
            )
            db.add(admin)

        demo_user = db.scalar(select(Usuario).where(Usuario.email == "usuario@documind.local"))
        if not demo_user:
            demo_user = Usuario(
                nombre="Laura Mendoza",
                email="usuario@documind.local",
                password_hash=hash_password("Usuario1234!"),
                rol=RolEnum.USUARIO.value,
                activo=True,
            )
            db.add(demo_user)
        db.flush()

        base_cats = [
            ("Técnico", "Documentación de arquitectura, APIs, manuales y guías de despliegue."),
            ("Contratos", "Acuerdos de confidencialidad, políticas y anexos legales."),
            ("Finanzas", "Presupuestos, reportes de costos e informes financieros."),
            ("Académico", "Entregables ADSO, SRS, actas de sprint y guías de pruebas."),
        ]
        cat_map: dict[str, Categoria] = {}
        for nombre, desc in base_cats:
            cat = db.scalar(select(Categoria).where(Categoria.nombre == nombre))
            if not cat:
                cat = Categoria(nombre=nombre, descripcion=desc, activa=True)
                db.add(cat)
                db.flush()
            cat_map[nombre] = cat

        existing_titles = set(db.scalars(select(Documento.titulo)).all())
        active_names = list(cat_map.keys())
        for titulo, fname, cat_name, estado, content in SEED_DOCS:
            if titulo in existing_titles:
                continue
            fpath = storage / f"seed_{fname}"
            fpath.write_text(content, encoding="utf-8")
            doc = Documento(
                titulo=titulo,
                nombre_archivo=fname,
                ruta_almacenamiento=str(fpath.resolve()),
                tipo_mime="text/plain",
                tamano_bytes=fpath.stat().st_size,
                texto_extraido=content,
                estado=estado,
                usuario_id=admin.id,
                categoria_id=cat_map[cat_name].id,
            )
            db.add(doc)
            db.flush()
            ai_data = analyze_document(content, titulo, active_names, cat_name)
            db.add(AnalisisIA(documento_id=doc.id, **ai_data))

        db.commit()
    print("SEED_OK: admin@documind.local / Admin1234! | usuario@documind.local / Usuario1234!")


if __name__ == "__main__":
    run_seed()
