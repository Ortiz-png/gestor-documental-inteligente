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
    <div className="space-y-7">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">
          Taxonomía Corporativa
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight">Categorías Documentales</h1>
        <p className="mt-1 text-[15px] text-[#57606A] dark:text-[#8B949E]">
          Organiza el archivo y alimenta la sugerencia automática de clasificación del motor de IA.
        </p>
      </header>

      {isAdmin && (
        <form onSubmit={onCreate} className="grid grid-cols-1 gap-3.5 rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface md:grid-cols-12">
          <input required value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre de categoría" className="rounded-xl border border-paper-border bg-paper-bg px-4 py-2.5 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-4" />
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Descripción del alcance documental" className="rounded-xl border border-paper-border bg-paper-bg px-4 py-2.5 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-6" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E] md:col-span-2">
            <Plus className="h-4 w-4" /> Crear
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-teal/12 text-accent-teal dark:text-accent-teal-soft">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold">{c.nombre}</h3>
                </div>
                <span className="rounded-full bg-accent-teal/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
                  {c.total_documentos} docs
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#57606A] dark:text-[#8B949E]">
                {c.descripcion || 'Sin descripción registrada.'}
              </p>
            </div>
            {isAdmin && (
              <div className="mt-5 flex items-center justify-between border-t border-paper-border pt-3.5 dark:border-white/[0.06]">
                <span className={`text-xs font-semibold ${c.activa ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                  {c.activa ? '● Activa' : '○ Inactiva'}
                </span>
                <button type="button" onClick={() => void onToggle(c)} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-3 py-1.5 text-xs font-semibold hover:border-accent-teal/50 dark:border-white/10">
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
