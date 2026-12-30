import { Download, Eye, FileText, Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { CategoriaOut, DocumentoOut } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatBytes, formatDate } from '../utils/format';

interface Props {
  documents: DocumentoOut[];
  categories: CategoriaOut[];
  initialCategoryId?: number | null;
  initialEstado?: string;
  onOpenDoc: (id: number) => void;
  onOpenUpload: () => void;
  onChanged: () => void;
}

export function DocumentsPage({
  documents,
  categories,
  initialCategoryId = null,
  initialEstado = '',
  onOpenDoc,
  onOpenUpload,
  onChanged,
}: Props) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(initialCategoryId ? String(initialCategoryId) : '');
  const [estado, setEstado] = useState(initialEstado);

  useEffect(() => {
    setCat(initialCategoryId ? String(initialCategoryId) : '');
  }, [initialCategoryId]);

  useEffect(() => {
    setEstado(initialEstado);
  }, [initialEstado]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return documents.filter((d) => {
      if (cat && String(d.categoria_id) !== cat) return false;
      if (estado && d.estado !== estado) return false;
      if (!term) return true;
      return d.titulo.toLowerCase().includes(term) || d.nombre_archivo.toLowerCase().includes(term);
    });
  }, [documents, q, cat, estado]);

  const onDownload = async (d: DocumentoOut) => {
    try {
      const blob = await api.downloadDocumentBlob(d.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = d.nombre_archivo;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo descargar el documento.');
    }
  };

  const onDelete = async (d: DocumentoOut) => {
    if (!window.confirm(`¿Eliminar "${d.titulo}"?`)) return;
    try {
      await api.deleteDocument(d.id);
      toast.success('Documento eliminado');
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar el documento.');
    }
  };

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Biblioteca de Documentos</h1>
          <p className="mt-1 text-[15px] text-[#57606A] dark:text-[#8B949E]">
            Mostrando <strong className="font-semibold text-[#1C2128] dark:text-[#E6EDF3]">{filtered.length}</strong> de {documents.length} documentos indexados.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenUpload}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E]"
        >
          <Upload className="h-4 w-4" /> Subir documento
        </button>
      </header>

      <div className="grid grid-cols-1 gap-3.5 rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57606A]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filtrar por título o nombre de archivo..."
            className="w-full rounded-xl border border-paper-border bg-paper-bg py-2.5 pr-4 pl-10 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-3"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className="rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-3"
        >
          <option value="">Todos los estados</option>
          {['Borrador', 'Revisión', 'Aprobado', 'Archivado'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-paper-border bg-paper-surface py-16 text-center dark:border-white/12 dark:bg-slatex-surface">
          <FileText className="h-10 w-10 text-[#57606A]/50" />
          <p className="mt-3 text-base font-semibold">No se encontraron documentos</p>
          <p className="mt-1 text-sm text-[#57606A] dark:text-[#8B949E]">Ajusta los filtros o sube un nuevo archivo.</p>
        </div>
      ) : (
        <>
          {/* Tarjetas móviles */}
          <div className="space-y-3 md:hidden">
            {filtered.map((d) => {
              const kind = fileKind(d.tipo_mime, d.nombre_archivo);
              return (
                <article
                  key={d.id}
                  onClick={() => onOpenDoc(d.id)}
                  className="cursor-pointer space-y-3 rounded-2xl border border-paper-border bg-paper-surface p-4 dark:border-white/[0.08] dark:bg-slatex-surface"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-[15px] leading-snug">{d.titulo}</h3>
                    <span className={`shrink-0 rounded border px-2 py-0.5 font-mono text-xs font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                  </div>
                  <p className="font-mono text-xs text-[#57606A] dark:text-[#8B949E]">
                    {d.categoria_nombre} · {formatBytes(d.tamano_bytes)} · {formatDate(d.creado_en)}
                  </p>
                  <div className="flex items-center justify-between pt-1" onClick={(e) => e.stopPropagation()}>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span>
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => onOpenDoc(d.id)} className="rounded-lg border border-paper-border p-2 dark:border-white/10"><Eye className="h-4 w-4" /></button>
                      <button type="button" onClick={() => void onDownload(d)} className="rounded-lg border border-paper-border p-2 dark:border-white/10"><Download className="h-4 w-4" /></button>
                      <button type="button" onClick={() => void onDelete(d)} className="rounded-lg border border-paper-border p-2 text-rose-500 dark:border-white/10"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Tabla amplia en tablet/desktop */}
          <div className="hidden overflow-hidden rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[15px]">
                <thead>
                  <tr className="border-b border-paper-border text-xs font-semibold uppercase tracking-wider text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
                    <th className="px-6 py-4">Documento</th>
                    <th className="px-4 py-4">Categoría</th>
                    <th className="px-4 py-4">Estado</th>
                    <th className="px-4 py-4 text-right">Calidad IA</th>
                    <th className="px-4 py-4 text-right">Fecha</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
                  {filtered.map((d) => {
                    const kind = fileKind(d.tipo_mime, d.nombre_archivo);
                    return (
                      <tr key={d.id} onClick={() => onOpenDoc(d.id)} className="cursor-pointer transition hover:bg-paper-bg/80 dark:hover:bg-white/[0.03]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <span className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                            <div>
                              <p className="font-semibold">{d.titulo}</p>
                              <p className="font-mono text-xs text-[#57606A] dark:text-[#8B949E]">{d.nombre_archivo} · {formatBytes(d.tamano_bytes)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium">{d.categoria_nombre}</td>
                        <td className="px-4 py-4"><span className={`rounded-full border px-3 py-1 text-xs font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span></td>
                        <td className="px-4 py-4 text-right font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{Math.round(d.analisis_ia?.puntaje_calidad ?? 0)}/100</td>
                        <td className="px-4 py-4 text-right font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{formatDate(d.creado_en)}</td>
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex gap-1.5">
                            <button type="button" onClick={() => onOpenDoc(d.id)} title="Inspeccionar" className="rounded-lg p-2 hover:bg-accent-teal/10 hover:text-accent-teal"><Eye className="h-4 w-4" /></button>
                            <button type="button" onClick={() => void onDownload(d)} title="Descargar" className="rounded-lg p-2 hover:bg-accent-teal/10 hover:text-accent-teal"><Download className="h-4 w-4" /></button>
                            <button type="button" onClick={() => void onDelete(d)} title="Eliminar" className="rounded-lg p-2 hover:bg-rose-500/10 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
