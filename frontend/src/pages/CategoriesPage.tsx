import { FolderKanban, Plus, Power } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { CategoriaOut } from '../types';

export function CategoriesPage({ categories, onChanged }: { categories: CategoriaOut[]; onChanged: () => void }) {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'admin';
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.createCategory(nombre.trim(), descripcion.trim());
      setNombre('');
      setDescripcion('');
      toast.success('Categoría creada');
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const onToggle = async (c: CategoriaOut) => {
    try {
      if (c.activa) await api.deactivateCategory(c.id);
      else await api.updateCategory(c.id, { activa: true });
      toast.success('Estado actualizado');
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">Taxonomía</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Categorías Documentales</h1>
      </header>

      {isAdmin && (
        <form onSubmit={onCreate} className="grid grid-cols-1 gap-3 rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface md:grid-cols-12">
          <input required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre de categoría" className="rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slatex-bg md:col-span-4" />
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción" className="rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2 text-sm dark:border-white/10 dark:bg-slatex-bg md:col-span-6" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent-teal px-4 py-2 text-sm font-semibold text-white md:col-span-2">
            <Plus className="h-4 w-4" /> Crear
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FolderKanban className="h-5 w-5 text-accent-teal" />
                  <h3 className="font-bold">{c.nombre}</h3>
                </div>
                <span className="font-mono text-xs text-accent-teal dark:text-accent-teal-soft">{c.total_documentos} docs</span>
              </div>
              <p className="mt-2 text-xs text-[#57606A] dark:text-[#8B949E]">{c.descripcion || 'Sin descripción.'}</p>
            </div>
            {isAdmin && (
              <div className="mt-4 flex justify-end border-t border-paper-border pt-3 dark:border-white/[0.06]">
                <button type="button" onClick={() => void onToggle(c)} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-2.5 py-1 text-xs dark:border-white/10">
                  <Power className="h-3.5 w-3.5" /> {c.activa ? 'Desactivar' : 'Reactivar'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
