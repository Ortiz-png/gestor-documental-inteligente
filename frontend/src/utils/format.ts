import type { EstadoDocumento } from '../types';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function fileKind(mime: string, name: string): 'PDF' | 'DOCX' | 'TXT' {
  if (mime === 'application/pdf' || name.toLowerCase().endsWith('.pdf')) return 'PDF';
  if (mime.includes('wordprocessingml') || name.toLowerCase().endsWith('.docx')) return 'DOCX';
  return 'TXT';
}

export function fileBadgeClass(kind: 'PDF' | 'DOCX' | 'TXT'): string {
  if (kind === 'PDF') return 'bg-rose-500/12 text-rose-600 dark:text-rose-300 border-rose-500/25';
  if (kind === 'DOCX') return 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25';
  return 'bg-teal-600/12 text-teal-700 dark:text-teal-300 border-teal-500/25';
}

export function estadoBadgeClass(estado: EstadoDocumento | string): string {
  switch (estado) {
    case 'Aprobado':
      return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
    case 'Revisión':
      return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
    case 'Archivado':
      return 'bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25';
    default:
      return 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25';
  }
}

export function initialsFromName(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');
}
