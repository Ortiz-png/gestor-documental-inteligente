# Evidencia Sprint 3 — Desarrollo del Frontend e Integración (DocuMind IA)

- **Programa:** Tecnología en Análisis y Desarrollo de Software (ADSO) — SENA
- **Ficha:** 3407799
- **Aprendiz:** Santiago Ortiz Claros
- **Proyecto:** #21 — Gestor Documental Inteligente (`DocuMind IA`)
- **Stack Tecnológico:** Python 3.12 + FastAPI + PostgreSQL 18 (Backend) · React 19 + TypeScript + Vite + Tailwind CSS + Recharts (Frontend)
- **Repositorio GitHub:** https://github.com/Ortiz-png/gestor-documental-inteligente

---

## 1. Interfaces Construidas (`frontend/src/`)

| Módulo / Vista | Archivo | Descripción |
| :--- | :--- | :--- |
| Inicio de sesión y registro | `pages/LoginPage.tsx` | Autenticación JWT, registro de usuarios, acceso demo en 1 clic (Admin/Usuario) y selector Modo claro / oscuro. |
| Panel principal (Dashboard) | `pages/DashboardPage.tsx` | 4 tarjetas KPI, gráfica de barras interactiva (Cargados vs Resumidos IA), gráfica de dona por categoría y tabla de documentos recientes. |
| Gestión documental | `pages/DocumentsPage.tsx` | Listado responsivo, filtros por categoría y estado, subida modal, descarga y eliminación segura. |
| Visor e inspector IA | `components/DocumentDrawer.tsx` | Panel lateral con resumen ejecutivo IA, palabras clave, puntaje de calidad, cambio de estado, reprocesamiento IA y exportación JSON. |
| Búsqueda inteligente | `pages/SearchPage.tsx` | Búsqueda en tiempo real con fragmentos resaltados, filtro por categoría e historial de consultas. |
| Categorías | `pages/CategoriesPage.tsx` | Administración de categorías documentales (RBAC administrador). |
| Usuarios | `pages/UsersPage.tsx` | Gestión de usuarios, cambio de roles y activación/desactivación (RBAC administrador). |
| Navegación y Acceso rápido | `components/Sidebar.tsx`, `components/CommandPalette.tsx` | Barra lateral responsiva, botón claro de cierre de sesión y paleta de acceso rápido (`Ctrl+K`). |

---

## 2. Integración Frontend ↔ API REST (`frontend/src/api/client.ts`)

- Autenticación mediante Bearer Token JWT (`POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `GET /api/v1/auth/me`, `PATCH /api/v1/auth/me`).
- Gestión de documentos y análisis IA (`GET/POST /api/v1/documentos`, `GET/PATCH/DELETE /api/v1/documentos/{id}`, `GET /{id}/descargar`, `POST /{id}/reprocesar`, `GET /{id}/exportar`).
- Búsqueda inteligente e historial (`GET /api/v1/busquedas`, `GET /api/v1/busquedas/historial`).
- Métricas del dashboard (`GET /api/v1/dashboard/metricas`).
- Administración RBAC (`GET/POST/DELETE /api/v1/categorias`, `GET/PATCH /api/v1/usuarios`).

---

## 3. Validaciones Implementadas

- **Autenticación y formularios:** Validación de correo, longitud mínima de nombre y contraseña, manejo de errores 401/403/409 con notificaciones visuales (`sonner`).
- **Carga de archivos (`UploadModal.tsx`):** Validación de formatos permitidos (`.pdf`, `.docx`, `.txt`) y límite de tamaño (10 MB) tanto en cliente como en servidor.
- **Control de acceso (RBAC + anti-BOLA):** Ocultamiento de módulos administrativos para usuarios estándar y protección estricta en backend.

---

## 4. Pruebas de Integración y Compilación

- **Suite de pruebas backend (`pytest backend/tests -v`):** **6/6 pruebas PASSED**, cubriendo `/health`, registro/login/perfil, errores 401 y bloqueo de usuarios inactivos, RBAC en categorías y usuarios, carga `.docx` y `.txt`, rechazo de archivos maliciosos (`.exe`), protección BOLA completa en todos los endpoints, búsqueda con historial y métricas del dashboard.
- **Verificación de tipos (`npx tsc --noEmit`):** **0 errores**.
- **Compilación de producción (`npm run build`):** **Exitosa** (`frontend/dist/` generado sin errores).
