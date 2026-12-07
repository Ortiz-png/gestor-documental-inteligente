import { ShieldCheck, UserCheck, Users, UserX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { RolUsuario, UsuarioOut } from '../types';
import { formatDate, initialsFromName } from '../utils/format';

export function UsersPage() {
  const [users, setUsers] = useState<UsuarioOut[]>([]);
  const load = useCallback(async () => {
    try {
      setUsers(await api.listUsers());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudieron cargar los usuarios.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onRole = async (u: UsuarioOut, rol: RolUsuario) => {
    try {
      await api.updateUserRole(u.id, rol);
      toast.success('Rol actualizado');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error');
    }
  };

  const onStatus = async (u: UsuarioOut) => {
    try {
      await api.updateUserStatus(u.id, !u.activo);
      toast.success('Estado actualizado');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error');
    }
  };

  const adminsCount = users.filter((u) => u.rol === 'admin' && u.activo).length;
  const activeCount = users.filter((u) => u.activo).length;

  return (
    <div className="space-y-7">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">
          Seguridad RBAC · Protección de último administrador
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight">Usuarios y Roles</h1>
        <p className="mt-1 text-[15px] text-[#57606A] dark:text-[#8B949E]">
          Controla permisos de acceso y vigencia de cuentas en el sistema.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total cuentas', val: users.length, icon: Users },
          { label: 'Cuentas activas', val: activeCount, icon: UserCheck },
          { label: 'Administradores activos', val: adminsCount, icon: ShieldCheck },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex items-center justify-between rounded-2xl border border-paper-border bg-paper-surface p-5 dark:border-white/[0.08] dark:bg-slatex-surface">
              <div>
                <p className="text-sm font-medium text-[#57606A] dark:text-[#8B949E]">{s.label}</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums">{s.val}</p>
              </div>
              <Icon className="h-6 w-6 text-accent-teal dark:text-accent-teal-soft" />
            </div>
          );
        })}
      </section>

      {/* Tarjetas móviles */}
      <div className="space-y-3 md:hidden">
        {users.map((u) => (
          <div key={u.id} className="space-y-3 rounded-2xl border border-paper-border bg-paper-surface p-4 dark:border-white/[0.08] dark:bg-slatex-surface">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-teal/15 font-mono text-sm font-bold text-accent-teal dark:text-accent-teal-soft">
                {initialsFromName(u.nombre)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[15px]">{u.nombre}</p>
                <p className="truncate font-mono text-xs text-[#57606A] dark:text-[#8B949E]">{u.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <select value={u.rol} onChange={(e) => void onRole(u, e.target.value as RolUsuario)} className="rounded-lg border border-paper-border bg-paper-bg px-3 py-1.5 text-xs font-semibold dark:border-white/10 dark:bg-slatex-bg">
                <option value="admin">Administrador</option>
                <option value="usuario">Usuario</option>
              </select>
              <button type="button" onClick={() => void onStatus(u)} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-3 py-1.5 text-xs font-semibold dark:border-white/10">
                {u.activo ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                {u.activo ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Tabla amplia en tablet/desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-paper-border text-xs font-semibold uppercase tracking-wider text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
                <th className="px-6 py-4">Usuario</th>
                <th className="px-4 py-4">Rol RBAC</th>
                <th className="px-4 py-4">Estado</th>
                <th className="px-4 py-4 text-right">Registro</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-teal/15 font-mono text-sm font-bold text-accent-teal dark:text-accent-teal-soft">
                        {initialsFromName(u.nombre)}
                      </div>
                      <div>
                        <p className="font-semibold">{u.nombre}</p>
                        <p className="font-mono text-xs text-[#57606A] dark:text-[#8B949E]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <select value={u.rol} onChange={(e) => void onRole(u, e.target.value as RolUsuario)} className="rounded-lg border border-paper-border bg-paper-bg px-3 py-1.5 text-sm font-semibold dark:border-white/10 dark:bg-slatex-bg">
                      <option value="admin">Administrador</option>
                      <option value="usuario">Usuario</option>
                    </select>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${u.activo ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'}`}>
                      <ShieldCheck className="h-3.5 w-3.5" /> {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right font-mono text-xs tabular-nums text-[#57606A] dark:text-[#8B949E]">{formatDate(u.creado_en)}</td>
                  <td className="px-6 py-4 text-right">
                    <button type="button" onClick={() => void onStatus(u)} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-3 py-1.5 text-xs font-semibold hover:border-accent-teal/50 dark:border-white/10">
                      {u.activo ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
