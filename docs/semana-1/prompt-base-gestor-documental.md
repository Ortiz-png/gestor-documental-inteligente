# Prompt Base — Gestor Documental Inteligente (Para refinar en Prompt Cowboy)

> **Nota:** Este prompt toma como referencia estructural el archivo `prompt para el diesño, interfaz de la paginamd.md`, adaptado al proyecto #21 (**Gestor Documental Inteligente** con **Python / FastAPI / PostgreSQL**). Úsalo en **Prompt Cowboy** para generar la versión optimizada y luego llévalo a **Stitch** (para el diseño visual) y **AI Studio**.

---

```text
Actúa como un Arquitecto Senior de Software e IA. Tu objetivo es diseñar y prototipar una aplicación web de alta fidelidad llamada "Gestor Documental Inteligente" orientada a la gestión, clasificación automática, análisis y búsqueda inteligente de documentos empresariales y académicos, construida sobre Python, FastAPI y PostgreSQL.

Lógica de Procesamiento e Inteligencia (El Motor)
La aplicación debe analizar cada documento cargado (PDF, DOCX, TXT, imágenes OCR) en cuatro dimensiones clave, asignando indicadores de calidad, trazabilidad y nivel de confianza:

1. Ingesta y Extracción de Texto (25%): Evaluar la legibilidad del documento, detectar idioma, extraer texto limpio y metadatos básicos (autor, fecha, formato, tamaño, número de páginas).
2. Clasificación y Etiquetado Automático (25%): Categorizar el documento por tipo (contrato, factura, informe, acta, guía técnica, otro), asignar etiquetas temáticas y proponer la carpeta o colección destino.
3. Indexación Semántica y Búsqueda Inteligente (25%): Generar fragmentos (chunks) y embeddings o palabras clave relevantes para permitir búsquedas en lenguaje natural y preguntas sobre el contenido del documento.
4. Cumplimiento, Seguridad y Retención (25%): Detectar posibles datos sensibles (PII), verificar permisos de acceso por rol, asignar estado de ciclo de vida (Borrador, Revisión, Aprobado, Archivado) y registrar trazabilidad de auditoría.

Interfaz de Usuario (Vibe Design)
- Lienzo Principal: Barra superior con buscador semántico global ("Pregunta o busca en tus documentos"), área de carga rápida (drag & drop) y tabla/lista de documentos recientes con filtros por categoría, fecha y estado.
- Panel de Resultados (Dashboard estilo Power BI): Al seleccionar o procesar un documento, muestra métricas clave:
  - Un indicador de porcentaje de "Completitud y Calidad Documental".
  - Tarjetas KPI (total de documentos, clasificados automáticamente, alertas de privacidad/faltantes, almacenamiento usado).
  - Una lista de "Hallazgos y Mejoras Detectadas" (ej. "Falta fecha de vigencia", "Documento sin categoría asignada", "Posible dato sensible detectado").
  - Resumen ejecutivo automático del documento y palabras clave extraídas.
- Modo de Edición y Acciones Rápidas: Botones rápidos para "Clasificar Automáticamente", "Aplicar Etiquetas Sugeridas", "Aprobar / Archivar" y "Exportar Ficha de Metadatos", actualizando el panel de resultados en tiempo real.

Devuelve el diseño estructurado de las vistas principales (Dashboard, Carga y Análisis de Documento, Búsqueda Inteligente y Gestión de Permisos/Historial) con jerarquía visual clara, moderna y profesional.
```
