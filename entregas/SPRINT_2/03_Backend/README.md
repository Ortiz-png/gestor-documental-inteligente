# Gestor Documental Inteligente

Proyecto formativo **#21** asignado en el programa **Tecnólogo en Análisis y Desarrollo de Software (ADSO)** — **SENA, Ficha 3407799**.

- **Aprendiz:** Santiago Ortiz Claros
- **Nivel:** Avanzado
- **Metodología:** Scrum simplificado (4 semanas)
- **Stack Tecnológico:** Python · FastAPI · PostgreSQL

---

## Descripción y Alcance (MVP 4 Semanas)

Sistema web para el **almacenamiento, clasificación y consulta inteligente de documentos**:
- **Módulos principales:** `documentos`, `categorías`, `usuarios` y `búsquedas`.
- **Capacidades de IA:** Extracción automática de texto y generación de resúmenes ejecutivos.
- **Límite de alcance:** Enfoque en MVP funcional y verificable en 4 semanas (sin integraciones externas complejas fuera del alcance de clase).

---

## Estrategia de Ramas (Git Flow Simplificado)

- `main`: Rama estable de producción / entregas finales validadas.
- `QA`: Rama de pruebas funcionales, integración y verificación previa a `main`.
- `develop`: Rama principal de desarrollo e integración de nuevas funcionalidades.

---

## Flujo de Herramientas (Semana 1)

1. **Prompt Cowboy:** Refinamiento del prompt base para el diseño funcional y de interfaz.
2. **NotebookLM:** Centralización de fuentes, requisitos (SRS), modelo de datos y documentación.
3. **Google Stitch:** Generación de prototipos visuales (canvas/pantallas sin código, en lugar de Figma).
4. **Google AI Studio:** Apoyo en la construcción progresiva del aplicativo con los insumos validados.

---

## Cronograma Scrum (4 Semanas)

| Semana | Sprint | Actividad Principal | Evidencias / Entregables |
| :--- | :--- | :--- | :--- |
| **1 (Completada)** | Sprint 1 | Análisis y diseño | SRS IEEE 830 (`30 HU`, `30 RF`, `30 RNF`), 5 diagramas UML/MER, prototipo UI/UX auditado, registro de prompts |
| **2 (Actual)** | Sprint 2 | Backend y base de datos | Esquema PostgreSQL 18, API REST FastAPI, Auth JWT + Argon2id/RBAC, CRUD, extracción de texto, IA y pruebas `pytest` |
| **3** | Sprint 3 | Frontend e integración | Interfaz gráfica responsive, integración con API, validaciones y pruebas de integración |
| **4** | Sprint 4 | Pruebas y despliegue | Pruebas funcionales/usabilidad, correcciones, despliegue, MVP y sustentación |

---

## Ejecución del Backend (Semana 2)

```powershell
# 1. Crear entorno virtual e instalar dependencias
python -m venv .venv
.\.venv\Scripts\pip install -r backend\requirements.txt

# 2. (Opcional) Levantar PostgreSQL 18 con Docker y configurar .env desde .env.example
docker compose up -d db
copy .env.example .env

# 3. Cargar datos semilla y arrancar API REST (Swagger en http://127.0.0.1:8000/docs)
$env:PYTHONPATH="backend"
.\.venv\Scripts\python.exe backend\seed.py
.\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --reload --port 8000

# 4. Ejecutar pruebas automatizadas
.\.venv\Scripts\pytest.exe backend\tests -v
```

---

## Rúbrica de Evaluación (100 Puntos)

| Criterio | Puntos |
| :--- | :---: |
| Análisis de requisitos e historias de usuario | 10 |
| Diseño de arquitectura y base de datos | 15 |
| Desarrollo del backend | 15 |
| Desarrollo del frontend | 15 |
| Integración y funcionamiento | 15 |
| Pruebas de software y calidad | 15 |
| Uso responsable y documentado de IA | 5 |
| Sustentación y dominio técnico | 10 |
| **Total** | **100** |

---

## Reglas de Trabajo con IA

1. Todo código o artefacto generado con IA debe ser **revisado y explicado** por el aprendiz.
2. Mantener el repositorio en GitHub con historial de cambios claro (`develop` → `QA` → `main`).
3. **Documentar los prompts más importantes** utilizados en [docs/semana-1/04-registro-prompts-ia.md](docs/semana-1/04-registro-prompts-ia.md).
4. No entregar código que no se pueda explicar ni modificar en vivo durante la sustentación.
5. Incluir pruebas funcionales y de integración verificables.

---

## Estructura de Documentación (Semana 1)

```text
docs/
├── referencias/
│   ├── Asignacion_Proyectos_ADSO_Ficha_3407799.docx  # Asignación oficial Ficha 3407799
│   └── prompt-referencia-auditor.md                  # Plantilla de prompt de referencia
└── semana-1/
    ├── SRS_Gestor_Documental_Inteligente.docx        # SRS oficial v1.2 (30 HU, 30 RF, 30 RNF, 5 diagramas + 6 capturas)
    ├── 04-registro-prompts-ia.md                     # Bitácora de prompts y herramientas IA
    ├── 05-prompt-optimizado-promptcowboy.md          # Prompt refinado en Prompt Cowboy
    ├── design-system/                                # Sistema de diseño Enterprise (ui-ux-pro-max)
    ├── diagramas/                                    # Arquitectura, Casos de Uso, Secuencia y MER (HTML/SVG + PNG)
    └── prototipo-ui/                                 # Mockups interactivos (Tailwind + Lucide + Chart.js) + capturas
```

