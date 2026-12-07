import io
from docx import Document as DocxDocument


def _login(client, email: str, password: str) -> dict[str, str]:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_check(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_auth_register_login_and_profile(client):
    r1 = client.post(
        "/api/v1/auth/register",
        json={"nombre": "Ana Pérez", "email": "ana@test.co", "password": "Password123!"},
    )
    assert r1.status_code == 201
    assert "password_hash" not in r1.json()

    r_dup = client.post(
        "/api/v1/auth/register",
        json={"nombre": "Ana Dup", "email": "ana@test.co", "password": "Password123!"},
    )
    assert r_dup.status_code == 409

    headers = _login(client, "ana@test.co", "Password123!")
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "ana@test.co"

    upd = client.patch(
        "/api/v1/auth/me",
        headers=headers,
        json={"nombre": "Ana María Pérez"},
    )
    assert upd.status_code == 200
    assert upd.json()["nombre"] == "Ana María Pérez"


def test_rbac_categories_and_users(client):
    client.post(
        "/api/v1/auth/register",
        json={"nombre": "Usuario Normal", "email": "user@test.co", "password": "Password123!"},
    )
    user_headers = _login(client, "user@test.co", "Password123!")
    admin_headers = _login(client, "admin@test.co", "Admin1234!")

    # Usuario normal no puede crear categoría ni listar usuarios
    assert client.post("/api/v1/categorias", headers=user_headers, json={"nombre": "Finanzas"}).status_code == 403
    assert client.get("/api/v1/usuarios", headers=user_headers).status_code == 403

    # Admin sí puede crear y desactivar categoría
    c_resp = client.post(
        "/api/v1/categorias",
        headers=admin_headers,
        json={"nombre": "Finanzas", "descripcion": "Presupuestos"},
    )
    assert c_resp.status_code == 201
    cat_id = c_resp.json()["id"]

    d_resp = client.delete(f"/api/v1/categorias/{cat_id}", headers=admin_headers)
    assert d_resp.status_code == 200
    assert d_resp.json()["activa"] is False

    # Admin no puede revocar el último admin activo
    users = client.get("/api/v1/usuarios", headers=admin_headers).json()
    admin_id = next(u["id"] for u in users if u["email"] == "admin@test.co")
    revoke = client.patch(f"/api/v1/usuarios/{admin_id}/rol", headers=admin_headers, json={"rol": "usuario"})
    assert revoke.status_code == 400


def test_document_upload_extraction_ai_search_bola_and_dashboard(client):
    client.post(
        "/api/v1/auth/register",
        json={"nombre": "Propietario", "email": "owner@test.co", "password": "Password123!"},
    )
    client.post(
        "/api/v1/auth/register",
        json={"nombre": "Otro Usuario", "email": "other@test.co", "password": "Password123!"},
    )
    owner_h = _login(client, "owner@test.co", "Password123!")
    other_h = _login(client, "other@test.co", "Password123!")

    cats = client.get("/api/v1/categorias", headers=owner_h).json()
    cat_id = cats[0]["id"]

    # Rechazo de extensión prohibida
    bad = client.post(
        "/api/v1/documentos",
        headers=owner_h,
        data={"titulo": "Archivo Malicioso", "categoria_id": str(cat_id)},
        files={"archivo": ("virus.exe", b"MZ12345", "application/octet-stream")},
    )
    assert bad.status_code == 400

    # Carga de DOCX real con texto
    buf = io.BytesIO()
    docx = DocxDocument()
    docx.add_paragraph(
        "Arquitectura del Gestor Documental Inteligente con FastAPI y PostgreSQL 18. "
        "Incluye autenticación JWT, extracción de texto y resúmenes automáticos con IA."
    )
    docx.save(buf)
    buf.seek(0)

    up = client.post(
        "/api/v1/documentos",
        headers=owner_h,
        data={"titulo": "Manual Arquitectura FastAPI", "categoria_id": str(cat_id)},
        files={
            "archivo": (
                "manual_fastapi.docx",
                buf.getvalue(),
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert up.status_code == 201, up.text
    doc = up.json()
    doc_id = doc["id"]
    assert "FastAPI" in doc["texto_extraido"]
    assert doc["analisis_ia"] is not None
    assert doc["analisis_ia"]["puntaje_calidad"] >= 70
    assert len(doc["analisis_ia"]["palabras_clave"]) >= 3

    # Protección BOLA: otro usuario no puede leer ni borrar
    assert client.get(f"/api/v1/documentos/{doc_id}", headers=other_h).status_code == 403
    assert client.delete(f"/api/v1/documentos/{doc_id}", headers=other_h).status_code == 403

    # Actualizar estado, descargar, reprocesar y exportar JSON
    upd = client.patch(f"/api/v1/documentos/{doc_id}", headers=owner_h, json={"estado": "Aprobado"})
    assert upd.status_code == 200
    assert upd.json()["estado"] == "Aprobado"

    dl = client.get(f"/api/v1/documentos/{doc_id}/descargar", headers=owner_h)
    assert dl.status_code == 200

    rep = client.post(f"/api/v1/documentos/{doc_id}/reprocesar", headers=owner_h)
    assert rep.status_code == 200

    exp = client.get(f"/api/v1/documentos/{doc_id}/exportar", headers=owner_h)
    assert exp.status_code == 200
    assert exp.json()["titulo"] == "Manual Arquitectura FastAPI"

    # Búsqueda inteligente + historial
    srch = client.get("/api/v1/busquedas?q=PostgreSQL", headers=owner_h)
    assert srch.status_code == 200
    assert srch.json()["total"] == 1
    assert "PostgreSQL" in srch.json()["items"][0]["snippet"]

    hist = client.get("/api/v1/busquedas/historial", headers=owner_h)
    assert hist.status_code == 200
    assert hist.json()[0]["termino_busqueda"] == "PostgreSQL"

    # Dashboard métricas
    dash = client.get("/api/v1/dashboard/metricas", headers=owner_h)
    assert dash.status_code == 200
    assert dash.json()["total_documentos"] == 1
    assert dash.json()["procesados_ia"] == 1
