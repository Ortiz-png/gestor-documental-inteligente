# Prompt Optimizado con Prompt Cowboy — Gestor Documental Inteligente

- **Herramienta:** Prompt Cowboy (`https://www.promptcowboy.ai/prompt/9a717d00-54d5-4af1-ade9-77abd128c648`)
- **Uso:** Este es el prompt refinado listo para llevar a **Google Stitch** (diseño visual de pantallas sin código) y posteriormente a **Google AI Studio**.

---

```text
Actúa como Arquitecto Senior de Software e IA con experiencia en diseño de sistemas de gestión documental empresarial, productos de datos y experiencia de usuario para aplicaciones web. Tu tarea es diseñar la interfaz web de alta fidelidad de un sistema llamado "Gestor Documental Inteligente", cuyo backend se construye con Python, FastAPI y PostgreSQL.

El sistema debe cubrir cuatro módulos:

- Usuarios: gestión de cuentas, roles y permisos sobre los demás módulos.
- Categorías: organización jerárquica o plana de los documentos.
- Documentos: carga de archivos PDF, DOCX y TXT; extracción del texto; y generación automática de un resumen mediante IA.
- Búsquedas inteligentes: consulta de documentos por contenido y significado, no solo por coincidencia de palabras.

Diseña además un Dashboard estilo Power BI que incluya:

- Tarjetas de KPIs (por ejemplo, total de documentos, documentos procesados, categorías activas y documentos cargados recientemente).
- Una tabla de documentos recientes con estado de procesamiento.
- Un panel de análisis del documento seleccionado que muestre: resumen ejecutivo, etiquetas sugeridas por la IA, hallazgos de calidad del texto extraído y botones de acción rápida (por ejemplo, reprocesar, descargar, asignar categoría, compartir).

Entrega el diseño de forma que un equipo de frontend pueda implementarlo sin ambigüedades: describe la arquitectura de pantallas y la navegación entre módulos, el contenido y comportamiento de cada componente, los estados de carga, vacío y error de los flujos de carga y procesamiento, y las decisiones de diseño visual necesarias para lograr una interfaz de alta fidelidad, coherente y accesible. Indica qué datos consume cada pantalla de la API de FastAPI, sin inventar endpoints que el usuario no haya descrito; cuando una pantalla dependa de datos que aún no están definidos, márcalo como supuesto explícito.

Mantén el alcance en lo que se pidió: no añadas módulos, funcionalidades o integraciones adicionales. Prioriza claridad, consistencia entre pantallas y facilidad de implementación.
```
