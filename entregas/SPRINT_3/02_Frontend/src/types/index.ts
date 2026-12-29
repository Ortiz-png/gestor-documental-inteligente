export type RolUsuario = 'admin' | 'usuario';
export type EstadoDocumento = 'Borrador' | 'Revisión' | 'Aprobado' | 'Archivado';
export type AppView = 'dashboard' | 'documentos' | 'busqueda' | 'categorias' | 'usuarios';

export interface UsuarioOut {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  activo: boolean;
  creado_en: string;
  total_documentos?: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  usuario: UsuarioOut;
}

export interface CategoriaOut {
  id: number;
  nombre: string;
  descripcion: string;
  activa: boolean;
  creado_en: string;
  total_documentos: number;
}

export interface HallazgoIA {
  tipo: string;
  texto: string;
}

export interface AnalisisIAOut {
  id: number;
  resumen: string;
  palabras_clave: string[];
  categoria_sugerida: string;
  puntaje_calidad: number;
  hallazgos: HallazgoIA[];
  estado_ia: string;
  generado_en: string;
}

export interface DocumentoOut {
  id: number;
  titulo: string;
  nombre_archivo: string;
  tipo_mime: string;
  tamano_bytes: number;
  estado: EstadoDocumento;
  usuario_id: number;
  usuario_nombre: string;
  categoria_id: number;
  categoria_nombre: string;
  creado_en: string;
  actualizado_en: string;
  analisis_ia: AnalisisIAOut | null;
}

export interface DocumentoDetalleOut extends DocumentoOut {
  texto_extraido: string;
}

export interface DocumentoListResponse {
  total: number;
  page: number;
  limit: number;
  items: DocumentoOut[];
}

export interface BusquedaItemOut {
  documento: DocumentoOut;
  relevancia: number;
  snippet: string;
}

export interface BusquedaResponse {
  termino: string;
  total: number;
  items: BusquedaItemOut[];
}

export interface HistorialOut {
  id: number;
  termino_busqueda: string;
  resultados_encontrados: number;
  fecha_consulta: string;
}

export interface DashboardMetricasOut {
  total_documentos: number;
  procesados_ia: number;
  porcentaje_procesados: number;
  categorias_activas: number;
  categorias_totales: number;
  calidad_promedio: number;
  distribucion_categorias: Array<{ categoria: string; cantidad: number; porcentaje: number }>;
  tendencia_semanal: Array<{ periodo: string; cargados: number; resumidos: number }>;
}
