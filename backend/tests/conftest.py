from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import settings
from app.core.database import Base, get_db
from app.core.security import hash_password
from app.main import app
from app.models.entities import Categoria, RolEnum, Usuario


@pytest.fixture()
def client(tmp_path: Path):
    db_file = tmp_path / "test_documind.db"
    storage_dir = tmp_path / "storage"
    storage_dir.mkdir(parents=True, exist_ok=True)
    settings.storage_dir = str(storage_dir)

    test_engine = create_engine(f"sqlite:///{db_file.as_posix()}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(bind=test_engine, autocommit=False, autoflush=False)
    Base.metadata.create_all(bind=test_engine)

    with TestingSessionLocal() as db:
        db.add(
            Usuario(
                nombre="Admin Test",
                email="admin@test.co",
                password_hash=hash_password("Admin1234!"),
                rol=RolEnum.ADMIN.value,
                activo=True,
            )
        )
        db.add(Categoria(nombre="Técnico", descripcion="Docs técnicos", activa=True))
        db.add(Categoria(nombre="Contratos", descripcion="Docs legales", activa=True))
        db.commit()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    test_engine.dispose()
