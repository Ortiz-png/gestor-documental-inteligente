# Product Backlog e Historias de Usuario — Gestor Documental Inteligente

Total de historias definidas: **28 Historias de Usuario (`HU-01` a `HU-28`)**, organizadas por módulo y distribuidas en los 4 Sprints del enfoque Scrum.

---

## 1. Módulo de Usuarios y Seguridad (`HU-01` – `HU-06`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-01** | Como visitante, quiero registrarme con nombre, correo y contraseña segura para obtener acceso al Gestor Documental Inteligente. | Sprint 2 | Alta |
| **HU-02** | Como usuario registrado, quiero iniciar sesión con correo y contraseña para recibir un token JWT y acceder a mis módulos autorizados. | Sprint 2 | Alta |
| **HU-03** | Como usuario autenticado, quiero consultar y actualizar mis datos básicos de perfil (nombre, contraseña) para mantener mi cuenta al día. | Sprint 2 | Media |
| **HU-04** | Como administrador, quiero listar los usuarios registrados y activar o desactivar cuentas para controlar el acceso al sistema. | Sprint 2 | Alta |
| **HU-05** | Como administrador, quiero asignar roles (`admin` o `usuario`) a cada cuenta para restringir operaciones administrativas. | Sprint 2 | Alta |
| **HU-06** | Como usuario, quiero que mi sesión expire de forma segura y poder cerrarla para proteger mis documentos en equipos compartidos. | Sprint 2 | Media |

---

## 2. Módulo de Categorías Documentales (`HU-07` – `HU-10`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-07** | Como administrador, quiero crear categorías documentales (nombre y descripción) para clasificar ordenadamente los archivos. | Sprint 2 | Alta |
| **HU-08** | Como usuario, quiero listar y consultar las categorías activas para seleccionar la adecuada al subir o filtrar documentos. | Sprint 2 | Alta |
| **HU-09** | Como administrador, quiero editar el nombre o descripción de una categoría existente para mantener la taxonomía actualizada. | Sprint 2 | Media |
| **HU-10** | Como administrador, quiero desactivar una categoría en desuso sin borrar sus documentos históricos para preservar la integridad referencial. | Sprint 2 | Media |

---

## 3. Módulo de Documentos y Almacenamiento (`HU-11` – `HU-17`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-11** | Como usuario, quiero subir documentos en formato PDF, DOCX o TXT con título y categoría para resguardarlos en el repositorio. | Sprint 2 | Alta |
| **HU-12** | Como usuario, quiero que el sistema valide el formato MIME y el tamaño máximo del archivo antes de guardarlo para evitar errores o archivos peligrosos. | Sprint 2 | Alta |
| **HU-13** | Como usuario, quiero ver el listado paginado de mis documentos con su título, categoría, fecha y estado para navegar fácilmente el repositorio. | Sprint 2 | Alta |
| **HU-14** | Como usuario, quiero abrir la ficha detallada de un documento para revisar sus metadatos, texto extraído y análisis de IA. | Sprint 3 | Alta |
| **HU-15** | Como usuario, quiero descargar el archivo original de un documento autorizado para consultarlo o compartirlo externamente. | Sprint 2 | Alta |
| **HU-16** | Como usuario, quiero actualizar el título, la categoría o el estado (`Borrador`, `Revisión`, `Aprobado`, `Archivado`) de un documento para gestionar su ciclo de vida. | Sprint 2 | Media |
| **HU-17** | Como usuario o administrador, quiero eliminar de forma lógica/controlada un documento obsoleto para mantener limpio el espacio de trabajo. | Sprint 2 | Media |

---

## 4. Módulo de Inteligencia Artificial: Extracción y Resúmenes (`HU-18` – `HU-21`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-18** | Como usuario, quiero que el sistema extraiga automáticamente el texto plano de archivos PDF, DOCX y TXT al cargarlos para indexar su contenido. | Sprint 2 | Alta |
| **HU-19** | Como usuario, quiero que la IA genere un resumen ejecutivo automático del texto extraído para comprender documentos largos en segundos. | Sprint 2-3 | Alta |
| **HU-20** | Como usuario, quiero recibir palabras clave y una categoría sugerida por la IA para agilizar la clasificación del documento. | Sprint 3 | Alta |
| **HU-21** | Como usuario, quiero ver un indicador de calidad/legibilidad del texto extraído y poder reprocesar un documento si falló o cambió. | Sprint 3 | Media |

---

## 5. Módulo de Búsquedas Inteligentes (`HU-22` – `HU-25`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-22** | Como usuario, quiero buscar documentos por palabras clave en el título y en el contenido extraído para localizar información rápidamente. | Sprint 2 | Alta |
| **HU-23** | Como usuario, quiero combinar la búsqueda con filtros por categoría, estado y rango de fechas para acotar los resultados. | Sprint 3 | Alta |
| **HU-24** | Como usuario, quiero ver fragmentos destacados (snippets) del texto coincidente en cada resultado para confirmar relevancia sin abrir cada archivo. | Sprint 3 | Media |
| **HU-25** | Como usuario, quiero que mis búsquedas recientes queden registradas en un historial personal para repetir consultas frecuentes con un clic. | Sprint 3 | Baja |

---

## 6. Dashboard, Usabilidad y Calidad (`HU-26` – `HU-28`)

| ID | Historia de Usuario | Sprint | Prioridad |
| :--- | :--- | :---: | :---: |
| **HU-26** | Como usuario, quiero visualizar un Dashboard estilo Power BI con tarjetas KPI (total documentos, procesados, categorías activas) y documentos recientes. | Sprint 3 | Alta |
| **HU-27** | Como aprendiz/desarrollador, quiero contar con documentación interactiva Swagger/OpenAPI y pruebas automatizadas de los endpoints para validar calidad antes de pasar a QA. | Sprint 2-4 | Alta |
| **HU-28** | Como usuario final, quiero operar la aplicación desde una interfaz responsive (escritorio y móvil) con mensajes claros de carga, vacío y error. | Sprint 3-4 | Alta |

---

## Criterios de Aceptación Representativos

- **HU-01 / HU-02 (Auth JWT):** Al registrar un correo nuevo con contraseña válida, la contraseña se almacena hasheada (`bcrypt`/`argon2`) y el login retorna un JWT con rol embebido; peticiones sin token válido a rutas protegidas retornan `401 Unauthorized`.
- **HU-11 / HU-12 / HU-18 (Carga y Extracción):** Subir un `.pdf`, `.docx` o `.txt` válido lo almacena en el servidor, crea el registro en PostgreSQL y extrae el texto en `texto_extraido`; extensiones inválidas retornan `400 Bad Request`.
- **HU-19 / HU-20 (IA):** Dado un documento con texto extraído no vacío, el servicio de IA genera `resumen`, `palabras_clave` y `categoria_sugerida` en la tabla `ANALISIS_IA`.
- **HU-22 / HU-23 (Búsqueda):** Al enviar `q`, `categoria_id`, `estado` o fechas, la API consulta PostgreSQL y devuelve resultados ordenados por relevancia junto con el total de coincidencias.
