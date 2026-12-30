import { ArrowRight, FolderKanban, Plus, Power } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { CategoriaOut } from '../types';

interface Props {
  categories: CategoriaOut[];
  onChanged: () => void;
  onOpenCategory: (categoryId: number) => void;
}

export function CategoriesPage({ categories, onChanged, onOpenCategory }: Props) {
  const { user } = useAuth();
  const isAdmin = user?.rol === 'admin';
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const totalDocs = categories.reduce((acc, c) => acc + c.total_documentos, 0);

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
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Categorías Documentales</h1>
          <p className="mt-1 text-[15px] text-[#57606A] dark:text-[#8B949E]">
            Haz clic en cualquier categoría para ver y filtrar sus documentos guardados.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-paper-border bg-paper-surface px-3.5 py-2 text-xs font-semibold text-[#57606A] dark:border-white/10 dark:bg-slatex-surface dark:text-[#8B949E] sm:self-auto">
          <span>{categories.length} categorías</span>
          <span className="opacity-40">·</span>
          <span className="font-mono text-accent-teal dark:text-accent-teal-soft">{totalDocs} documentos</span>
        </div>
      </header>

      {isAdmin && (
        <form
          onSubmit={onCreate}
          className="grid grid-cols-1 gap-3.5 rounded-2xl border border-paper-border bg-paper-surface p-6 dark:border-white/[0.08] dark:bg-slatex-surface md:grid-cols-12"
        >
          <input
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre de categoría"
            className="rounded-xl border border-paper-border bg-paper-bg px-4 py-2.5 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-4"
          />
          <input
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Descripción del alcance documental"
            className="rounded-xl border border-paper-border bg-paper-bg px-4 py-2.5 text-[15px] focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-bg md:col-span-6"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-teal px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E] md:col-span-2"
          >
            <Plus className="h-4 w-4" /> Crear
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {categories.map((c) => (
          <div
            key={c.id}
            role="button"
            tabIndex={0}
            onClick={() => onOpenCategory(c.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenCategory(c.id);
              }
            }}
            className="group flex min-h-[180px] cursor-pointer flex-col justify-between rounded-2xl border border-paper-border bg-paper-surface p-6 transition hover:-translate-y-0.5 hover:border-accent-teal/60 hover:shadow-md dark:border-white/[0.08] dark:bg-slatex-surface dark:hover:border-accent-teal-soft/50"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-teal/12 text-accent-teal transition group-hover:bg-accent-teal group-hover:text-white dark:text-accent-teal-soft">
                    <FolderKanban className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold tracking-tight group-hover:text-accent-teal dark:group-hover:text-accent-teal-soft">
                      {c.nombre}
                    </h3>
                    {isAdmin && (
                      <span className={`text-xs font-semibold ${c.activa ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                        {c.activa ? '● Activa' : '○ Inactiva'}
                      </span>
                    )}
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-accent-teal/12 px-3 py-1 font-mono text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
                  {c.total_documentos} {c.total_documentos === 1 ? 'doc' : 'docs'}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#57606A] dark:text-[#8B949E]">
                {c.descripcion || 'Sin descripción registrada.'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-paper-border pt-4 dark:border-white/[0.06]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-teal transition group-hover:translate-x-0.5 dark:text-accent-teal-soft">
                <span>Ver documentos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>

              {isAdmin && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void onToggle(c);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-3 py-1.5 text-xs font-semibold transition hover:border-accent-teal/50 dark:border-white/10"
                >
                  <Power className="h-3.5 w-3.5" /> {c.activa ? 'Desactivar' : 'Reactivar'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
