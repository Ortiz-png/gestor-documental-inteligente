# Reporte de Pruebas Funcionales, Seguridad y Usabilidad — Sprint 4

- **Proyecto:** DocuMind IA — Gestor Documental Inteligente (Proyecto #21)
- **Aprendiz:** Santiago Ortiz Claros — SENA ADSO (Ficha 3407799)
- **Stack:** Python 3.12 + FastAPI + PostgreSQL 18 + React/TypeScript

---

## 1. Matriz de Pruebas Funcionales y de Seguridad (Ejecutadas)

| ID | Caso de Prueba | Endpoint / Vista | Resultado Esperado | Estado |
| :--- | :--- | :--- | :--- | :--- |
| PF-01 | Verificación de salud del servicio | `GET /health` | HTTP 200 `{ "status": "ok" }` | ✅ APROBADO |
| PF-02 | Registro de usuario y prevención de duplicados | `POST /api/v1/auth/register` | HTTP 201 en registro válido; HTTP 409 en correo duplicado | ✅ APROBADO |
| PF-03 | Login válido e inválido + protección JWT | `POST /api/v1/auth/login`, `GET /api/v1/auth/me` | HTTP 200 con token; HTTP 401 con clave errónea o sin token | ✅ APROBADO |
| PF-04 | Bloqueo de usuario desactivado | `PATCH /api/v1/usuarios/{id}/estado` | Usuario inactivo no puede iniciar sesión (HTTP 401/403) | ✅ APROBADO |
| PF-05 | Control de acceso por roles (RBAC) | `/api/v1/categorias`, `/api/v1/usuarios` | Usuario estándar recibe HTTP 403; Admin gestiona con éxito | ✅ APROBADO |
| PF-06 | Carga de archivos `.docx` y `.txt` + rechazo `.exe` | `POST /api/v1/documentos` | HTTP 201 con extracción y análisis IA; HTTP 400 para `.exe` | ✅ APROBADO |
| PF-07 | Protección anti-BOLA en todos los recursos | `GET/PATCH/DELETE/descargar/reprocesar/exportar` | Terceros reciben HTTP 403 al intentar acceder a documentos ajenos | ✅ APROBADO |
| PF-08 | Búsqueda inteligente e historial | `GET /api/v1/busquedas`, `/historial` | Devuelve coincidencias con snippet y registra consulta | ✅ APROBADO |
| PF-09 | Métricas del Dashboard | `GET /api/v1/dashboard/metricas` | Contadores exactos de documentos, procesados IA y categorías | ✅ APROBADO |
| PF-10 | Eliminación de documento por propietario | `DELETE /api/v1/documentos/{id}` | HTTP 200 y posterior consulta retorna HTTP 404 | ✅ APROBADO |

---

## 2. Pruebas de Usabilidad y Correcciones Realizadas

- **Gráfica de barras (`DashboardPage.tsx`):** Se corrigió el fondo blanco al pasar el cursor y se habilitó el tooltip independiente por serie (`Cargados` y `Resumidos IA`).
- **Gráfica circular/dona (`DashboardPage.tsx`):** Se corrigió la legibilidad del texto en modo claro y oscuro y el resaltado independiente por segmento.
- **Navegación y salida de sesión (`Sidebar.tsx`):** Se reorganizó la barra lateral por bloques, se centró el branding y se agregó un botón claro **"Cerrar sesión"**.
- **Pantalla de inicio (`LoginPage.tsx`):** Se eliminó jerga técnica/académica innecesaria para dejar una interfaz limpia orientada al usuario final.
- **Acceso rápido (`DashboardPage.tsx`):** Se renombró el acceso `Ctrl+K` a **"Acceso rápido"** para mayor claridad.
- **Modo claro / modo oscuro:** Alternador visible y contraste verificado en todas las vistas.
