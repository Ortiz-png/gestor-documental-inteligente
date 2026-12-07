import { Download, Eye, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { CategoriaOut, DocumentoOut } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatBytes, formatDate } from '../utils/format';

interface Props {
  documents: DocumentoOut[];
  categories: CategoriaOut[];
  onOpenDoc: (id: number) => void;
  onOpenUpload: () => void;
  onChanged: () => void;
}

export function DocumentsPage({ documents, categories, onOpenDoc, onOpenUpload, onChanged }: Props) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [estado, setEstado] = useState('');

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
    const blob = await api.downloadDocumentBlob(d.id);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = d.nombre_archivo;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onDelete = async (d: DocumentoOut) => {
    if (!window.confirm(`¿Eliminar "${d.titulo}"?`)) return;
    await api.deleteDocument(d.id);
    toast.success('Documento eliminado');
    onChanged();
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">Repositorio Documental</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Biblioteca de Documentos</h1>
        </div>
        <button type="button" onClick={onOpenUpload} className="inline-flex items-center gap-2 rounded-xl bg-accent-teal px-4 py-2.5 text-xs font-semibold text-white">
          <Upload className="h-4 w-4" /> Subir documento
        </button>
      </header>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-paper-border bg-paper-surface p-4 dark:border-white/[0.08] dark:bg-slatex-surface md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#57606A]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filtrar por título o archivo..."
            className="w-full rounded-xl border border-paper-border bg-paper-bg py-2 pr-3 pl-10 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg"
          />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-xl border border-paper-border bg-paper-bg px-3 py-2 text-sm dark:border-white/10 dark:bg-slatex-bg md:col-span-3">
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className="rounded-xl border border-paper-border bg-paper-bg px-3 py-2 text-sm dark:border-white/10 dark:bg-slatex-bg md:col-span-3">
          <option value="">Todos los estados</option>
          {['Borrador', 'Revisión', 'Aprobado', 'Archivado'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-paper-border text-[11px] uppercase tracking-wider text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
                <th className="px-5 py-3">Documento</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Calidad</th>
                <th className="px-4 py-3 text-right">Fecha</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
              {filtered.map((d) => {
                const kind = fileKind(d.tipo_mime, d.nombre_archivo);
                return (
                  <tr key={d.id} onClick={() => onOpenDoc(d.id)} className="cursor-pointer transition hover:bg-paper-bg/80 dark:hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${fileBadgeClass(kind)}`}>{kind}</span>
                        <div>
                          <p className="font-semibold">{d.titulo}</p>
                          <p className="font-mono text-[11px] text-[#57606A] dark:text-[#8B949E]">{d.nombre_archivo} · {formatBytes(d.tamano_bytes)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">{d.categoria_nombre}</td>
                    <td className="px-4 py-3.5"><span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${estadoBadgeClass(d.estado)}`}>{d.estado}</span></td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-emerald-600 dark:text-emerald-400">{Math.round(d.analisis_ia?.puntaje_calidad ?? 0)}/100</td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{formatDate(d.creado_en)}</td>
                    <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => onOpenDoc(d.id)} className="rounded-lg p-1.5 hover:bg-accent-teal/10 hover:text-accent-teal"><Eye className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void onDownload(d)} className="rounded-lg p-1.5 hover:bg-accent-teal/10 hover:text-accent-teal"><Download className="h-4 w-4" /></button>
                        <button type="button" onClick={() => void onDelete(d)} className="rounded-lg p-1.5 hover:bg-rose-500/10 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
