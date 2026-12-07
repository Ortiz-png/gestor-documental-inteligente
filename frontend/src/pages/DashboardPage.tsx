import { ArrowUpRight, Command, FileText, FolderKanban, Gauge, Sparkles, Upload } from 'lucide-react';
import {
  Area,
  AreaChart,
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

export function DashboardPage({ metrics, documents, onOpenDoc, onOpenUpload, onOpenPalette, onGoDocs }: Props) {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const kpis = [
    { label: 'Documentos totales', value: metrics?.total_documentos ?? 0, hint: 'Repositorio activo', icon: FileText },
    { label: 'Procesados con IA', value: metrics?.procesados_ia ?? 0, suffix: `${metrics?.porcentaje_procesados ?? 0}%`, hint: 'Resumen y etiquetas', icon: Sparkles },
    { label: 'Categorías activas', value: metrics?.categorias_activas ?? 0, suffix: `/ ${metrics?.categorias_totales ?? 0}`, hint: 'Taxonomía vigente', icon: FolderKanban },
    { label: 'Calidad promedio IA', value: (metrics?.calidad_promedio ?? 0).toFixed(1), suffix: '/100', hint: 'Legibilidad documental', icon: Gauge },
  ];

  const tooltipStyle = {
    backgroundColor: isDark ? '#161D26' : '#FCFBF8',
    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #E5E2D9',
    borderRadius: '12px',
    fontSize: '12px',
    color: isDark ? '#E6EDF3' : '#1C2128',
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">
            Panel Analítico · Python + FastAPI + PostgreSQL 18
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Hola, {user?.nombre.split(' ')[0] ?? 'Usuario'}
          </h1>
          <p className="mt-1 text-sm text-[#57606A] dark:text-[#8B949E]">
            Supervisa métricas de ingesta, calidad IA y accede al inspector documental en un clic.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex items-center gap-2 rounded-xl border border-paper-border bg-paper-surface px-3.5 py-2 text-xs font-semibold dark:border-white/10 dark:bg-slatex-surface"
          >
            <Command className="h-3.5 w-3.5 text-accent-teal" /> Paleta <kbd className="font-mono text-[10px] opacity-70">Ctrl+K</kbd>
          </button>
          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-teal px-4 py-2 text-xs font-semibold text-white hover:bg-[#0D655E]"
          >
            <Upload className="h-3.5 w-3.5" /> Subir documento
          </button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#57606A] dark:text-[#8B949E]">{k.label}</span>
                <Icon className="h-4 w-4 text-accent-teal dark:text-accent-teal-soft" />
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-bold tabular-nums">{k.value}</span>
                {k.suffix && <span className="font-mono text-xs text-accent-teal dark:text-accent-teal-soft">{k.suffix}</span>}
              </div>
              <p className="mt-1 text-xs text-[#57606A] dark:text-[#8B949E]">{k.hint}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-8">
          <h2 className="text-sm font-bold">Actividad de ingesta y análisis IA</h2>
          <p className="mb-4 text-xs text-[#57606A] dark:text-[#8B949E]">Documentos cargados vs resumidos</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.tendencia_semanal ?? []} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F766E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'} vertical={false} />
                <XAxis dataKey="periodo" tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: isDark ? '#8B949E' : '#57606A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="cargados" name="Cargados" stroke="#0F766E" strokeWidth={2.2} fill="url(#gTeal)" />
                <Area type="monotone" dataKey="resumidos" name="Resumidos IA" stroke="#4338CA" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-4">
          <h2 className="text-sm font-bold">Distribución por categoría</h2>
          <p className="mb-3 text-xs text-[#57606A] dark:text-[#8B949E]">Archivo corporativo</p>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={metrics?.distribucion_categorias ?? []} dataKey="cantidad" nameKey="categoria" innerRadius={46} outerRadius={70} paddingAngle={3} stroke="none">
                  {(metrics?.distribucion_categorias ?? []).map((e, i) => (
                    <Cell key={e.categoria} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5">
            {(metrics?.distribucion_categorias ?? []).map((c, i) => (
              <div key={c.categoria} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {c.categoria}
                </span>
                <span className="font-mono tabular-nums text-[#57606A] dark:text-[#8B949E]">{c.cantidad} ({c.porcentaje}%)</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
        <div className="flex items-center justify-between border-b border-paper-border px-5 py-4 dark:border-white/[0.08]">
          <h2 className="text-sm font-bold">Documentos recientes</h2>
          <button type="button" onClick={onGoDocs} className="inline-flex items-center gap-1 text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
            Ver todos <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
              {documents.slice(0, 6).map((d) => {
                const kind = fileKind(d.tipo_mime, d.nombre_archivo);
                return (
                  <tr key={d.id} onClick={() => onOpenDoc(d.id)} className="cursor-pointer transition hover:bg-paper-bg/80 dark:hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{d.titulo}</p>
                          <p className="truncate font-mono text-[11px] text-[#57606A] dark:text-[#8B949E]">
                            {d.nombre_archivo} · {formatBytes(d.tamano_bytes)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#57606A] dark:text-[#8B949E]">{d.categoria_nombre}</td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{formatDate(d.creado_en)}</td>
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
