# Manual Técnico y de Usuario — DocuMind IA

## 1. Requisitos del Sistema
- **Docker & Docker Compose** (recomendado para despliegue en servidor), o bien:
- **Python 3.12+**, **Node.js 20+**, **PostgreSQL 18**.

---

## 2. Despliegue Full-Stack con Docker (Producción / Servidor)

1. Copiar `.env.example` a `.env` y configurar `JWT_SECRET_KEY`, credenciales de PostgreSQL y opcionalmente `GEMINI_API_KEY`.
2. Ejecutar desde la raíz del proyecto:
   ```bash
   docker compose up -d --build
   ```
3. Servicios disponibles:
   - **Aplicación Web (Frontend Nginx + SPA):** `http://localhost:8080`
   - **API REST (FastAPI + Swagger):** `http://localhost:8000/docs`
   - **Base de Datos (PostgreSQL 18):** `localhost:5432`

---

## 3. Ejecución Local en Desarrollo (Windows)

1. Iniciar PostgreSQL 18 (o usar el modo local configurado):
   ```powershell
   docker compose up -d db
   ```
2. Iniciar Backend FastAPI:
   ```powershell
   .\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
   ```
3. Iniciar Frontend React/Vite:
   ```powershell
   Set-Location frontend; npm run dev
   ```
4. Abrir `http://127.0.0.1:5173`.

---

## 4. Guía Rápida de Usuario

- **Acceso:** Inicia sesión con tu cuenta o usa los botones de acceso demo (**Admin** o **Usuario**) en la pantalla principal.
- **Subir documento:** Clic en **Subir documento**, selecciona un archivo `.pdf`, `.docx` o `.txt` (máx. 10 MB) y asigna título y categoría. El sistema extrae el texto y genera resumen IA + palabras clave automáticamente.
- **Inspeccionar documento:** Haz clic en cualquier documento para ver su resumen ejecutivo, palabras clave, puntaje de calidad, cambiar su estado, reprocesar con IA o exportar JSON.
- **Búsqueda inteligente:** Usa la vista **Búsqueda** o presiona `Ctrl+K` (**Acceso rápido**) para encontrar documentos al instante.
- **Administración (solo rol Admin):** Gestiona categorías documentales en **Categorías** y cuentas/roles en **Usuarios**.
- **Cerrar sesión:** Haz clic en el botón **Cerrar sesión** en la parte inferior de la barra lateral.
