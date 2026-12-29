# Evidencia Sprint 2 — Backend, Base de Datos y API REST (DocuMind IA)

- **Aprendiz:** Santiago Ortiz Claros (Ficha 3407799)
- **Proyecto:** #21 — Gestor Documental Inteligente (`DocuMind IA`)
- **Stack Obligatorio:** Python 3.12 + FastAPI + PostgreSQL 18 (SQLAlchemy 2 + GIN FTS)
- **Repositorio:** https://github.com/Ortiz-png/gestor-documental-inteligente (rama `develop`)

## Módulos Implementados y Verificados (17 Endpoints OpenAPI `/docs`)
1. **Autenticación y Seguridad (`/api/v1/auth/*`):** Registro, Login JWT (HS256), hashing Argon2id (`pwdlib`), perfil y RBAC (`admin` / `usuario`).
2. **Gestión de Usuarios (`/api/v1/usuarios/*`):** Listado, activación/desactivación lógica y cambio de rol protegido.
3. **Categorías (`/api/v1/categorias/*`):** CRUD completo con unicidad y desactivación lógica.
4. **Documentos (`/api/v1/documentos/*`):** Carga multipart (PDF/DOCX/TXT <= 10 MB), validación de magic bytes, extracción de texto (`pypdf` / `python-docx`), estados ISO 15489, descarga segura y protección anti-BOLA.
5. **Motor IA y Búsqueda Full-Text (`/api/v1/busquedas`, `/api/v1/dashboard/resumen`):** Resumen automático, palabras clave, puntaje de calidad, búsqueda FTS con snippets e indicadores KPI.

## Resultado de Pruebas Automatizadas (`pytest`)
- `test_health_check` — **PASSED**
- `test_auth_register_login_and_profile` — **PASSED**
- `test_rbac_categories_and_users` — **PASSED**
- `test_document_upload_extraction_ai_search_bola_and_dashboard` — **PASSED**
- **Total:** 4/4 PASSED (100%)
