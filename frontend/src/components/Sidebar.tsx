import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Command,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Sparkles,
  Sun,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { AppView } from '../types';
import { initialsFromName } from '../utils/format';

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  docCount: number;
  onOpenPalette: () => void;
  onOpenUpload: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppView;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  adminOnly?: boolean;
}

export function Sidebar({
  activeView,
  onSelectView,
  docCount,
  onOpenPalette,
  onOpenUpload,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  const allItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'documentos', label: 'Documentos', icon: FileText, badge: docCount },
    { id: 'busqueda', label: 'Búsqueda FTS', icon: Search },
    { id: 'categorias', label: 'Categorías', icon: FolderKanban },
    { id: 'usuarios', label: 'Usuarios', icon: Users, adminOnly: true },
  ];
  const items = allItems.filter((item) => !item.adminOnly || user?.rol === 'admin');

  const handleNav = (v: AppView) => {
    onSelectView(v);
    onCloseMobile();
  };

  const body = (
    <div className="flex h-full flex-col border-r border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-teal text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold tracking-tight">DocuMind</span>
              <span className="rounded bg-accent-teal/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-teal dark:text-accent-teal-soft">
                IA
              </span>
            </div>
            <p className="text-[11px] text-[#57606A] dark:text-[#8B949E]">FastAPI · PostgreSQL 18</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="rounded-lg p-1.5 text-[#57606A] hover:bg-paper-elevated dark:text-[#8B949E] dark:hover:bg-white/[0.06] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenPalette();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-paper-border bg-paper-bg px-3 py-2 text-xs text-[#57606A] transition hover:border-accent-teal/50 dark:border-white/[0.08] dark:bg-slatex-bg dark:text-[#8B949E]"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Buscar o navegar...</span>
          </span>
          <kbd className="inline-flex items-center gap-0.5 rounded border border-paper-border bg-paper-surface px-1.5 py-0.5 font-mono text-[10px] dark:border-white/10 dark:bg-slatex-elevated">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>
      </div>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenUpload();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-teal px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E]"
        >
          <Upload className="h-4 w-4" />
          <span>Subir documento</span>
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-${item.id}`}
              onClick={() => handleNav(item.id)}
              className={`relative flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors ${
                active
                  ? 'text-accent-teal dark:text-accent-teal-soft'
                  : 'text-[#57606A] hover:bg-paper-elevated hover:text-[#1C2128] dark:text-[#8B949E] dark:hover:bg-white/[0.04] dark:hover:text-[#E6EDF3]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border border-accent-teal/25 bg-accent-teal/10 dark:border-accent-teal-soft/25 dark:bg-accent-teal/15"
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && (
                <span className="relative z-10 rounded-full bg-paper-elevated px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#57606A] dark:bg-white/[0.08] dark:text-[#C9D1D9]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto space-y-2.5 border-t border-paper-border p-3 dark:border-white/[0.08]">
        <button
          type="button"
          data-testid="theme-toggle"
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-xl border border-paper-border bg-paper-bg px-3 py-2 text-xs font-medium transition hover:border-accent-teal/40 dark:border-white/[0.08] dark:bg-slatex-bg"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-accent-indigo" />
            )}
            <span>{theme === 'dark' ? 'Papel Cálido (Claro)' : 'Nordic Slate (Oscuro)'}</span>
          </span>
          <span className="font-mono text-[10px] uppercase text-[#57606A] dark:text-[#8B949E]">
            {theme}
          </span>
        </button>

        {user && (
          <div className="flex items-center justify-between rounded-xl bg-paper-elevated/80 px-2.5 py-2 dark:bg-slatex-elevated/70">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-teal/15 font-mono text-xs font-semibold text-accent-teal dark:text-accent-teal-soft">
                {initialsFromName(user.nombre)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{user.nombre}</p>
                <p className="truncate font-mono text-[10px] uppercase text-accent-teal dark:text-accent-teal-soft">
                  {user.rol === 'admin' ? 'Administrador' : 'Usuario'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="rounded-lg p-1.5 text-[#57606A] hover:bg-rose-500/10 hover:text-rose-600 dark:text-[#8B949E] dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 xl:w-72">{body}</aside>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div onClick={onCloseMobile} className="fixed inset-0 bg-black/60" />
            <motion.aside
              initial={{ x: -264 }}
              animate={{ x: 0 }}
              exit={{ x: -264 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
              className="relative z-10 h-full w-64"
            >
              {body}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
