import { ArrowUpRight, CheckCircle2, Clock, FileText, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import type { CategoriaOut, DashboardMetricasOut, DocumentoOut } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatBytes, formatDate } from '../utils/format';

interface Props {
  metrics: DashboardMetricasOut | null;
  documents: DocumentoOut[];
  categories: CategoriaOut[];
  onOpenDoc: (id: number) => void;
  onOpenUpload: () => void;
  onGoDocs: () => void;
  onOpenCategory: (categoryId: number) => void;
  onOpenStatus: (estado: string) => void;
}

const COLORS = ['#0F766E', '#4338CA', '#B45309', '#64748B', '#059669'];

const STATUS_META = [
  { key: 'Aprobado', label: 'Aprobados', barClass: 'bg-emerald-500', desc: 'Listos y validados' },
  { key: 'Revisión', label: 'En revisión', barClass: 'bg-amber-500', desc: 'Pendientes de visto bueno' },
  { key: 'Borrador', label: 'Borradores', barClass: 'bg-indigo-500', desc: 'Recién subidos o en edición' },
  { key: 'Archivado', label: 'Archivados', barClass: 'bg-slate-400', desc: 'Histórico guardado' },
] as const;

export function DashboardPage({
  metrics,
  documents,
  categories,
  onOpenDoc,
  onOpenUpload,
  onGoDocs,
  onOpenCategory,
  onOpenStatus,
}: Props) {
  const { user } = useAuth();
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const categorias = metrics?.distribucion_categorias ?? [];
  const activeCat = activeSlice !== null ? categorias[activeSlice] : null;
  const activeColor = activeSlice !== null ? COLORS[activeSlice % COLORS.length] : null;

  const pendingDocs = documents.filter((d) => d.estado === 'Borrador' || d.estado === 'Revisión');
  const approvedCount = documents.filter((d) => d.estado === 'Aprobado').length;
  const totalDocsCount = metrics?.total_documentos ?? documents.length;
  const approvedPct = totalDocsCount > 0 ? Math.round((approvedCount / totalDocsCount) * 100) : 0;

  const kpis = [
    {
      label: 'Tus documentos',
      value: totalDocsCount,
      hint: 'Disponibles para consulta',
      icon: FileText,
      onClick: onGoDocs,
    },
    {
      label: 'Analizados con IA',
      value: metrics?.procesados_ia ?? 0,
      suffix: `${metrics?.porcentaje_procesados ?? 0}%`,
      hint: 'Con resumen y palabras clave',
      icon: Sparkles,
    },
    {
      label: 'Por revisar',
      value: pendingDocs.length,
      hint: pendingDocs.length > 0 ? 'Pendientes o en revisión' : 'Todo está al día',
      icon: Clock,
      onClick: onGoDocs,
    },
    {
      label: 'Aprobados',
      value: approvedCount,
      suffix: `${approvedPct}%`,
      hint: `Calidad promedio ${(metrics?.calidad_promedio ?? 0).toFixed(1)}/100`,
      icon: CheckCircle2,
      progress: approvedPct,
    },
  ];

  const handleCategoryClick = (categoryName: string) => {
    const match = categories.find((c) => c.nombre.toLowerCase() === categoryName.toLowerCase());
    if (match) onOpenCategory(match.id);
    else onGoDocs();
  };

  const statusBreakdown = STATUS_META.map((s) => {
    const count = documents.filter((d) => d.estado === s.key).length;
    const pct = documents.length > 0 ? Math.round((count / documents.length) * 100) : 0;
    return { ...s, count, pct };
  });

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Hola, {user?.nombre.split(' ')[0] ?? 'Usuario'}
          </h1>
          <p className="mt-1.5 text-[15px] text-[#57606A] dark:text-[#8B949E]">
            Revisa tus pendientes, consulta resúmenes con IA y abre cualquier archivo en un clic.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E]"
          >
            <Upload className="h-4 w-4" /> Subir documento
          </button>
        </div>
      </header>

      {/* 4 KPI Cards amplias y accionables */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              onClick={k.onClick}
              className={`rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface ${
                k.onClick ? 'cursor-pointer transition hover:border-accent-teal/50' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#57606A] dark:text-[#8B949E]">{k.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-teal/12 text-accent-teal dark:text-accent-teal-soft">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3.5 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold tabular-nums">{k.value}</span>
                {k.suffix && <span className="font-mono text-sm font-semibold text-accent-teal dark:text-accent-teal-soft">{k.suffix}</span>}
              </div>
              {typeof k.progress === 'number' && (
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-paper-elevated dark:bg-white/[0.08]">
                  <div className="h-full rounded-full bg-accent-teal transition-all" style={{ width: `${k.progress}%` }} />
                </div>
              )}
              <p className="mt-2 text-xs text-[#57606A] dark:text-[#8B949E]">{k.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Bloque útil: Pendientes por revisar en 1 clic */}
      {pendingDocs.length > 0 && (
        <section className="rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold">Pendientes por revisar</h2>
              <p className="text-xs text-[#57606A] dark:text-[#8B949E]">
                Abre cualquiera para ver su resumen IA y aprobarlo
              </p>
            </div>
            <button
              type="button"
              onClick={onGoDocs}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent-teal hover:underline dark:text-accent-teal-soft"
            >
              Ver biblioteca <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {pendingDocs.slice(0, 3).map((d) => {
              const kind = fileKind(d.tipo_mime, d.nombre_archivo);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onOpenDoc(d.id)}
                  className="flex flex-col justify-between rounded-xl border border-paper-border bg-paper-bg/70 p-4 text-left transition hover:border-accent-teal/50 dark:border-white/[0.07] dark:bg-slatex-bg/70"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-1 text-sm font-semibold">{d.titulo}</p>
                    <span className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${fileBadgeClass(kind)}`}>
                      {kind}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#57606A] dark:text-[#8B949E]">
                    <span className="truncate">{d.categoria_nombre}</span>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${estadoBadgeClass(d.estado)}`}>
                      {d.estado}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Estado real de documentos + Distribución por categoría */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-7 xl:col-span-8">
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Estado de tus documentos</h2>
                <p className="text-sm text-[#57606A] dark:text-[#8B949E]">
                  Avance real de revisión y aprobación de tu biblioteca
                </p>
              </div>
              <button
                type="button"
                onClick={onGoDocs}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent-teal hover:underline dark:text-accent-teal-soft"
              >
                Gestionar todos <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {statusBreakdown.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onOpenStatus(s.key)}
                  className="block w-full space-y-1.5 rounded-xl p-2 text-left transition hover:bg-paper-bg/80 dark:hover:bg-white/[0.04]"
                >
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${s.barClass}`} />
                      <span className="font-semibold">{s.label}</span>
                      <span className="hidden text-xs text-[#57606A] dark:text-[#8B949E] sm:inline">· {s.desc}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {s.count} <span className="text-[#57606A] dark:text-[#8B949E]">({s.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-paper-elevated dark:bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${s.barClass} transition-all duration-300`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-paper-border pt-4 text-xs text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
            <span>
              Almacenamiento usado:{' '}
              <strong className="font-mono text-[#1C2128] dark:text-[#E6EDF3]">
                {formatBytes(documents.reduce((acc, d) => acc + d.tamano_bytes, 0))}
              </strong>
            </span>
            <span>Haz clic en cualquier estado para filtrar tus documentos</span>
          </div>
        </div>

        <div className="rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-5 xl:col-span-4">
          <h2 className="text-base font-bold">Distribución por categoría</h2>
          <p className="mb-4 text-sm text-[#57606A] dark:text-[#8B949E]">Haz clic en una categoría para ver sus archivos</p>
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorias}
                  dataKey="cantidad"
                  nameKey="categoria"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                  onMouseEnter={(_, idx) => setActiveSlice(idx)}
                  onMouseLeave={() => setActiveSlice(null)}
                >
                  {categorias.map((e, i) => (
                    <Cell
                      key={e.categoria}
                      fill={COLORS[i % COLORS.length]}
                      fillOpacity={activeSlice === null || activeSlice === i ? 1 : 0.35}
                      style={{ cursor: 'pointer', transition: 'fill-opacity 180ms ease' }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Indicador dinámico centrado dentro del círculo */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              {activeCat ? (
                <>
                  <span
                    className="mb-1 h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: activeColor ?? '#0F766E' }}
                  />
                  <span className="max-w-[110px] truncate text-xs font-bold">
                    {activeCat.categoria}
                  </span>
                  <span
                    className="font-mono text-2xl font-extrabold tabular-nums leading-tight"
                    style={{ color: activeColor ?? undefined }}
                  >
                    {activeCat.cantidad}
                  </span>
                  <span className="font-mono text-[11px] text-[#57606A] dark:text-[#8B949E]">
                    {activeCat.porcentaje}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57606A] dark:text-[#8B949E]">
                    Total
                  </span>
                  <span className="font-mono text-2xl font-extrabold tabular-nums">
                    {metrics?.total_documentos ?? 0}
                  </span>
                  <span className="text-[11px] text-[#57606A] dark:text-[#8B949E]">docs</span>
                </>
              )}
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {categorias.map((c, i) => (
              <div
                key={c.categoria}
                onMouseEnter={() => setActiveSlice(i)}
                onMouseLeave={() => setActiveSlice(null)}
                onClick={() => handleCategoryClick(c.categoria)}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-sm transition ${
                  activeSlice === i ? 'bg-paper-elevated dark:bg-white/[0.06]' : ''
                }`}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {c.categoria}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{c.cantidad} ({c.porcentaje}%)</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documentos recientes: tabla en desktop, tarjetas en móvil */}
      <section className="rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
        <div className="flex items-center justify-between border-b border-paper-border px-6 py-4 dark:border-white/[0.08]">
          <div>
            <h2 className="text-base font-bold">Documentos recientes</h2>
            <p className="text-sm text-[#57606A] dark:text-[#8B949E]">Selecciona un documento para abrir el inspector IA</p>
          </div>
          <button type="button" onClick={onGoDocs} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-teal hover:underline dark:text-accent-teal-soft">
            Ver todos <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Vista móvil */}
        <div className="divide-y divide-paper-border/70 dark:divide-white/[0.06] md:hidden">
          {documents.slice(0, 6).map((d) => {
            const kind = fileKind(d.tipo_mime, d.nombre_archivo);
            return (
              <div key={d.id} onClick={() => onOpenDoc(d.id)} className="cursor-pointer space-y-2 p-4 hover:bg-paper-bg/70 dark:hover:bg-white/[0.03]">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[15px] leading-snug">{d.titulo}</p>
                  <span className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57606A] dark:text-[#8B949E]">
                  <span>{d.categoria_nombre} · {formatBytes(d.tamano_bytes)}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vista tablet/desktop */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-paper-border text-xs font-semibold uppercase tracking-wider text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
                <th className="px-6 py-3.5">Documento</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-6 py-3.5 text-right">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
              {documents.slice(0, 6).map((d) => {
                const kind = fileKind(d.tipo_mime, d.nombre_archivo);
                return (
                  <tr key={d.id} onClick={() => onOpenDoc(d.id)} className="cursor-pointer transition hover:bg-paper-bg/80 dark:hover:bg-white/[0.03]">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <span className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{d.titulo}</p>
                          <p className="truncate font-mono text-xs text-[#57606A] dark:text-[#8B949E]">
                            {d.nombre_archivo} · {formatBytes(d.tamano_bytes)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm font-medium text-[#57606A] dark:text-[#C9D1D9]">{d.categoria_nombre}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{formatDate(d.creado_en)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
