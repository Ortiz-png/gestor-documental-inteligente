import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FileUp, Loader2, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { CategoriaOut, DocumentoDetalleOut } from '../types';
import { formatBytes } from '../utils/format';

interface Props {
  open: boolean;
  onClose: () => void;
  categories: CategoriaOut[];
  onUploaded: (doc: DocumentoDetalleOut) => void;
}

export function UploadModal({ open, onClose, categories, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState('');
  const [categoriaId, setCategoriaId] = useState(0);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const reduceMotion = useReducedMotion();

  const activeCats = categories.filter((c) => c.activa);
  useEffect(() => {
    if (open && activeCats.length > 0 && !activeCats.some((c) => c.id === categoriaId)) {
      setCategoriaId(activeCats[0].id);
    }
  }, [open, activeCats, categoriaId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file || !categoriaId) return;
    setSaving(true);
    try {
      const created = await api.uploadDocument(titulo.trim() || file.name, categoriaId, file);
      toast.success(`"${created.titulo}" procesado con IA.`);
      setFile(null);
      setTitulo('');
      onUploaded(created);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al subir el documento.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="upload-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div onClick={() => !saving && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: reduceMotion ? 0 : 0.16, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-md rounded-2xl border border-paper-border bg-paper-surface p-6 shadow-2xl dark:border-white/12 dark:bg-slatex-surface"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Subir documento</h2>
              <button type="button" onClick={onClose} disabled={saving} aria-label="Cerrar" className="rounded-lg p-1 hover:bg-paper-elevated dark:hover:bg-white/[0.06]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div
                onClick={() => inputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-paper-border bg-paper-bg p-6 text-center hover:border-accent-teal/60 dark:border-white/12 dark:bg-slatex-bg"
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (!f) return;
                    setFile(f);
                    if (!titulo) setTitulo(f.name.replace(/\.[^.]+$/, ''));
                  }}
                />
                <FileUp className="mb-2 h-6 w-6 text-accent-teal" />
                <p className="text-sm font-semibold">{file ? file.name : 'Selecciona PDF, DOCX o TXT'}</p>
                <p className="mt-1 font-mono text-xs text-[#57606A] dark:text-[#8B949E]">
                  {file ? formatBytes(file.size) : 'Máximo 10 MB · Validación MIME'}
                </p>
              </div>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Título descriptivo"
                className="w-full rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg"
              />
              <select
                value={categoriaId}
                onChange={(e) => setCategoriaId(Number(e.target.value))}
                className="w-full rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg"
              >
                {activeCats.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="rounded-xl border border-paper-border px-4 py-2 text-sm dark:border-white/10">
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!file || saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent-teal px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  <span>{saving ? 'Procesando...' : 'Procesar con IA'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
