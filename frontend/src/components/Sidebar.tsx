import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Command,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Search,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center ${compact ? 'gap-2.5' : 'flex-col gap-2 text-center'}`}>
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-teal to-[#0A5C56] text-white shadow-md shadow-accent-teal/25">
        <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M7 5.5A2.5 2.5 0 0 1 9.5 3h6.4L21 8.1v14.4a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 7 22.5v-17Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <path d="M15.8 3.2V8a1 1 0 0 0 1 1h4" stroke="#0F766E" strokeWidth="1.6" />
          <path
            d="M14 12.2l1.1 2.7 2.7 1.1-2.7 1.1L14 19.8l-1.1-2.7-2.7-1.1 2.7-1.1 1.1-2.7Z"
            fill="#0F766E"
          />
        </svg>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-lg font-extrabold tracking-tight text-[#1C2128] dark:text-[#E6EDF3]">
          DocuMind
        </span>
        <span className="rounded-md bg-accent-teal/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-accent-teal dark:text-accent-teal-soft">
          IA
        </span>
      </div>
    </div>
  );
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
  const reduceMotion = useReducedMotion();

  const mainItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'documentos', label: 'Documentos', icon: FileText, badge: docCount },
    { id: 'busqueda', label: 'Búsqueda IA', icon: Search },
  ];

  const allManageItems: NavItem[] = [
    { id: 'categorias', label: 'Categorías', icon: FolderKanban },
    { id: 'usuarios', label: 'Usuarios', icon: Users, adminOnly: true },
  ];
  const manageItems = allManageItems.filter((item) => !item.adminOnly || user?.rol === 'admin');

  const handleNav = (v: AppView) => {
    onSelectView(v);
    onCloseMobile();
  };

  const renderGroup = (title: string, list: NavItem[]) => (
    <div className="space-y-1">
      <p className="px-3.5 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#57606A]/80 dark:text-[#8B949E]/75">
        {title}
      </p>
      {list.map((item) => {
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
            <span className="relative z-10 flex items-center gap-3">
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </span>
            {typeof item.badge === 'number' && (
              <span className="relative z-10 rounded-full bg-paper-elevated px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#57606A] dark:bg-white/[0.08] dark:text-[#C9D1D9]">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const body = (
    <div className="flex h-full flex-col border-r border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
      {/* Cabecera centrada de marca */}
      <div className="relative flex flex-col items-center justify-center border-b border-paper-border px-5 py-6 dark:border-white/[0.08]">
        <BrandLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-[#57606A] hover:bg-paper-elevated dark:text-[#8B949E] dark:hover:bg-white/[0.06] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Acciones principales */}
      <div className="space-y-2.5 px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenUpload();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-teal px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0D655E]"
        >
          <Upload className="h-4 w-4" />
          <span>Subir documento</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenPalette();
          }}
          className="flex w-full items-center justify-between rounded-xl border border-paper-border bg-paper-bg px-3.5 py-2.5 text-xs font-medium text-[#57606A] transition hover:border-accent-teal/50 dark:border-white/[0.08] dark:bg-slatex-bg dark:text-[#8B949E]"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Búsqueda rápida...</span>
          </span>
          <kbd className="inline-flex items-center gap-0.5 rounded border border-paper-border bg-paper-surface px-1.5 py-0.5 font-mono text-[10px] dark:border-white/10 dark:bg-slatex-elevated">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </button>
      </div>

      {/* Navegación organizada por bloques */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2" aria-label="Navegación principal">
        {renderGroup('Principal', mainItems)}
        {renderGroup('Administración', manageItems)}
      </nav>

      {/* Pie de perfil limpio */}
      {user && (
        <div className="mt-auto border-t border-paper-border p-4 dark:border-white/[0.08]">
          <div className="flex items-center justify-between rounded-xl bg-paper-elevated/80 px-3 py-2.5 dark:bg-slatex-elevated/70">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-teal/15 font-mono text-xs font-bold text-accent-teal dark:text-accent-teal-soft">
                {initialsFromName(user.nombre)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.nombre}</p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-accent-teal dark:text-accent-teal-soft">
                  {user.rol === 'admin' ? 'Administrador' : 'Usuario'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="rounded-lg p-2 text-[#57606A] transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-[#8B949E] dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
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
