from collections import Counter
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.entities import Categoria, Documento, RolEnum, Usuario
from app.schemas.schemas import DashboardMetricasOut

router = APIRouter(prefix="/api/v1/dashboard", tags=["Dashboard Analítico"])


@router.get("/metricas", response_model=DashboardMetricasOut)
def get_dashboard_metrics(
    current_user: Annotated[Usuario, Depends(get_current_user)],
    db: Annotated[Session, Depends(get_db)],
    categoria_id: int | None = Query(default=None),
) -> DashboardMetricasOut:
    filters = [Documento.eliminado.is_(False)]
    if current_user.rol != RolEnum.ADMIN.value:
        filters.append(Documento.usuario_id == current_user.id)
    if categoria_id is not None:
        filters.append(Documento.categoria_id == categoria_id)

    docs = db.scalars(
        select(Documento)
        .options(selectinload(Documento.categoria), selectinload(Documento.analisis_ia))
        .where(*filters)
    ).all()

    total_docs = len(docs)
    procesados = sum(1 for d in docs if d.analisis_ia and d.analisis_ia.resumen)
    pct_proc = round((procesados / total_docs) * 100, 1) if total_docs else 0.0
    scores = [d.analisis_ia.puntaje_calidad for d in docs if d.analisis_ia]
    avg_quality = round(sum(scores) / len(scores), 1) if scores else 0.0

    cat_totales = db.scalar(select(func.count(Categoria.id))) or 0
    cat_activas = db.scalar(select(func.count(Categoria.id)).where(Categoria.activa.is_(True))) or 0

    cat_counter = Counter(d.categoria.nombre if d.categoria else "Sin categoría" for d in docs)
    distribucion = [
        {
            "categoria": name,
            "cantidad": count,
            "porcentaje": round((count / total_docs) * 100, 1) if total_docs else 0.0,
        }
        for name, count in cat_counter.most_common()
    ]

    by_day: Counter[str] = Counter()
    by_day_ai: Counter[str] = Counter()
    for d in docs:
        label = d.creado_en.strftime("%Y-%m-%d")
        by_day[label] += 1
        if d.analisis_ia and d.analisis_ia.resumen:
            by_day_ai[label] += 1

    tendencia = [
        {"periodo": day, "cargados": by_day[day], "resumidos": by_day_ai[day]}
        for day in sorted(by_day.keys())[-6:]
    ]

    return DashboardMetricasOut(
        total_documentos=total_docs,
        procesados_ia=procesados,
        porcentaje_procesados=pct_proc,
        categorias_activas=cat_activas,
        categorias_totales=cat_totales,
        calidad_promedio=avg_quality,
        distribucion_categorias=distribucion,
        tendencia_semanal=tendencia,
    )
