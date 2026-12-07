import { Command } from 'cmdk';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FileText, FolderKanban, LayoutDashboard, Moon, Search, Sun, Upload, Users } from 'lucide-react';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { AppView, DocumentoOut } from '../types';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  documents: DocumentoOut[];
  onNavigate: (v: AppView) => void;
  onSelectDoc: (id: number) => void;
  onOpenUpload: () => void;
}

export function CommandPalette({ open, onOpenChange, documents, onNavigate, onSelectDoc, onOpenUpload }: Props) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cmdk"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.14 }}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
        >
          <div onClick={() => onOpenChange(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs" />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.15, ease: 'easeOut' }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-paper-border bg-paper-surface shadow-2xl dark:border-white/12 dark:bg-slatex-surface"
          >
            <Command className="w-full">
              <div className="flex items-center gap-3 border-b border-paper-border px-4 py-3 dark:border-white/[0.08]">
                <Search className="h-4 w-4 text-accent-teal" />
                <Command.Input
                  autoFocus
                  placeholder="Buscar documentos, ir a una sección o cambiar tema..."
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
                <kbd className="rounded border border-paper-border px-1.5 py-0.5 font-mono text-[10px] text-[#57606A] dark:border-white/10 dark:text-[#8B949E]">
                  ESC
                </kbd>
              </div>
              <Command.List className="max-h-[340px] overflow-y-auto p-2">
                <Command.Empty className="py-8 text-center text-sm text-[#57606A] dark:text-[#8B949E]">
                  Sin resultados.
                </Command.Empty>
                <Command.Group heading="Acciones">
                  <Command.Item onSelect={() => run(onOpenUpload)}>
                    <Upload className="h-4 w-4 text-accent-teal" />
                    <span>Subir nuevo documento (PDF / DOCX / TXT)</span>
                  </Command.Item>
                  <Command.Item onSelect={() => run(toggleTheme)}>
                    {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-accent-indigo" />}
                    <span>Cambiar a {theme === 'dark' ? 'Papel Cálido (Claro)' : 'Nordic Slate (Oscuro)'}</span>
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Vistas">
                  <Command.Item onSelect={() => run(() => onNavigate('dashboard'))}><LayoutDashboard className="h-4 w-4" /><span>Dashboard</span></Command.Item>
                  <Command.Item onSelect={() => run(() => onNavigate('documentos'))}><FileText className="h-4 w-4" /><span>Documentos</span></Command.Item>
                  <Command.Item onSelect={() => run(() => onNavigate('busqueda'))}><Search className="h-4 w-4" /><span>Búsqueda FTS</span></Command.Item>
                  <Command.Item onSelect={() => run(() => onNavigate('categorias'))}><FolderKanban className="h-4 w-4" /><span>Categorías</span></Command.Item>
                  {user?.rol === 'admin' && (
                    <Command.Item onSelect={() => run(() => onNavigate('usuarios'))}><Users className="h-4 w-4" /><span>Usuarios RBAC</span></Command.Item>
                  )}
                </Command.Group>
                {documents.length > 0 && (
                  <Command.Group heading="Documentos">
                    {documents.slice(0, 6).map((d) => (
                      <Command.Item key={d.id} value={`${d.titulo} ${d.categoria_nombre}`} onSelect={() => run(() => onSelectDoc(d.id))}>
                        <FileText className="h-4 w-4 text-accent-teal" />
                        <span className="truncate">{d.titulo}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
