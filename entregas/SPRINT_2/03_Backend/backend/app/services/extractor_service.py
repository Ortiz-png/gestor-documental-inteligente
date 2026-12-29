from pathlib import Path
from uuid import uuid4

from docx import Document as DocxDocument
from fastapi import HTTPException, UploadFile, status
from pypdf import PdfReader

from app.core.config import settings

ALLOWED_EXTENSIONS = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".txt": "text/plain",
}

ALLOWED_MIMES = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "application/octet-stream",  # Algunos navegadores envían esto para .docx/.txt; validamos firma mágica
}


def _validate_magic_bytes(ext: str, content: bytes) -> bool:
    if ext == ".pdf":
        return content.startswith(b"%PDF")
    if ext == ".docx":
        return content.startswith(b"PK")
    if ext == ".txt":
        try:
            content[:2048].decode("utf-8")
            return True
        except UnicodeDecodeError:
            try:
                content[:2048].decode("latin-1")
                return True
            except UnicodeDecodeError:
                return False
    return False


async def validate_and_store_file(upload: UploadFile) -> tuple[str, str, str, int]:
    """Valida extensión, tamaño y firma mágica; guarda con UUID seguro."""
    original_name = Path(upload.filename or "archivo").name
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Formato no permitido ('{ext}'). Solo se aceptan PDF, DOCX y TXT.",
        )

    content = await upload.read()
    size_bytes = len(content)
    if size_bytes == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo está vacío.",
        )
    if size_bytes > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"El archivo excede el límite máximo de {settings.max_upload_mb} MB.",
        )

    if upload.content_type and upload.content_type not in ALLOWED_MIMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Tipo MIME no permitido: {upload.content_type}.",
        )

    if not _validate_magic_bytes(ext, content):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El contenido real del archivo no coincide con su extensión declarada.",
        )

    storage_root = Path(settings.storage_dir)
    storage_root.mkdir(parents=True, exist_ok=True)
    safe_filename = f"{uuid4().hex}{ext}"
    dest_path = (storage_root / safe_filename).resolve()
    if storage_root.resolve() not in dest_path.parents:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ruta de archivo inválida.")

    dest_path.write_bytes(content)
    normalized_mime = ALLOWED_EXTENSIONS[ext]
    return original_name, str(dest_path), normalized_mime, size_bytes


def extract_text_from_file(file_path: str, mime_type: str) -> str:
    """Extrae texto limpio de PDF, DOCX o TXT sin lanzar fallo fatal si está escaneado."""
    path = Path(file_path)
    if not path.exists():
        return ""

    try:
        if mime_type == "application/pdf" or path.suffix.lower() == ".pdf":
            reader = PdfReader(str(path))
            pages = [(page.extract_text() or "").strip() for page in reader.pages]
            return "\n\n".join(p for p in pages if p).strip()

        if path.suffix.lower() == ".docx":
            doc = DocxDocument(str(path))
            paragraphs = [p.text.strip() for p in doc.paragraphs if p.text.strip()]
            return "\n".join(paragraphs).strip()

        raw = path.read_bytes()
        try:
            return raw.decode("utf-8").strip()
        except UnicodeDecodeError:
            return raw.decode("latin-1", errors="ignore").strip()
    except Exception:
        return ""
