# Documento Fuente Inicial — Gestor Documental Inteligente (NotebookLM)

## 1. Ficha Técnica del Proyecto
- **Programa:** Tecnólogo en Análisis y Desarrollo de Software (ADSO) — SENA
- **Ficha:** 3407799
- **Aprendiz:** Santiago Ortiz Claros
- **Proyecto Asignado:** #21 — Gestor Documental Inteligente
- **Nivel:** Avanzado
- **Metodología:** Scrum (4 semanas)
- **Stack Obligatorio:**
  - **Backend / IA:** Python + FastAPI
  - **Base de Datos:** PostgreSQL
  - **Frontend:** Interfaz web moderna (prototipada primero en Stitch y luego implementada)

## 2. Problemática y Propósito
Las organizaciones y equipos manejan grandes volúmenes de archivos en carpetas desordenadas, sin metadatos estandarizados ni búsqueda por contenido real. Un **Gestor Documental Inteligente** resuelve esto automatizando la ingesta, extracción de texto, clasificación temática, control de versiones/estados y búsqueda inteligente sobre los documentos almacenados.

## 3. Módulos Principales (Alcance Sugerido)
1. **Gestión de Usuarios y Roles:** Autenticación, roles (Administrador, Editor, Lector) y permisos por carpeta/documento.
2. **Carga y Almacenamiento de Documentos:** Subida de archivos (PDF, DOCX, TXT), validación de formato/tamaño y almacenamiento estructurado.
3. **Motor de Análisis Inteligente:** Extracción de texto, resumen automático, clasificación por categoría, extracción de etiquetas y detección de hallazgos o datos faltantes.
4. **Búsqueda Inteligente y Filtros:** Búsqueda por texto, filtros por categoría, etiquetas, fechas y estado, además de consultas en lenguaje natural sobre el contenido.
5. **Panel de Control (Dashboard):** Indicadores de documentos totales, distribución por categorías, calidad/completitud documental y actividad reciente (auditoría).

## 4. Entregables Esperados — Semana 1
- Creación del repositorio privado en GitHub con `README.md` y estructura inicial.
- Refinamiento del prompt de diseño y arquitectura en **Prompt Cowboy**.
- Carga de fuentes y estructuración de conocimiento en **NotebookLM**.
- Diseño visual (sin código, solo pantallas/canvas) de las interfaces en **Stitch**.
