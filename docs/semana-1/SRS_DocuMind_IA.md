# Especificación de Requisitos de Software (SRS) — DocuMind IA

> **Proyecto #21 (Nivel Avanzado):** Gestor Documental Inteligente (`DocuMind IA`)  
> **Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO) — SENA · Ficha `3407799`  
> **Aprendiz:** Santiago Ortiz Claros  
> **Estándares aplicados:** ISO/IEC/IEEE 29148:2018 (Cláusula 9.6) · IEEE 830 · ISO 15489-1 · ISO/IEC 25010 · OWASP API Top 10 (2023) · Ley 1581 de 2012 (CO)  
> **Stack obligatorio:** Python 3.12 · FastAPI · PostgreSQL 18 (SQLAlchemy 2 + Índice GIN FTS) · Motor IA  
> **Versión:** `2.1` (Línea Base Semana 1 + Trazabilidad Semana 2) · **Fecha:** 7 de diciembre de 2026  
> **Versión Word (.docx):** [SRS_Gestor_Documental_Inteligente.docx](SRS_Gestor_Documental_Inteligente.docx)

---

## Tabla de Contenido

1. [Introducción, Alcance y Modelo del Sistema](#1-introducción-alcance-y-modelo-del-sistema)
2. [Actores y Roles del Sistema (RBAC)](#2-actores-y-roles-del-sistema-rbac)
3. [Perspectiva, Arquitectura, Modos de Operación y Restricciones](#3-perspectiva-arquitectura-modos-de-operación-y-restricciones)
4. [Requisitos Funcionales Detallados (RF-01 a RF-40)](#4-requisitos-funcionales-detallados-rf-01-a-rf-40)
5. [Product Backlog — 40 Historias de Usuario (HU-01 a HU-40)](#5-product-backlog--40-historias-de-usuario-hu-01-a-hu-40)
6. [Especificación Detallada de Casos de Uso (CU-01 a CU-08)](#6-especificación-detallada-de-casos-de-uso-cu-01-a-cu-08)
7. [Máquina de Estados del Ciclo de Vida Documental (ISO 15489)](#7-máquina-de-estados-del-ciclo-de-vida-documental-iso-15489)
8. [Requisitos No Funcionales (RNF-01 a RNF-40)](#8-requisitos-no-funcionales-rnf-01-a-rnf-40)
9. [Modelo de Datos PostgreSQL 18 y Reglas de Negocio](#9-modelo-de-datos-postgresql-18-y-reglas-de-negocio)
10. [Contrato de API REST (Semana 2)](#10-contrato-de-api-rest-semana-2)
11. [Modelado de Amenazas (STRIDE + OWASP API Top 10) y SLOs](#11-modelado-de-amenazas-stride--owasp-api-top-10-y-slos)
12. [Interfaces de Usuario (6 Vistas Auditadas) y Diagramas UML/MER](#12-interfaces-de-usuario-6-vistas-auditadas-y-diagramas-umlmer)
13. [Matriz de Verificación y Trazabilidad (RVM / RTM)](#13-matriz-de-verificación-y-trazabilidad-rvm--rtm)
14. [Decisiones de Arquitectura (ADRs), Riesgos y Cronograma Scrum](#14-decisiones-de-arquitectura-adrs-riesgos-y-cronograma-scrum)

---

## 1. Introducción, Alcance y Modelo del Sistema

**DocuMind IA** es una plataforma web cliente-servidor diseñada para almacenar, clasificar, extraer texto, resumir automáticamente mediante Inteligencia Artificial, buscar por contenido real (*Full-Text Search* con índice GIN en PostgreSQL 18) y auditar documentos digitales (`PDF`, `DOCX`, `TXT`).

### Alcance del Producto

| Dentro del Alcance (MVP — 4 Semanas) | Fuera del Alcance (Post-MVP) |
| --- | --- |
| **Usuarios y Seguridad:** registro, login JWT, Argon2id (`pwdlib`), perfil y RBAC (`admin`/`usuario`). | Integración con Active Directory, LDAP o SSO corporativo. |
| **Categorías:** CRUD completo, unicidad y desactivación lógica preservando historial. | Jerarquías de subcarpetas con herencia ACL multinivel. |
| **Documentos:** carga `PDF`/`DOCX`/`TXT` ≤ 10 MB, validación MIME + magic bytes, almacenamiento UUID, estados, descarga, exportación JSON y borrado lógico. | Firma electrónica certificada (PKI) y edición colaborativa en tiempo real. |
| **Motor IA:** extracción de texto, resumen ejecutivo, palabras clave, sugerencia de categoría, puntaje de calidad (0–100) y reproceso. | OCR neuronal para manuscritos o planos escaneados. |
| **Búsquedas FTS:** búsqueda de texto completo (GIN), filtros combinados, snippets resaltados e historial personal. | Motores externos como Elasticsearch o almacenamiento cloud pago. |
| **Dashboard KPI y Calidad:** métricas agregadas, gráficas interactivas, Swagger/OpenAPI (`/docs`) y pruebas `pytest`. | Notificaciones por SMS o WhatsApp Business. |

---

## 2. Actores y Roles del Sistema (RBAC)

| Rol / Actor | Perfil | Alcance y Capacidades Principales | Trazabilidad Técnica |
| --- | --- | --- | --- |
| **Administrador (`admin`)** | Gestor documental / técnico | Acceso total: usuarios, roles (protegiendo último admin), categorías, todos los documentos y métricas globales. | [usuarios.py](../../backend/app/routers/usuarios.py), [security.py](../../backend/app/core/security.py) |
| **Usuario (`usuario`)** | Operativo / académico | Sube, consulta, busca, edita estado, descarga y elimina lógicamente sus propios documentos; ve categorías activas. | [documentos.py](../../backend/app/routers/documentos.py), [busquedas.py](../../backend/app/routers/busquedas.py) |
| **Motor IA (Sistema)** | Servicio backend automatizado | Extrae texto (`pypdf`/`python-docx`/UTF-8), genera resumen, palabras clave, categoría sugerida, calidad y hallazgos. | [extractor_service.py](../../backend/app/services/extractor_service.py), [ai_service.py](../../backend/app/services/ai_service.py) |

---

## 3. Perspectiva, Arquitectura, Modos de Operación y Restricciones

- **Arquitectura:** Cliente web SPA (`React 18 + TypeScript + Vite + Tailwind CSS`) comunicado exclusivamente vía HTTP/JSON con la API REST en **Python 3.12 + FastAPI**, persistencia **SQLAlchemy 2 + PostgreSQL 18** ([database.py](../../backend/app/core/database.py)) y contenedor oficial en [docker-compose.yml](../../docker-compose.yml).
- **Memoria y Almacenamiento:** Límite duro de **10 MB** por archivo; binarios desacoplados en disco bajo nombre `UUID` (fuera de carpeta pública) y metadatos/texto en PostgreSQL.
- **Modos de Operación:**
  - *Normal:* FastAPI + PostgreSQL 18 + Gemini API activos.
  - *Degradado:* Si la API IA externa no responde o agota cuota, el documento se guarda igual y se aplica motor extractivo determinístico local (sin pérdida de datos).
  - *Respaldo:* `pg_dump` diario + respaldo incremental del directorio de uploads.
- **Adaptación al Sitio:** Configuración externalizada en `.env` ([.env.example](../../.env.example)).

![Arquitectura FastAPI](diagramas/02-arquitectura-fastapi.png)

---

## 4. Requisitos Funcionales Detallados (RF-01 a RF-40)

| ID | Módulo | Especificación Verificable (Entradas, Reglas y Salidas) | Prioridad | Verificación | Sprint | Trazabilidad Técnica |
| --- | --- | --- | --- | --- | --- | --- |
| **RF-01** | Usuarios | Registro con nombre, email único y password ≥ 8 chars cifrada con Argon2id (`201`; `409` duplicado; `422` validación). | Must | Test | S2 | [auth.py](../../backend/app/routers/auth.py) |
| **RF-02** | Usuarios | Login validando email, password y `activo=true`; emite JWT HS256 (`200`; `401` inválido/inactivo). | Must | Test | S2 | [auth.py](../../backend/app/routers/auth.py) |
| **RF-03** | Usuarios | Consulta del perfil autenticado (`GET /api/v1/auth/me`) desde JWT vigente. | Must | Test | S2 | [auth.py](../../backend/app/routers/auth.py) |
| **RF-04** | Usuarios | Actualización de perfil y contraseña verificando contraseña actual (`400` si no coincide). | Should | Test | S2 | [auth.py](../../backend/app/routers/auth.py) |
| **RF-05** | Usuarios | Listado de usuarios restringido a rol `admin` (`403` para rol `usuario`). | Must | Test | S2 | [usuarios.py](../../backend/app/routers/usuarios.py) |
| **RF-06** | Usuarios | Activación/desactivación lógica de cuentas por `admin` (`400` si es último admin activo). | Must | Test | S2 | [usuarios.py](../../backend/app/routers/usuarios.py) |
| **RF-07** | Usuarios | Cambio de rol (`admin`/`usuario`) impidiendo revocar al último administrador activo. | Must | Test | S2 | [usuarios.py](../../backend/app/routers/usuarios.py) |
| **RF-08** | Usuarios | Expiración automática de JWT (≤ 60 min) y cierre de sesión limpio en el cliente web. | Must | Test / Demo | S2 | [security.py](../../backend/app/core/security.py) |
| **RF-09** | Categorías | Creación de categorías con nombre único y descripción solo por `admin` (`201`; `409`; `403`). | Must | Test | S2 | [categorias.py](../../backend/app/routers/categorias.py) |
| **RF-10** | Categorías | Listado alfabético de categorías activas con conteo real de documentos no eliminados. | Must | Test | S2 | [categorias.py](../../backend/app/routers/categorias.py) |
| **RF-11** | Categorías | Edición de nombre y descripción validando unicidad (`200`; `404`; `409`). | Should | Test | S2 | [categorias.py](../../backend/app/routers/categorias.py) |
| **RF-12** | Categorías | Desactivación lógica (`activa=false`) conservando documentos históricos vinculados. | Must | Test | S2 | [categorias.py](../../backend/app/routers/categorias.py) |
| **RF-13** | Documentos | Carga multipart `PDF`/`DOCX`/`TXT` con título y `categoria_id` activa bajo nombre `UUID`. | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-14** | Documentos | Validación estricta de extensión, tipo MIME real y firma binaria (`400` si no permitido). | Must | Test | S2 | [extractor_service.py](../../backend/app/services/extractor_service.py) |
| **RF-15** | Documentos | Validación de tamaño máximo ≤ 10 MB (`10,485,760` bytes; `413 Payload Too Large`). | Must | Test | S2 | [extractor_service.py](../../backend/app/services/extractor_service.py) |
| **RF-16** | Documentos | Listado paginado con filtros por categoría y estado, ordenado por fecha descendente. | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-17** | Documentos | Ficha detallada con metadatos, `texto_extraido` y `ANALISIS_IA` bajo control anti-BOLA (`403`). | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-18** | Documentos | Descarga segura (`FileResponse attachment`) verificando JWT y propietario/admin. | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-19** | Documentos | Actualización de título, categoría y estado (`Borrador`/`Revisión`/`Aprobado`/`Archivado`). | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-20** | Documentos | Eliminación lógica (`eliminado=true`) restringida al propietario o `admin`. | Must | Test | S2 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-21** | IA / Extracción | Extracción automática de texto plano desde `PDF` (`pypdf`), `DOCX` (`python-docx`) y `TXT`. | Must | Test | S2 | [extractor_service.py](../../backend/app/services/extractor_service.py) |
| **RF-22** | IA / Resúmenes | Generación automática de resumen ejecutivo (3–5 líneas) con degradación controlada. | Must | Test / Demo | S3 | [ai_service.py](../../backend/app/services/ai_service.py) |
| **RF-23** | IA / Etiquetas | Extracción de 3–6 palabras clave y sugerencia automática de categoría activa más afín. | Must | Test | S3 | [ai_service.py](../../backend/app/services/ai_service.py) |
| **RF-24** | IA / Calidad | Cálculo de `puntaje_calidad` (0–100) y hallazgos de legibilidad/completitud. | Should | Test | S3 | [ai_service.py](../../backend/app/services/ai_service.py) |
| **RF-25** | IA / Reproceso | Reprocesamiento manual (`POST /documentos/{id}/reprocesar`) actualizando `ANALISIS_IA`. | Should | Test | S3 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-26** | Búsquedas | Búsqueda Full-Text Search (GIN) sobre título, resumen y `texto_extraido` ordenada por relevancia. | Must | Test | S3 | [busquedas.py](../../backend/app/routers/busquedas.py) |
| **RF-27** | Búsquedas | Filtros combinados (categoría, estado) y generación de snippets resaltados con contexto. | Must | Test | S3 | [busquedas.py](../../backend/app/routers/busquedas.py) |
| **RF-28** | Búsquedas | Registro en `HISTORIAL_CONSULTAS` y consulta de las últimas 5 búsquedas únicas. | Should | Test | S3 | [busquedas.py](../../backend/app/routers/busquedas.py) |
| **RF-29** | Dashboard | Métricas KPI (total, procesados IA, categorías activas, calidad, distribución y tendencia) + exportación JSON. | Must | Test / Demo | S3 | [dashboard.py](../../backend/app/routers/dashboard.py) |
| **RF-30** | Calidad / MVP | Swagger/OpenAPI (`/docs`), `/health`, migraciones y script semilla reproducible. | Must | Inspection | S2 | [main.py](../../backend/app/main.py), [seed.py](../../backend/seed.py) |
| **RF-31** | Documentos | Previsualización inline segura del documento sin descarga forzada bajo anti-BOLA. | Should | Demo | S3 | [DocumentDrawer.tsx](../../frontend/src/components/DocumentDrawer.tsx) |
| **RF-32** | IA / Q&A | Consultas en lenguaje natural sobre un documento con citas verificables `[1]`. | Should | Test | S3 | Roadmap S3 |
| **RF-33** | Documentos | Detección preventiva de duplicados mediante huella criptográfica SHA-256. | Should | Test | S3 | Roadmap S3 |
| **RF-34** | Documentos | Papelera lógica y restauración de documentos eliminados por propietario o `admin`. | Should | Test | S3 | Roadmap S3 |
| **RF-35** | Documentos | Control de versiones documentales conservando referencia histórica de metadatos. | Could | Demo | S4 | Roadmap S4 |
| **RF-36** | Auditoría | Bitácora de eventos críticos (login, carga, cambio de estado, borrado lógico y RBAC). | Must | Inspection | S3 | Roadmap S3 |
| **RF-37** | Dashboard | Exportación de inventario filtrado en formatos JSON y CSV UTF-8. | Should | Demo | S3 | [documentos.py](../../backend/app/routers/documentos.py) |
| **RF-38** | Búsquedas | Paleta de comandos rápida (`Ctrl+K` / `cmdk`) para navegación y búsqueda instantánea. | Should | Demo | S3 | [CommandPalette.tsx](../../frontend/src/components/CommandPalette.tsx) |
| **RF-39** | UX / Accesibilidad | Selector persistente de tema ergonómico anti-fatiga (`Nordic Slate` / `Papel Cálido`). | Should | Demo | S3 | [ThemeContext.tsx](../../frontend/src/context/ThemeContext.tsx) |
| **RF-40** | Operación | Endpoint `/health` validando estado del servicio FastAPI y conectividad BD. | Must | Test | S2 | [main.py](../../backend/app/main.py) |

---

## 5. Product Backlog — 40 Historias de Usuario (HU-01 a HU-40)

- **HU-01 a HU-08 (Usuarios y RBAC):** Registro validado (`HU-01`), login JWT (`HU-02`), consulta de perfil (`HU-03`), edición de perfil/password (`HU-04`), listado de usuarios por admin (`HU-05`), activación/desactivación (`HU-06`), cambio de rol protegiendo último admin (`HU-07`) y cierre de sesión/expiración (`HU-08`).
- **HU-09 a HU-12 (Categorías):** Creación por admin (`HU-09`), listado activo con conteos (`HU-10`), edición con unicidad (`HU-11`) y desactivación lógica (`HU-12`).
- **HU-13 a HU-20 (Documentos):** Carga validada PDF/DOCX/TXT (`HU-13`), rechazo por MIME/magic bytes (`HU-14`), límite 10 MB (`HU-15`), listado paginado/filtrado (`HU-16`), ficha detallada anti-BOLA (`HU-17`), descarga segura (`HU-18`), cambio de estado ISO 15489 (`HU-19`) y eliminación lógica (`HU-20`).
- **HU-21 a HU-25 (Motor IA):** Extracción automática de texto (`HU-21`), resumen ejecutivo (`HU-22`), palabras clave y categoría sugerida (`HU-23`), puntaje de calidad y hallazgos (`HU-24`) y reprocesamiento manual (`HU-25`).
- **HU-26 a HU-30 (Búsquedas, Dashboard y MVP):** Búsqueda FTS rankeada (`HU-26`), filtros + snippets resaltados (`HU-27`), historial últimas 5 consultas (`HU-28`), Dashboard KPI + exportación JSON (`HU-29`) y documentación Swagger + seed + `pytest` (`HU-30`).
- **HU-31 a HU-40 (Capacidades Nivel Avanzado):** Visor inline (`HU-31`), Q&A con citas `[1]` (`HU-32`), detección de duplicados SHA-256 (`HU-33`), restauración desde papelera lógica (`HU-34`), versionado documental (`HU-35`), auditoría de eventos críticos (`HU-36`), exportación CSV/JSON (`HU-37`), paleta `Ctrl+K` (`HU-38`), tema anti-fatiga visual (`HU-39`) y monitoreo `/health` (`HU-40`).

*(El detalle completo en fichas Gherkin de las 40 Historias de Usuario se encuentra también en [SRS_Gestor_Documental_Inteligente.docx](SRS_Gestor_Documental_Inteligente.docx)).*

---

## 6. Especificación Detallada de Casos de Uso (CU-01 a CU-08)

| ID | Caso de Uso | Actor Principal | Flujo Principal Resumido | Excepciones HTTP |
| --- | --- | --- | --- | --- |
| **CU-01** | Autenticación y Registro | Usuario / Admin | Valida Pydantic v2, verifica unicidad o hash Argon2id y `activo=true`, emite JWT HS256. | `401`, `409`, `422` |
| **CU-02** | Cargar Documento y Análisis IA | Usuario / Admin | Valida extensión/MIME/10 MB, guarda UUID, extrae texto, ejecuta IA y persiste en transacción. | `400`, `404`, `413` |
| **CU-03** | Consultar, Editar, Descargar y Eliminar | Propietario / Admin | Verifica anti-BOLA, sirve ficha/archivo/JSON, actualiza estado o marca `eliminado=true`. | `403`, `404`, `422` |
| **CU-04** | Búsqueda Inteligente FTS (GIN) | Usuario / Admin | Ejecuta búsqueda con filtros, ordena por relevancia, genera snippets y guarda historial. | `200` con `items=[]` |
| **CU-05** | Visualizar Dashboard Analítico | Usuario / Admin | Agrega KPIs, distribución por categoría y tendencia semanal respetando rol. | `200` en ceros si vacío |
| **CU-06** | Gestionar Categorías | Administrador | Crea, edita o desactiva lógicamente (`activa=false`) validando unicidad. | `403`, `404`, `409` |
| **CU-07** | Administrar Usuarios y Roles | Administrador | Lista cuentas, cambia rol o estado validando regla `RN-03` (último admin activo). | `400`, `403`, `404` |
| **CU-08** | Reprocesar Análisis IA | Propietario / Admin | Re-extrae texto y actualiza resumen, etiquetas, calidad y hallazgos. | `403`, `404` |

---

## 7. Máquina de Estados del Ciclo de Vida Documental (ISO 15489)

| Estado Actual | Evento | Guarda (Permiso / Regla) | Estado Destino | Efecto |
| --- | --- | --- | --- | --- |
| *(Nuevo)* | Carga multipart válida | JWT + ≤ 10 MB + categoría activa | `Revisión` | Guarda binario UUID, extrae texto y genera `ANALISIS_IA`. |
| `Revisión` | Pasar a borrador | Propietario o `admin` | `Borrador` | Actualiza `estado` y `actualizado_en`. |
| `Borrador` / `Revisión` | Aprobar | Propietario o `admin` | `Aprobado` | Marca documento validado vigente. |
| `Aprobado` / `Revisión` | Archivar | Propietario o `admin` | `Archivado` | Conserva en archivo histórico de consulta. |
| *Cualquiera* | Eliminar lógicamente | Propietario o `admin` (anti-BOLA) | `Eliminado (lógico)` | `eliminado=true`; excluye de listados y FTS. |

---

## 8. Requisitos No Funcionales (RNF-01 a RNF-40)

- **Seguridad (`RNF-01` a `RNF-09`, `RNF-31` a `RNF-33`):** Argon2id (`pwdlib`), JWT ≤ 60 min, anti-BOLA en 100% de rutas por documento, SQLAlchemy parametrizado (0 SQLi), validación MIME + magic bytes + UUID, HTTPS/TLS 1.2+ en producción, CORS explícito, cero filtración de `password_hash`/stack traces, Ley 1581, rate limiting, cabeceras HTTP de seguridad e integridad SHA-256.
- **Rendimiento (`RNF-10` a `RNF-14`, `RNF-34`):** FTS GIN P95 `< 2.0 s` sobre 1,000 docs, listados paginados `< 500 ms`, pool con `pool_pre_ping`, carga explícita `selectinload` (sin N+1), binarios desacoplados en disco y bundle Vite/TS con `0` errores.
- **Usabilidad y Accesibilidad (`RNF-15` a `RNF-19`, `RNF-35`, `RNF-36`):** Responsive `390px`–`1440px+`, feedback inmediato (`sonner`), paleta ergonómica anti-fatiga (`Nordic Slate` / `Papel Cálido`), contraste WCAG 2.1 AA ≥ 4.5:1, navegación por teclado y animaciones GPU-only respetando `prefers-reduced-motion`.
- **Disponibilidad, Mantenibilidad y Portabilidad (`RNF-20` a `RNF-30`, `RNF-37` a `RNF-40`):** Degradación controlada sin API IA, transacciones ACID con rollback, compatibilidad Chrome/Edge/Firefox/Brave, UTF-8 completo, arquitectura modular por capas, Swagger `/docs`, `.env` + Docker PostgreSQL 18, integridad referencial estricta, `pytest` ≥ 80%, Git Flow (`develop` → `QA` → `main`), bitácora IA, logs estructurados, backup `pg_dump` y tipado estricto Python/TypeScript.

---

## 9. Modelo de Datos PostgreSQL 18 y Reglas de Negocio

**Tablas principales** ([entities.py](../../backend/app/models/entities.py)): `usuarios`, `categorias`, `documentos` (con índice GIN `to_tsvector('spanish', ...)`), `analisis_ia` (`UNIQUE documento_id`) y `historial_consultas`.

**Reglas de Negocio (`RN-01` a `RN-08`):**
1. `RN-01`: Email único en `usuarios` (case-insensitive).
2. `RN-02`: Cuentas con `activo=false` no pueden autenticarse ni usar tokens previos.
3. `RN-03`: Siempre debe existir al menos un administrador activo.
4. `RN-04`: Categorías con historial se desactivan lógicamente (`activa=false`).
5. `RN-05`: Solo estados válidos (`Borrador`, `Revisión`, `Aprobado`, `Archivado`).
6. `RN-06`: Tamaño máximo de archivo `10 MB` (`10,485,760` bytes).
7. `RN-07`: Protección anti-BOLA estricta (solo propietario o `admin`).
8. `RN-08`: Toda búsqueda no vacía se registra en `historial_consultas`.

---

## 10. Contrato de API REST (Semana 2)

| Método | Endpoint | Auth / Rol | Descripción |
| --- | --- | --- | --- |
| `GET` | `/health` | Público | Estado de salud de FastAPI y BD. |
| `POST` | `/api/v1/auth/register` | Público | Registra cuenta nueva (`201`). |
| `POST` | `/api/v1/auth/login` | Público | Autentica y retorna `access_token` JWT (`200`). |
| `GET / PATCH` | `/api/v1/auth/me` | JWT | Consulta o actualiza perfil y contraseña. |
| `GET` | `/api/v1/usuarios` | JWT (`admin`) | Lista usuarios con conteo documental. |
| `PATCH` | `/api/v1/usuarios/{id}/rol` | JWT (`admin`) | Cambia rol protegiendo último admin (`RN-03`). |
| `PATCH` | `/api/v1/usuarios/{id}/estado` | JWT (`admin`) | Activa/desactiva cuenta (`RN-03`). |
| `GET / POST` | `/api/v1/categorias` | JWT / `admin` | Lista categorías o crea nueva (`409` duplicado). |
| `PATCH / DELETE` | `/api/v1/categorias/{id}` | JWT (`admin`) | Edita o desactiva lógicamente una categoría. |
| `POST / GET` | `/api/v1/documentos` | JWT | Sube archivo + IA o lista paginado/filtrado. |
| `GET / PATCH / DELETE` | `/api/v1/documentos/{id}` | JWT (BOLA) | Ficha detallada, cambio de estado o borrado lógico. |
| `GET` | `/api/v1/documentos/{id}/descargar` | JWT (BOLA) | Descarga segura del binario original. |
| `POST` | `/api/v1/documentos/{id}/reprocesar` | JWT (BOLA) | Re-ejecuta extracción y análisis IA. |
| `GET` | `/api/v1/documentos/{id}/exportar` | JWT (BOLA) | Exporta metadatos y análisis IA en JSON. |
| `GET` | `/api/v1/busquedas` | JWT | Búsqueda FTS con filtros, relevancia y snippets. |
| `GET` | `/api/v1/busquedas/historial` | JWT | Últimas 5 búsquedas únicas del usuario. |
| `GET` | `/api/v1/dashboard/metricas` | JWT | KPIs, distribución por categoría y tendencia. |

---

## 11. Modelado de Amenazas (STRIDE + OWASP API Top 10) y SLOs

| STRIDE | OWASP API (2023) | Control Implementado |
| --- | --- | --- |
| **Spoofing** | API2: Broken Auth | Argon2id (`pwdlib`), JWT HS256 ≤ 60 min y verificación `activo=true`. |
| **Tampering** | API8: Misconfiguration | Lista blanca `PDF`/`DOCX`/`TXT`, MIME + magic bytes y Pydantic v2. |
| **Repudiation** | API9 / ISO 15489 | Auditoría temporal (`creado_en`, `actualizado_en`) e historial de consultas. |
| **Info Disclosure** | API1 / API3 | Schemas de salida sin `password_hash` y guard anti-BOLA en todo documento. |
| **Denial of Service** | API4: Resource Consumption | Límite 10 MB (`413`) y paginación acotada (`limit <= 100`). |
| **Elevation of Privilege** | API5: Broken Function Auth | Dependencia `require_admin` y regla `RN-03`. |

**SLOs:** `/health < 100 ms` · Listados paginados P95 `< 500 ms` · FTS GIN P95 `< 2.0 s` (1,000 docs ≈ 2 GB disco + ~100 MB PostgreSQL).

---

## 12. Interfaces de Usuario (6 Vistas Auditadas) y Diagramas UML/MER

### Vistas UI/UX (Nordic Slate Oscuro / Papel Cálido Claro)
![Dashboard Escritorio](prototipo-ui/capturas/01-dashboard-desktop.png)
![Documentos Escritorio](prototipo-ui/capturas/02-documentos-desktop.png)
![Búsqueda FTS](prototipo-ui/capturas/03-busqueda-desktop.png)
![Categorías](prototipo-ui/capturas/04-categorias-desktop.png)
![Usuarios RBAC](prototipo-ui/capturas/05-usuarios-desktop.png)
![Dashboard Móvil 390px](prototipo-ui/capturas/06-dashboard-mobile.png)

### Diagramas UML y Modelo Entidad-Relación (PostgreSQL 18)
![Casos de Uso UML](diagramas/03-casos-de-uso.png)
![Secuencia Carga](diagramas/04-secuencia-carga.png)
![Clases UML](diagramas/05-diagrama-clases-uml.png)
![Modelo ER PostgreSQL](diagramas/01-modelo-er-postgresql.png)

---

## 13. Matriz de Verificación y Trazabilidad (RVM / RTM)

| Requisitos | Historias | Casos de Uso | Tablas PostgreSQL | Pruebas Automatizadas ([test_api.py](../../backend/tests/test_api.py)) |
| --- | --- | --- | --- | --- |
| `RF-01..08`, `RNF-01/02/08` | `HU-01..08` | `CU-01`, `CU-07` | `usuarios` | `test_auth_register_login_and_profile` |
| `RF-09..12`, `RNF-27` | `HU-09..12` | `CU-06` | `categorias` | `test_rbac_categories_and_users` |
| `RF-13..25`, `RNF-03/05/20` | `HU-13..25` | `CU-02`, `CU-03`, `CU-08` | `documentos`, `analisis_ia` | `test_document_upload_extraction_ai_search_bola_and_dashboard` |
| `RF-26..30`, `RF-40` | `HU-26..30`, `HU-40` | `CU-04`, `CU-05` | Todas | `test_health_check` + flujo integral FTS/Dashboard |

---

## 14. Decisiones de Arquitectura (ADRs), Riesgos y Cronograma Scrum

- **ADR-01:** Python 3.12 + FastAPI + SQLAlchemy 2 + PostgreSQL 18 (stack obligatorio).
- **ADR-02:** `pwdlib[argon2]` + `PyJWT` (reemplaza `passlib` sin mantenimiento en Python 3.12+).
- **ADR-03:** PostgreSQL GIN Full-Text Search nativo (cero servicios extra para búsqueda).
- **ADR-04:** Almacenamiento desacoplado UUID + Fallback IA extractivo determinístico.

| Semana / Sprint | Fase | Estado |
| --- | --- | --- |
| **Semana 1 (Sprint 1)** | Análisis, SRS ISO 29148 (40 RF/RNF/HU), UML/MER y Mockups | Completado y verificado |
| **Semana 2 (Sprint 2)** | Backend FastAPI, PostgreSQL 18, Seguridad JWT/RBAC, Seed y `pytest` | Completado y verificado |
| **Semana 3 (Sprint 3)** | Integración Frontend SPA, Búsqueda FTS, IA y Dashboard | En progreso / ajustes finales |
| **Semana 4 (Sprint 4)** | QA integral, despliegue y sustentación en vivo | Pendiente |
