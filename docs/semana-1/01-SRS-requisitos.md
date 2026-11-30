# Documento de Requisitos del Software (SRS) — Gestor Documental Inteligente

## 1. Planteamiento del Problema
En entornos académicos y organizacionales, los documentos digitales suelen almacenarse de forma dispersa en carpetas locales o compartidas sin metadatos estandarizados, clasificación uniforme ni capacidad de búsqueda sobre su contenido real. Esto dificulta localizar información clave, genera duplicidad de archivos y consume tiempo en lectura manual de documentos extensos.

## 2. Objetivos
- **Objetivo General:** Desarrollar un Gestor Documental Inteligente web con **Python, FastAPI y PostgreSQL** que permita almacenar, clasificar, extraer texto, resumir y consultar documentos de manera ágil y segura.
- **Objetivos Específicos:**
  1. Implementar gestión de usuarios, autenticación y control de acceso por roles (`administrador`, `usuario`).
  2. Permitir la carga, almacenamiento, edición de metadatos, descarga y eliminación lógica/controlada de documentos.
  3. Organizar documentos mediante categorías configurables y etiquetas.
  4. Incorporar procesamiento inteligente para **extracción de texto** (PDF, DOCX, TXT) y **generación automática de resúmenes**.
  5. Proveer un motor de búsqueda por palabras clave, contenido extraído, categoría y rango de fechas.

## 3. Alcance y Restricciones (MVP 4 Semanas)
- **Dentro del alcance:**
  - Módulos: `usuarios`, `categorías`, `documentos`, `búsquedas`.
  - IA: Extracción de texto de archivos digitales (PDF/DOCX/TXT) y generación de resumen ejecutivo + palabras clave.
  - Interfaz web responsive conectada a la API REST de FastAPI.
- **Fuera del alcance (para garantizar entrega en 4 semanas):**
  - Firma electrónica certificada, flujos de aprobación multi-etapa complejos, OCR avanzado de manuscritos o integración con almacenamiento cloud empresarial pago.

## 4. Requisitos Funcionales (RF)
| ID | Módulo | Requisito Funcional | Prioridad |
| :--- | :--- | :--- | :---: |
| **RF-01** | Usuarios | El sistema debe permitir registrar usuarios, iniciar sesión (JWT) y gestionar perfiles con rol (`admin` / `estándar`). | Alta |
| **RF-02** | Categorías | El usuario administrador/autorizado debe poder crear, listar, editar y desactivar categorías documentales. | Alta |
| **RF-03** | Documentos | El sistema debe permitir cargar documentos (PDF, DOCX, TXT) validando formato y tamaño máximo permitido. | Alta |
| **RF-04** | Documentos | El sistema debe extraer automáticamente el texto del documento al cargarlo y almacenarlo en PostgreSQL. | Alta |
| **RF-05** | IA / Resúmenes | El sistema debe generar un resumen ejecutivo automático y etiquetas sugeridas a partir del texto extraído. | Alta |
| **RF-06** | Documentos | El usuario debe poder visualizar la ficha del documento (metadatos, texto extraído, resumen), descargarlo o actualizar su categoría/estado. | Alta |
| **RF-07** | Búsquedas | El sistema debe permitir buscar documentos por título, contenido extraído, categoría, etiquetas y fechas. | Alta |
| **RF-08** | Dashboard | El panel principal debe mostrar métricas clave (total de documentos, documentos por categoría, resúmenes generados y actividad reciente). | Media |

## 5. Requisitos No Funcionales (RNF)
- **RNF-01 (Seguridad):** Contraseñas cifradas con hashing seguro (bcrypt/argon2), autenticación basada en JWT y validación estricta de tipos de archivo (MIME/extensión) y rutas para evitar *path traversal*.
- **RNF-02 (Rendimiento):** Respuestas de consulta y listado menores a 2 segundos para volúmenes académicos estándar (hasta 1,000 documentos indexados en PostgreSQL con índices `GIN`/Full-Text Search).
- **RNF-03 (Usabilidad):** Interfaz web limpia, intuitiva y *responsive* (diseñada primero en Stitch).
- **RNF-04 (Mantenibilidad):** Código modular en FastAPI (routers, schemas, models, services), documentación automática OpenAPI (`/docs`) y pruebas automatizadas con `pytest`.
- **RNF-05 (Trazabilidad):** Control de versiones en GitHub con ramas `develop`, `QA` y `main`, y registro de prompts utilizados.
