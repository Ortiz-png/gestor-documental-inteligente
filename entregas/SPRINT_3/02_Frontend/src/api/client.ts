import type {
  BusquedaResponse,
  CategoriaOut,
  DashboardMetricasOut,
  DocumentoDetalleOut,
  DocumentoListResponse,
  EstadoDocumento,
  HistorialOut,
  RolUsuario,
  TokenResponse,
  UsuarioOut,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';
const TOKEN_KEY = 'documind_token';
let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn;
};

export const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = (token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
};

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return String(data.detail[0].msg);
  } catch {
    // ignore
  }
  return `Error ${res.status} al comunicarse con la API.`;
}

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (auth) {
    const token = getStoredToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 401 && auth) {
    setStoredToken(null);
    onUnauthorized?.();
    throw new Error(await parseError(res));
  }
  if (!res.ok) throw new Error(await parseError(res));
  return (await res.json()) as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false),
  register: (nombre: string, email: string, password: string) =>
    request<UsuarioOut>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify({ nombre, email, password }) }, false),
  me: () => request<UsuarioOut>('/api/v1/auth/me'),
  getDashboard: () => request<DashboardMetricasOut>('/api/v1/dashboard/metricas'),
  listDocuments: (limit = 100) => request<DocumentoListResponse>(`/api/v1/documentos?page=1&limit=${limit}`),
  getDocument: (id: number) => request<DocumentoDetalleOut>(`/api/v1/documentos/${id}`),
  uploadDocument: (titulo: string, categoriaId: number, archivo: File) => {
    const fd = new FormData();
    fd.append('titulo', titulo);
    fd.append('categoria_id', String(categoriaId));
    fd.append('archivo', archivo);
    return request<DocumentoDetalleOut>('/api/v1/documentos', { method: 'POST', body: fd });
  },
  updateDocument: (id: number, payload: { estado?: EstadoDocumento; titulo?: string; categoria_id?: number }) =>
    request<DocumentoDetalleOut>(`/api/v1/documentos/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteDocument: (id: number) => request<{ detail: string }>(`/api/v1/documentos/${id}`, { method: 'DELETE' }),
  reprocessDocument: (id: number) => request<DocumentoDetalleOut>(`/api/v1/documentos/${id}/reprocesar`, { method: 'POST' }),
  exportDocumentJson: (id: number) => request<Record<string, unknown>>(`/api/v1/documentos/${id}/exportar`),
  downloadDocumentBlob: async (id: number): Promise<Blob> => {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}/api/v1/documentos/${id}/descargar`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(await parseError(res));
    return await res.blob();
  },
  searchDocuments: (q: string, categoriaId?: number, estado?: string) => {
    const sp = new URLSearchParams({ q });
    if (categoriaId) sp.set('categoria_id', String(categoriaId));
    if (estado) sp.set('estado', estado);
    return request<BusquedaResponse>(`/api/v1/busquedas?${sp.toString()}`);
  },
  getSearchHistory: () => request<HistorialOut[]>('/api/v1/busquedas/historial'),
  listCategories: (incluirInactivas = false) =>
    request<CategoriaOut[]>(`/api/v1/categorias?incluir_inactivas=${incluirInactivas}`),
  createCategory: (nombre: string, descripcion: string) =>
    request<CategoriaOut>('/api/v1/categorias', { method: 'POST', body: JSON.stringify({ nombre, descripcion }) }),
  updateCategory: (id: number, payload: { activa?: boolean; nombre?: string; descripcion?: string }) =>
    request<CategoriaOut>(`/api/v1/categorias/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deactivateCategory: (id: number) => request<CategoriaOut>(`/api/v1/categorias/${id}`, { method: 'DELETE' }),
  listUsers: () => request<UsuarioOut[]>('/api/v1/usuarios'),
  updateUserRole: (id: number, rol: RolUsuario) =>
    request<UsuarioOut>(`/api/v1/usuarios/${id}/rol`, { method: 'PATCH', body: JSON.stringify({ rol }) }),
  updateUserStatus: (id: number, activo: boolean) =>
    request<UsuarioOut>(`/api/v1/usuarios/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ activo }) }),
};
