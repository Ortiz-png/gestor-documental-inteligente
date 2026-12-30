import { Menu } from 'lucide-react';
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
  const { theme } = useTheme();
  const [view, setView] = useState<AppView>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedEstado, setSelectedEstado] = useState<string>('');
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
        onSelectView={(nextView) => {
          if (nextView === 'documentos') {
            setSelectedCategoryId(null);
            setSelectedEstado('');
          }
          setView(nextView);
        }}
        docCount={documents.length}
        onOpenUpload={() => setUploadOpen(true)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Barra superior solo en móvil para abrir el menú */}
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-slatex-surface/90 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Menú" className="rounded-lg p-1.5">
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo compact />
          </div>
        </div>
      </header>

      <main className="lg:pl-64 xl:pl-72">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {view === 'dashboard' && (
            <DashboardPage
              metrics={metrics}
              documents={documents}
              categories={categories}
              onOpenDoc={setSelectedDocId}
              onOpenUpload={() => setUploadOpen(true)}
              onGoDocs={() => {
                setSelectedCategoryId(null);
                setSelectedEstado('');
                setView('documentos');
              }}
              onOpenCategory={(catId) => {
                setSelectedEstado('');
                setSelectedCategoryId(catId);
                setView('documentos');
              }}
              onOpenStatus={(estado) => {
                setSelectedCategoryId(null);
                setSelectedEstado(estado);
                setView('documentos');
              }}
            />
          )}
          {view === 'documentos' && (
            <DocumentsPage
              documents={documents}
              categories={categories}
              initialCategoryId={selectedCategoryId}
              initialEstado={selectedEstado}
              onOpenDoc={setSelectedDocId}
              onOpenUpload={() => setUploadOpen(true)}
              onChanged={() => void refresh()}
            />
          )}
          {view === 'busqueda' && <SearchPage categories={categories} onOpenDoc={setSelectedDocId} />}
          {view === 'categorias' && (
            <CategoriesPage
              categories={categories}
              onChanged={() => void refresh()}
              onOpenCategory={(catId) => {
                setSelectedCategoryId(catId);
                setView('documentos');
              }}
            />
          )}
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
