$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "==> Iniciando FastAPI en http://127.0.0.1:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList @("-NoExit", "-Command", "Set-Location '$Root'; .\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload")

Write-Host "==> Iniciando Frontend Vite en http://127.0.0.1:5173 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList @("-NoExit", "-Command", "Set-Location '$Root\frontend'; npm run dev")

Start-Sleep -Seconds 3
Start-Process "http://127.0.0.1:5173"
Start-Process "http://127.0.0.1:8000/docs"
