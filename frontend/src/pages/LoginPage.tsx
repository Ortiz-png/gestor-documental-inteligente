import { ArrowRight, Database, Lock, Moon, ShieldCheck, Sparkles, Sun } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function LoginPage() {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(ok);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error de autenticación');
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'login') void run(() => login(email.trim(), password), 'Sesión iniciada');
    else void run(() => register(nombre.trim(), email.trim(), password), 'Cuenta creada');
  };

  return (
    <div className="min-h-screen bg-paper-bg text-[#1C2128] dark:bg-slatex-bg dark:text-[#E6EDF3] lg:grid lg:grid-cols-12">
      <section className="hidden flex-col justify-between border-r border-paper-border bg-paper-surface p-12 dark:border-white/[0.08] dark:bg-slatex-surface lg:col-span-7 lg:flex">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-teal text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">DocuMind IA</span>
              <p className="text-xs text-[#57606A] dark:text-[#8B949E]">SENA ADSO · Ficha 3407799 · Proyecto #21</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-paper-bg px-3 py-1 font-mono text-xs text-[#57606A] dark:border-white/10 dark:bg-slatex-bg dark:text-[#8B949E]">
            <Database className="h-3.5 w-3.5 text-accent-teal" /> Python · FastAPI · PostgreSQL 18
          </span>
        </div>

        <div className="my-10 max-w-xl space-y-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-accent-teal dark:text-accent-teal-soft">
            Diseño Ergonómico · Nivel Avanzado
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.14] tracking-tight">
            Gestión documental inteligente pensada para{' '}
            <span className="text-accent-teal dark:text-accent-teal-soft">lectura prolongada sin fatiga</span>.
          </h1>
          <p className="text-[15px] leading-relaxed text-[#57606A] dark:text-[#8B949E]">
            Centraliza PDF, DOCX y TXT con validación de firma binaria, índice Full-Text Search en PostgreSQL 18,
            resúmenes automáticos IA y control de acceso RBAC + anti-BOLA.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-paper-border pt-6 dark:border-white/[0.08]">
          {[
            ['ISO 29148', '40 RF · 40 RNF · 40 HU'],
            ['OWASP API', 'Argon2id + JWT + Anti-BOLA'],
            ['FTS GIN', 'Búsqueda en milisegundos'],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="font-mono text-xs font-semibold">{k}</p>
              <p className="mt-0.5 text-xs text-[#57606A] dark:text-[#8B949E]">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex min-h-screen flex-col justify-between p-6 sm:p-10 lg:col-span-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 rounded-xl border border-paper-border bg-paper-surface px-3 py-1.5 text-xs font-medium dark:border-white/10 dark:bg-slatex-surface"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-accent-indigo" />}
            <span>{theme === 'dark' ? 'Papel Cálido' : 'Nordic Slate'}</span>
          </button>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              {mode === 'login' ? 'Inicia sesión en DocuMind IA' : 'Crea tu cuenta'}
            </h2>
            <p className="mt-1 text-sm text-[#57606A] dark:text-[#8B949E]">
              Ingresa tus credenciales o accede en un clic con las cuentas demo.
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-xl border border-paper-border bg-paper-elevated p-1 dark:border-white/[0.08] dark:bg-slatex-surface">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === m
                    ? 'bg-paper-surface text-[#1C2128] shadow-xs dark:bg-slatex-elevated dark:text-white'
                    : 'text-[#57606A] dark:text-[#8B949E]'
                }`}
              >
                {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === 'register' && (
              <input
                type="text"
                required
                minLength={2}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre completo"
                className="w-full rounded-xl border border-paper-border bg-paper-surface px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-surface"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@documind.co"
              className="w-full rounded-xl border border-paper-border bg-paper-surface px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-surface"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full rounded-xl border border-paper-border bg-paper-surface px-3.5 py-2.5 text-sm focus:border-accent-teal focus:outline-none dark:border-white/10 dark:bg-slatex-surface"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-teal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D655E] disabled:opacity-50"
            >
              <span>{busy ? 'Validando...' : mode === 'login' ? 'Ingresar' : 'Crear cuenta'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-2xl border border-paper-border bg-paper-surface p-4 dark:border-white/[0.08] dark:bg-slatex-surface">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#57606A] dark:text-[#8B949E]">
              <ShieldCheck className="h-4 w-4 text-accent-teal" /> Acceso rápido (1 clic)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="demo-admin-btn"
                disabled={busy}
                onClick={() => void run(() => login('admin@documind.co', 'Admin1234!'), 'Bienvenido Administrador')}
                className="rounded-xl border border-accent-teal/35 bg-accent-teal/10 px-3 py-2 text-left transition hover:bg-accent-teal/15"
              >
                <p className="text-xs font-bold text-accent-teal dark:text-accent-teal-soft">Demo Admin</p>
                <p className="font-mono text-[10px] text-[#57606A] dark:text-[#8B949E]">admin@documind.co</p>
              </button>
              <button
                type="button"
                data-testid="demo-user-btn"
                disabled={busy}
                onClick={() => void run(() => login('usuario@documind.co', 'Usuario1234!'), 'Bienvenido Usuario')}
                className="rounded-xl border border-accent-indigo/35 bg-accent-indigo/10 px-3 py-2 text-left transition hover:bg-accent-indigo/15"
              >
                <p className="text-xs font-bold text-accent-indigo dark:text-indigo-300">Demo Usuario</p>
                <p className="font-mono text-[10px] text-[#57606A] dark:text-[#8B949E]">usuario@documind.co</p>
              </button>
            </div>
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#57606A] dark:text-[#8B949E]">
          <Lock className="h-3 w-3" /> JWT HS256 + Argon2id · FastAPI + PostgreSQL 18
        </p>
      </section>
    </div>
  );
}
