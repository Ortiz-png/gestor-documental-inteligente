# Guion y Estructura de Sustentación — DocuMind IA (MVP)

- **Presentador:** Santiago Ortiz Claros — SENA ADSO (Ficha 3407799)
- **Proyecto #21:** Gestor Documental Inteligente (`DocuMind IA`)
- **Duración estimada:** 8 a 10 minutos

---

## 1. Estructura de Diapositivas (6 slides)

1. **Portada:** DocuMind IA — Gestor Documental Inteligente (SENA ADSO 3407799, Santiago Ortiz Claros).
2. **Problema y Solución:** Dispersión de documentos PDF/DOCX/TXT y búsqueda manual lenta → centralización con extracción automática, análisis IA y búsqueda rápida.
3. **Arquitectura y Stack:** Python 3.12 + FastAPI + PostgreSQL 18 (índice FTS GIN) + React/TypeScript + Docker Compose.
4. **Seguridad:** Hash Argon2id, autenticación JWT HS256, control de acceso por roles (RBAC) y protección anti-BOLA.
5. **Demostración en Vivo (MVP):** Flujo completo de la aplicación.
6. **Resultados y Cierre:** 6/6 pruebas automatizadas aprobadas (`pytest`), compilación limpia (`tsc` + `vite build`) y despliegue reproducible con Docker.

---

## 2. Guion de Demostración en Vivo (5 minutos)

1. **Inicio de sesión:** Mostrar pantalla limpia, alternar **Modo claro / Modo oscuro** y entrar con **Demo Admin**.
2. **Dashboard analítico:** Explicar KPIs, pasar el cursor sobre las gráficas de barras y dona para mostrar interactividad, y abrir **Acceso rápido (`Ctrl+K`)**.
3. **Carga + IA:** Subir un archivo `.docx` o `.txt`, abrir el visor lateral y mostrar el resumen automático, palabras clave, puntaje de calidad y exportación JSON.
4. **Búsqueda inteligente:** Buscar una palabra clave del documento recién subido y mostrar el fragmento resaltado y el historial.
5. **Seguridad RBAC:** Mostrar **Categorías** y **Usuarios** como Admin, luego hacer clic en **Cerrar sesión**, ingresar como **Demo Usuario** y evidenciar que los módulos administrativos quedan restringidos.
6. **API y Pruebas:** Mostrar brevemente `/docs` (Swagger) y el resultado de `pytest` (6/6 PASSED).
