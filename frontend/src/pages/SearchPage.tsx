import { Clock, FileSearch, Search, Sparkles } from 'lucide-react';
import { Fragment, useCallback, useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { BusquedaResponse, CategoriaOut, HistorialOut } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatDate } from '../utils/format';

interface Props {
  categories: CategoriaOut[];
  onOpenDoc: (id: number) => void;
}

function Snippet({ text, term }: { text: string; term: string }) {
  const q = term.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase() ? <mark key={i} className="search-mark">{p}</mark> : <Fragment key={i}>{p}</Fragment>
      )}
    </>
  );
}

export function SearchPage({ categories, onOpenDoc }: Props) {
  const [query, setQuery] = useState('');
  const [catId, setCatId] = useState('');
  const [result, setResult] = useState<BusquedaResponse | null>(null);
  const [history, setHistory] = useState<HistorialOut[]>([]);

  const runSearch = useCallback(async (term: string, c = catId) => {
    try {
      const res = await api.searchDocuments(term, c ? Number(c) : undefined);
      setResult(res);
      if (term.trim()) api.getSearchHistory().then(setHistory).catch(() => {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al ejecutar la búsqueda.');
    }
  }, [catId]);

  useEffect(() => {
    api.getSearchHistory().then(setHistory).catch(() => {});
    void runSearch('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <div className="space-y-7">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">
          PostgreSQL Full-Text Search (GIN)
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight">Búsqueda Inteligente</h1>
        <p className="mt-1 text-[15px] text-[#57606A] dark:text-[#8B949E]">
          Consulta dentro del contenido completo de tus documentos con snippets resaltados y ranking por relevancia.
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-accent-teal" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca cláusulas, FastAPI, PostgreSQL, presupuesto..."
              className="w-full rounded-xl border border-paper-border bg-paper-bg py-3 pr-4 pl-11 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg"
            />
          </div>
          <select
            value={catId}
            onChange={(e) => {
              setCatId(e.target.value);
              void runSearch(query, e.target.value);
            }}
            className="rounded-xl border border-paper-border bg-paper-bg px-4 py-3 text-sm dark:border-white/10 dark:bg-slatex-bg"
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-teal px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0D655E]">
            <Sparkles className="h-4 w-4" /> Buscar
          </button>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#57606A] dark:text-[#8B949E]">
              <Clock className="h-3.5 w-3.5" /> Recientes:
            </span>
            {history.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  setQuery(h.termino_busqueda);
                  void runSearch(h.termino_busqueda);
                }}
                className="rounded-full border border-paper-border bg-paper-bg px-3 py-1 text-xs font-medium hover:border-accent-teal/50 dark:border-white/10 dark:bg-slatex-bg"
              >
                {h.termino_busqueda}
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="space-y-4">
        {result && result.items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-paper-border bg-paper-surface py-14 text-center dark:border-white/12 dark:bg-slatex-surface">
            <FileSearch className="h-9 w-9 text-[#57606A]/50" />
            <p className="mt-3 text-base font-semibold">Sin coincidencias para tu búsqueda</p>
            <p className="mt-1 text-sm text-[#57606A] dark:text-[#8B949E]">Prueba con otro término o quita el filtro de categoría.</p>
          </div>
        )}
        {(result?.items ?? []).map((item) => {
          const d = item.documento;
          const kind = fileKind(d.tipo_mime, d.nombre_archivo);
          return (
            <article
              key={d.id}
              onClick={() => onOpenDoc(d.id)}
              className="cursor-pointer rounded-2xl border border-paper-border bg-paper-surface p-6 transition hover:border-accent-teal/50 dark:border-white/[0.08] dark:bg-slatex-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                  <h3 className="text-base font-bold">{d.titulo}</h3>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-accent-teal/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
                    Score {item.relevancia.toFixed(1)}
                  </span>
                  <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span>
                </div>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-[#57606A] dark:text-[#C9D1D9]">
                <Snippet text={item.snippet} term={result?.termino ?? ''} />
              </p>
              <p className="mt-3 font-mono text-xs text-[#57606A] dark:text-[#8B949E]">
                {d.categoria_nombre} · {d.nombre_archivo} · {formatDate(d.creado_en)}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
