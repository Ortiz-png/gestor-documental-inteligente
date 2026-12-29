from collections import Counter
import json
import re

import httpx

from app.core.config import settings

STOPWORDS_ES = {
    "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "en", "y", "o", "a", "al",
    "que", "se", "por", "para", "con", "su", "sus", "es", "son", "como", "mas", "más", "pero",
    "este", "esta", "estos", "estas", "ese", "esa", "sobre", "entre", "desde", "hasta", "sin",
    "todo", "toda", "todos", "todas", "cada", "puede", "pueden", "debe", "deben", "mediante",
    "ser", "fue", "han", "hay", "cual", "cuando", "donde", "si", "no", "lo", "le", "les",
}


def _extract_keywords_local(text: str, limit: int = 5) -> list[str]:
    tokens = re.findall(r"[A-Za-zÁÉÍÓÚáéíóúÑñ0-9]{4,}", text)
    cleaned = [t for t in tokens if t.lower() not in STOPWORDS_ES and not t.isdigit()]
    counts = Counter(t.lower() for t in cleaned)
    display_map = {}
    for t in cleaned:
        low = t.lower()
        if low not in display_map:
            display_map[low] = t.capitalize() if t.islower() else t
    return [display_map[w] for w, _ in counts.most_common(limit)]


def _summarize_local(text: str, titulo: str) -> str:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return f"No se pudo extraer texto legible del documento '{titulo}'. Puede tratarse de un PDF escaneado como imagen."
    sentences = re.split(r"(?<=[.!?])\s+", clean)
    selected = " ".join(sentences[:3]).strip()
    if len(selected) > 420:
        selected = selected[:417].rstrip() + "..."
    return selected


def _suggest_category(text: str, titulo: str, active_categories: list[str], current_category: str) -> str:
    combined = f"{titulo} {text}".lower()
    heuristics = {
        "contratos": ["contrato", "cláusula", "clausula", "confidencialidad", "nda", "acuerdo", "legal", "firma"],
        "finanzas": ["presupuesto", "factura", "costo", "financiero", "ingreso", "egreso", "pago", "saldo"],
        "técnico": ["api", "fastapi", "postgresql", "python", "arquitectura", "servidor", "endpoint", "software"],
        "académico": ["sena", "adso", "ficha", "aprendiz", "sprint", "scrum", "srs", "guía", "taller", "acta"],
    }
    best_cat = current_category
    best_hits = 0
    for cat in active_categories:
        keys = heuristics.get(cat.lower(), [cat.lower()])
        hits = sum(combined.count(k) for k in keys)
        if hits > best_hits:
            best_hits = hits
            best_cat = cat
    return best_cat or (active_categories[0] if active_categories else "General")


def _compute_quality(text: str, titulo: str) -> tuple[float, list[dict]]:
    findings: list[dict] = []
    length = len(text.strip())
    if length == 0:
        return 35.0, [
            {"tipo": "warn", "texto": "No se detectó texto extraíble (posible archivo escaneado sin capa OCR)."},
            {"tipo": "warn", "texto": "Búsqueda de texto completo limitada únicamente al título."},
        ]

    score = 72.0
    if length >= 150:
        score += 12.0
        findings.append({"tipo": "ok", "texto": f"Texto extraído con buena densidad ({length} caracteres)."})
    else:
        findings.append({"tipo": "warn", "texto": "Contenido breve; agrega mayor detalle para mejorar la indexación."})

    if len(titulo.strip()) >= 8:
        score += 8.0
        findings.append({"tipo": "ok", "texto": "Título descriptivo y metadatos base completos."})
    else:
        findings.append({"tipo": "warn", "texto": "Título demasiado corto para identificación documental."})

    non_ascii_noise = len(re.findall(r"[^\w\sáéíóúÁÉÍÓÚñÑ.,;:()\-/%$#¿?¡!\"']", text))
    if non_ascii_noise / max(length, 1) < 0.05:
        score += 5.0
        findings.append({"tipo": "ok", "texto": "Codificación UTF-8 limpia sin caracteres corruptos."})
    else:
        score -= 8.0
        findings.append({"tipo": "warn", "texto": "Se detectaron símbolos inusuales en la extracción de texto."})

    return round(min(max(score, 10.0), 99.0), 1), findings


def _try_gemini_analysis(text: str, titulo: str, active_categories: list[str]) -> dict | None:
    if not settings.gemini_api_key or not text.strip():
        return None
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent?key={settings.gemini_api_key}"
    )
    prompt = (
        "Analiza el siguiente documento y responde SOLO un JSON válido con las claves: "
        '"resumen" (máximo 4 líneas en español), "palabras_clave" (lista de 4 a 6 strings), '
        f'"categoria_sugerida" (elige una de: {", ".join(active_categories)}). '
        f"Título: {titulo}\nTexto:\n{text[:6000]}"
    )
    try:
        resp = httpx.post(
            url,
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=15.0,
        )
        resp.raise_for_status()
        raw = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not match:
            return None
        parsed = json.loads(match.group(0))
        if isinstance(parsed.get("resumen"), str) and isinstance(parsed.get("palabras_clave"), list):
            return parsed
    except Exception:
        return None
    return None


def analyze_document(
    texto: str,
    titulo: str,
    active_categories: list[str],
    current_category: str,
) -> dict:
    """Analiza un documento con Gemini API si está configurada, o fallback extractivo local."""
    score, findings = _compute_quality(texto, titulo)
    gemini_result = _try_gemini_analysis(texto, titulo, active_categories)

    if gemini_result:
        return {
            "resumen": gemini_result["resumen"].strip(),
            "palabras_clave": [str(k) for k in gemini_result["palabras_clave"][:6]],
            "categoria_sugerida": str(gemini_result.get("categoria_sugerida") or current_category),
            "puntaje_calidad": score,
            "hallazgos": findings,
            "estado_ia": "completado_gemini",
        }

    return {
        "resumen": _summarize_local(texto, titulo),
        "palabras_clave": _extract_keywords_local(f"{titulo} {texto}", limit=5),
        "categoria_sugerida": _suggest_category(texto, titulo, active_categories, current_category),
        "puntaje_calidad": score,
        "hallazgos": findings,
        "estado_ia": "completado_local" if texto.strip() else "texto_vacio",
    }
