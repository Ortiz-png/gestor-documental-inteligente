import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Download, FileCode2, Loader2, RefreshCw, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { DocumentoDetalleOut, EstadoDocumento } from '../types';
import { estadoBadgeClass, fileBadgeClass, fileKind, formatBytes, formatDate } from '../utils/format';

interface Props {
  docId: number | null;
  onClose: () => void;
  onChanged: () => void;
}

const ESTADOS: EstadoDocumento[] = ['Borrador', 'Revisión', 'Aprobado', 'Archivado'];

export function DocumentDrawer({ docId, onClose, onChanged }: Props) {
  const [doc, setDoc] = useState<DocumentoDetalleOut | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (docId === null) {
      setDoc(null);
      return;
    }
    let active = true;
    setLoading(true);
    api.getDocument(docId)
      .then((d) => active && setDoc(d))
      .catch((e) => {
        toast.error(e instanceof Error ? e.message : 'Error al cargar');
        onClose();
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [docId, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && docId !== null) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [docId, onClose]);

  const handleDownload = async () => {
    if (!doc) return;
    try {
      const blob = await api.downloadDocumentBlob(doc.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.nombre_archivo;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al descargar');
    }
  };

  const handleExport = async () => {
    if (!doc) return;
    try {
      const data = await api.exportDocumentJson(doc.id);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `doc-${doc.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al exportar JSON');
    }
  };

  const handleStatus = async (estado: EstadoDocumento) => {
    if (!doc) return;
    setBusy(true);
    try {
      const updated = await api.updateDocument(doc.id, { estado });
      setDoc(updated);
      onChanged();
      toast.success(`Estado actualizado a ${estado}`);
    } finally {
      setBusy(false);
    }
  };

  const handleReprocess = async () => {
    if (!doc) return;
    setBusy(true);
    try {
      const updated = await api.reprocessDocument(doc.id);
      setDoc(updated);
      onChanged();
      toast.success('Análisis IA actualizado');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!doc || !window.confirm(`¿Eliminar "${doc.titulo}"?`)) return;
    setBusy(true);
    try {
      await api.deleteDocument(doc.id);
      toast.success('Documento eliminado lógicamente');
      onChanged();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {docId !== null && (
        <motion.div
          key="doc-drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <motion.aside
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-paper-border bg-paper-surface shadow-2xl dark:border-white/10 dark:bg-slatex-surface"
          >
            <header className="flex items-center justify-between border-b border-paper-border px-6 py-4 dark:border-white/[0.08]">
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold">{doc?.titulo ?? 'Cargando...'}</h2>
                {doc && (
                  <p className="font-mono text-xs text-[#57606A] dark:text-[#8B949E]">
                    {doc.categoria_nombre} · {formatBytes(doc.tamano_bytes)} · {formatDate(doc.creado_en)}
                  </p>
                )}
              </div>
              <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1.5 hover:bg-paper-elevated dark:hover:bg-white/[0.06]">
                <X className="h-4 w-4" />
              </button>
            </header>

            {loading || !doc ? (
              <div className="flex flex-1 items-center justify-center gap-2 text-sm text-[#57606A]">
                <Loader2 className="h-5 w-5 animate-spin text-accent-teal" />
                <span>Cargando ficha e inspector IA...</span>
              </div>
            ) : (
              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${fileBadgeClass(fileKind(doc.tipo_mime, doc.nombre_archivo))}`}>
                    {fileKind(doc.tipo_mime, doc.nombre_archivo)}
                  </span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estadoBadgeClass(doc.estado)}`}>
                    {doc.estado}
                  </span>
                  <button type="button" onClick={() => void handleDownload()} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-2.5 py-1 text-xs font-medium dark:border-white/10">
                    <Download className="h-3.5 w-3.5" /> Descargar
                  </button>
                  <button type="button" onClick={() => void handleExport()} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-2.5 py-1 text-xs font-medium dark:border-white/10">
                    <FileCode2 className="h-3.5 w-3.5" /> JSON
                  </button>
                  <button type="button" disabled={busy} onClick={() => void handleReprocess()} className="inline-flex items-center gap-1.5 rounded-lg bg-accent-teal/15 px-2.5 py-1 text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
                    <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> Reprocesar IA
                  </button>
                </div>

                {/* Resumen IA */}
                <section className="rounded-2xl border border-paper-border bg-paper-bg p-4 dark:border-white/[0.08] dark:bg-slatex-bg">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-teal dark:text-accent-teal-soft">
                      <Sparkles className="h-3.5 w-3.5" /> Resumen Ejecutivo IA
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      Calidad {Math.round(doc.analisis_ia?.puntaje_calidad ?? 0)}/100
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{doc.analisis_ia?.resumen}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(doc.analisis_ia?.palabras_clave ?? []).map((kw) => (
                      <span key={kw} className="rounded-md bg-accent-teal/12 px-2 py-0.5 font-mono text-xs text-accent-teal dark:text-accent-teal-soft">
                        #{kw}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {(doc.analisis_ia?.hallazgos ?? []).map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-[#57606A] dark:text-[#8B949E]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-teal" />
                        <span>{h.texto}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Ciclo de vida */}
                <section>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#57606A] dark:text-[#8B949E]">
                    Cambiar estado (ISO 15489)
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {ESTADOS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStatus(st)}
                        className={`rounded-xl border py-2 text-xs font-semibold transition ${
                          doc.estado === st
                            ? 'border-accent-teal bg-accent-teal/15 text-accent-teal dark:text-accent-teal-soft'
                            : 'border-paper-border bg-paper-bg text-[#57606A] dark:border-white/10 dark:bg-slatex-bg dark:text-[#8B949E]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Texto extraído */}
                <section>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#57606A] dark:text-[#8B949E]">
                    Texto extraído indexado (FTS)
                  </p>
                  <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl border border-paper-border bg-paper-bg p-4 font-sans text-xs leading-relaxed dark:border-white/[0.08] dark:bg-slatex-bg">
                    {doc.texto_extraido || 'Sin texto extraído.'}
                  </pre>
                </section>

                <div className="flex justify-end pt-2">
                  <button type="button" onClick={() => void handleDelete()} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" /> Eliminar lógicamente
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
