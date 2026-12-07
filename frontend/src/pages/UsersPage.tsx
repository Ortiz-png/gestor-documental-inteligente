import { ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '../api/client';
import type { RolUsuario, UsuarioOut } from '../types';
import { formatDate, initialsFromName } from '../utils/format';

export function UsersPage() {
  const [users, setUsers] = useState<UsuarioOut[]>([]);
  const load = useCallback(async () => {
    setUsers(await api.listUsers());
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

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-teal dark:text-accent-teal-soft">Seguridad RBAC</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Usuarios y Roles</h1>
      </header>

      <div className="overflow-hidden rounded-2xl border border-paper-border bg-paper-surface dark:border-white/[0.08] dark:bg-slatex-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-paper-border text-[11px] uppercase tracking-wider text-[#57606A] dark:border-white/[0.06] dark:text-[#8B949E]">
                <th className="px-5 py-3">Usuario</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Registro</th>
                <th className="px-5 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-border/70 dark:divide-white/[0.05]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-teal/15 font-mono text-xs font-bold text-accent-teal dark:text-accent-teal-soft">
                        {initialsFromName(u.nombre)}
                      </div>
                      <div>
                        <p className="font-semibold">{u.nombre}</p>
                        <p className="font-mono text-xs text-[#57606A] dark:text-[#8B949E]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <select value={u.rol} onChange={(e) => void onRole(u, e.target.value as RolUsuario)} className="rounded-lg border border-paper-border bg-paper-bg px-2.5 py-1 text-xs font-semibold dark:border-white/10 dark:bg-slatex-bg">
                      <option value="admin">Administrador</option>
                      <option value="usuario">Usuario</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${u.activo ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/12 text-rose-600 dark:text-rose-300'}`}>
                      <ShieldCheck className="h-3 w-3" /> {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-[#57606A] dark:text-[#8B949E]">{formatDate(u.creado_en)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button type="button" onClick={() => void onStatus(u)} className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border px-2.5 py-1 text-xs dark:border-white/10">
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
