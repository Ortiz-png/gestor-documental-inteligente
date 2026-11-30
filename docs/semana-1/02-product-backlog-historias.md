# Product Backlog e Historias de Usuario — Gestor Documental Inteligente

## Product Backlog Priorizado (Scrum — 4 Semanas)

| ID | Historia de Usuario | Módulo | Sprint | Prioridad |
| :--- | :--- | :--- | :---: | :---: |
| **HU-01** | Como aprendiz/usuario, quiero registrarme e iniciar sesión con credenciales seguras para acceder a mis documentos según mi rol. | Usuarios | Sprint 2 | Alta |
| **HU-02** | Como administrador, quiero crear y gestionar categorías documentales para mantener organizados los archivos del sistema. | Categorías | Sprint 2 | Alta |
| **HU-03** | Como usuario, quiero subir un documento (PDF, DOCX o TXT) asignándole título y categoría para resguardarlo en el repositorio. | Documentos | Sprint 2 | Alta |
| **HU-04** | Como usuario, quiero que el sistema extraiga automáticamente el texto del documento cargado para poder consultarlo sin abrir el archivo original. | IA / Documentos | Sprint 2 | Alta |
| **HU-05** | Como usuario, quiero generar un resumen automático y etiquetas clave del documento para comprender su contenido rápidamente. | IA / Resúmenes | Sprint 2-3 | Alta |
| **HU-06** | Como usuario, quiero buscar documentos por palabras clave en el título o en su contenido extraído, filtrando por categoría y fecha, para encontrar información al instante. | Búsquedas | Sprint 2-3 | Alta |
| **HU-07** | Como usuario, quiero visualizar un dashboard con estadísticas de documentos, categorías y hallazgos recientes para tener control del repositorio. | Dashboard / Frontend | Sprint 3 | Media |
| **HU-08** | Como usuario, quiero descargar el archivo original o actualizar sus metadatos y estado (`Borrador`, `Revisión`, `Aprobado`) para mantener el ciclo documental al día. | Documentos | Sprint 3 | Media |

---

## Criterios de Aceptación (Historias Clave)

### HU-01: Autenticación y Roles
- **Dado** un usuario con correo válido y contraseña segura, **cuando** se registra o inicia sesión, **entonces** recibe un token JWT válido y accede únicamente a las acciones permitidas para su rol (`admin` o `usuario`).
- **Dado** un token inválido o expirado, **cuando** intenta acceder a rutas protegidas, **entonces** la API responde `401 Unauthorized`.

### HU-03 y HU-04: Carga y Extracción de Texto
- **Dado** un archivo válido (`.pdf`, `.docx`, `.txt`) menor al límite configurado (ej. 10 MB), **cuando** se sube por el formulario/endpoint, **entonces** se guarda de forma segura, se registra en PostgreSQL y se extrae su texto plano automáticamente.
- **Dado** un archivo con extensión no permitida (ej. `.exe`), **cuando** se intenta cargar, **entonces** el sistema rechaza la petición con un mensaje claro (`400 Bad Request`).

### HU-05: Resumen Automático con IA
- **Dado** un documento con texto extraído no vacío, **cuando** se solicita o dispara el análisis inteligente, **entonces** el sistema guarda y muestra un resumen ejecutivo conciso y palabras clave asociadas al documento.

### HU-06: Búsqueda Inteligente
- **Dado** un término de búsqueda y filtros opcionales (categoría, estado, fecha), **cuando** el usuario ejecuta la consulta, **entonces** el sistema devuelve los documentos coincidentes ordenados por relevancia con un extracto del texto encontrado.
