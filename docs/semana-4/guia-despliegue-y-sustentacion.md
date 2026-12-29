# Guía de Despliegue y Sustentación — Semana 4 (Solo Local hasta Sprint 4)

## 1. Despliegue con PostgreSQL 18 (Docker o Servicio Local)
```powershell
docker compose up -d db
copy .env.example .env
$env:PYTHONPATH="backend"
.\.venv\Scripts\python.exe backend\seed.py
```

## 2. Arranque del Aplicativo Completo
```powershell
.\start-dev.ps1
# API Swagger: http://127.0.0.1:8000/docs
# Frontend:    http://127.0.0.1:5173
```

## 3. Verificación Pre-Sustentación
- Ejecutar `.\.venv\Scripts\pytest.exe backend\tests -v` (100% en verde).
- Demostrar en vivo: Login JWT (`admin@documind.co` / `Admin1234!`), carga de un `.pdf`/`.docx`/`.txt`, extracción de texto, resumen IA, búsqueda inteligente con snippet, cambio de estado y descarga.
- Modificación rápida en vivo sugerida: agregar un campo o filtro en `backend/app/routers/documentos.py` y comprobarlo de inmediato en `/docs`.
