import { ArrowUpRight, Command, FileText, FolderKanban, Gauge, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { DashboardMetricasOut, DocumentoOut } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatBytes, formatDate } from '../utils/format';

interface Props {
  metrics: DashboardMetricasOut | null;
  documents: DocumentoOut[];
  onOpenDoc: (id: number) => void;
  onOpenUpload: () => void;
  onOpenPalette: () => void;
  onGoDocs: () => void;
}

const COLORS = ['#0F766E', '#4338CA', '#B45309', '#64748B', '#059669'];

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{ name?: string; value?: number; color?: string; fill?: string }>;
  isDark: boolean;
}

function ChartTooltip({ active, label, payload, isDark }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 text-xs shadow-lg ${
        isDark
          ? 'border-white/15 bg-[#161D26] text-[#E6EDF3]'
          : 'border-[#E5E2D9] bg-[#FCFBF8] text-[#1C2128]'
      }`}
    >
      {label && (
        <p className={`mb-1.5 font-mono text-[11px] font-semibold ${isDark ? 'text-[#8B949E]' : 'text-[#57606A]'}`}>
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={`${entry.name}-${idx}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 font-medium">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill || '#0F766E' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono font-bold tabular-nums">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardPage({ metrics, documents, onOpenDoc, onOpenUpload, onOpenPalette, onGoDocs }: Props) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const categorias = metrics?.distribucion_categorias ?? [];
  const activeCat = activeSlice !== null ? categorias[activeSlice] : null;
  const activeColor = activeSlice !== null ? COLORS[activeSlice % COLORS.length] : null;

  const kpis = [
    { label: 'Documentos totales', value: metrics?.total_documentos ?? 0, hint: 'Repositorio activo', icon: FileText },
    { label: 'Procesados con IA', value: metrics?.procesados_ia ?? 0, suffix: `${metrics?.porcentaje_procesados ?? 0}%`, hint: 'Resumen y etiquetas', icon: Sparkles },
    { label: 'Categorías activas', value: metrics?.categorias_activas ?? 0, suffix: `/ ${metrics?.categorias_totales ?? 0}`, hint: 'Taxonomía vigente', icon: FolderKanban },
    { label: 'Calidad promedio IA', value: (metrics?.calidad_promedio ?? 0).toFixed(1), suffix: '/100', hint: 'Legibilidad documental', icon: Gauge },
  ];

  const trend = metrics?.tendencia_semanal ?? [];
  const areaCursor = { stroke: isDark ? 'rgba(45,212,191,0.4)' : 'rgba(15,118,110,0.4)', strokeWidth: 1.5 };

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Hola, {user?.nombre.split(' ')[0] ?? 'Usuario'}
          </h1>
          <p className="mt-1.5 text-[15px] text-[#57606A] dark:text-[#8B949E]">
            Supervisa la actividad documental, calidad IA y abre cualquier archivo en un clic.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-paper-surface px-4 py-2.5 text-sm font-semibold transition hover:border-accent-teal/50 dark:border-white/10 dark:bg-slatex-surface"
          >
            <Command className="h-4 w-4 text-accent-teal" /> Acceso rápido <kbd className="font-mono text-xs opacity-70">Ctrl+K</kbd>
          </button>
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E]"
          >
            <Upload className="h-4 w-4" /> Subir documento
          </button>
        </div>
      </header>

      {/* 4 KPI Cards amplias y legibles */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#57606A] dark:text-[#8B949E]">{k.label}</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-teal/12 text-accent-teal dark:text-accent-teal-soft">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-bold tabular-nums">{k.value}</span>
                {k.suffix && <span className="font-mono text-sm font-semibold text-accent-teal dark:text-accent-teal-soft">{k.suffix}</span>}
              </div>
              <p className="mt-2 text-sm text-[#57606A] dark:text-[#8B949E]">{k.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Gráficas equilibradas */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-7 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold">Actividad de ingesta y análisis IA</h2>
              <p className="text-sm text-[#57606A] dark:text-[#8B949E]">Documentos cargados frente a procesados con IA</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#57606A] dark:text-[#8B949E]">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent-teal" /> Cargados</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent-indigo" /> Resumidos IA</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {trend.length <= 2 ? (
                <BarChart data={trend} margin={{ top: 10, right: 16, left: -12, bottom: 0 }} barGap={10} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                  <XAxis dataKey="periodo" tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip isDark={isDark} />} cursor={false} shared={false} />
                  <Bar dataKey="cargados" name="Cargados" fill="#0F766E" radius={[8, 8, 0, 0]} maxBarSize={52} />
                  <Bar dataKey="resumidos" name="Resumidos IA" fill="#4338CA" radius={[8, 8, 0, 0]} maxBarSize={52} />
                </BarChart>
              ) : (
                <AreaChart data={trend} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F766E" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                  <XAxis dataKey="periodo" tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip isDark={isDark} />} cursor={areaCursor} />
                  <Area type="monotone" dataKey="cargados" name="Cargados" stroke="#0F766E" strokeWidth={2.4} fill="url(#gTeal)" />
                  <Area type="monotone" dataKey="resumidos" name="Resumidos IA" stroke="#4338CA" strokeWidth={2.2} strokeDasharray="5 4" fillOpacity={0} />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-5 xl:col-span-4">
          <h2 className="text-base font-bold">Distribución por categoría</h2>
          <p className="mb-4 text-sm text-[#57606A] dark:text-[#8B949E]">Proporción del archivo corporativo</p>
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
