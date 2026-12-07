import { Menu, Moon, Search, Sun } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { api } from './api/client';
import { CommandPalette } from './components/CommandPalette';
import { DocumentDrawer } from './components/DocumentDrawer';
import { BrandLogo, Sidebar } from './components/Sidebar';
import { UploadModal } from './components/UploadModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CategoriesPage } from './pages/CategoriesPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { LoginPage } from './pages/LoginPage';
import { SearchPage } from './pages/SearchPage';
import { UsersPage } from './pages/UsersPage';
import type { AppView, CategoriaOut, DashboardMetricasOut, DocumentoOut } from './types';

function Shell() {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<AppView>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<DashboardMetricasOut | null>(null);
  const [documents, setDocuments] = useState<DocumentoOut[]>([]);
  const [categories, setCategories] = useState<CategoriaOut[]>([]);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const [m, docs, cats] = await Promise.all([
        api.getDashboard(),
        api.listDocuments(100),
        api.listCategories(user.rol === 'admin'),
      ]);
      setMetrics(m);
      setDocuments(docs.items);
      setCategories(cats);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al sincronizar');
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setView('dashboard');
      void refresh();
    }
  }, [user, refresh]);

  if (loading) return null;
  if (!user) {
    return (
      <>
        <LoginPage />
        <Toaster theme={theme} richColors position="bottom-right" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-paper-bg text-[#1C2128] dark:bg-slatex-bg dark:text-[#E6EDF3]">
      <Sidebar
        activeView={view}
        onSelectView={setView}
        docCount={documents.length}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenUpload={() => setUploadOpen(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Barra superior responsiva con selector cómodo de tema */}
      <header className="sticky top-0 z-20 border-b border-paper-border bg-paper-surface/90 backdrop-blur-md dark:border-white/[0.08] dark:bg-slatex-surface/90 lg:pl-64 xl:pl-72">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 lg:hidden">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Menú" className="rounded-lg p-1.5">
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo compact />
          </div>

          <div className="hidden lg:block" />

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Buscar"
              className="rounded-xl border border-paper-border bg-paper-bg p-2 text-[#57606A] dark:border-white/10 dark:bg-slatex-bg dark:text-[#8B949E] lg:hidden"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-testid="theme-toggle"
              onClick={toggleTheme}
              aria-label="Alternar modo claro u oscuro"
              className="inline-flex items-center gap-1 rounded-xl border border-paper-border bg-paper-bg p-1 text-xs font-semibold transition hover:border-accent-teal/50 dark:border-white/10 dark:bg-slatex-bg"
            >
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                  theme === 'dark'
                    ? 'bg-slatex-elevated text-white shadow-xs'
                    : 'text-[#57606A]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Oscuro</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition ${
                  theme === 'light'
                    ? 'bg-paper-surface text-[#1C2128] shadow-xs'
                    : 'text-[#8B949E]'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span className="hidden sm:inline">Claro</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="lg:pl-64 xl:pl-72">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {view === 'dashboard' && (
            <DashboardPage
              metrics={metrics}
              documents={documents}
              onOpenDoc={setSelectedDocId}
              onOpenUpload={() => setUploadOpen(true)}
              onOpenPalette={() => setPaletteOpen(true)}
              onGoDocs={() => setView('documentos')}
            />
          )}
          {view === 'documentos' && (
            <DocumentsPage
              documents={documents}
              categories={categories}
              onOpenDoc={setSelectedDocId}
              onOpenUpload={() => setUploadOpen(true)}
              onChanged={() => void refresh()}
            />
          )}
          {view === 'busqueda' && <SearchPage categories={categories} onOpenDoc={setSelectedDocId} />}
          {view === 'categorias' && <CategoriesPage categories={categories} onChanged={() => void refresh()} />}
          {view === 'usuarios' && user.rol === 'admin' && <UsersPage />}
        </div>
      </main>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        documents={documents}
        onNavigate={setView}
        onSelectDoc={setSelectedDocId}
        onOpenUpload={() => setUploadOpen(true)}
      />
      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        categories={categories}
        onUploaded={(d) => {
          setUploadOpen(false);
          void refresh();
          setSelectedDocId(d.id);
        }}
      />
      <DocumentDrawer docId={selectedDocId} onClose={() => setSelectedDocId(null)} onChanged={() => void refresh()} />
      <Toaster theme={theme} richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </ThemeProvider>
  );
}
