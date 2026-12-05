export type TipoEvento =
  | "login_exitoso"
  | "login_fallido"
  | "contrasena_cambiada"
  | "correo_cambiado"
  | "nombre_cambiado"
  | "supervisor_creado"
  | "supervisor_eliminado"
  | "admin_otorgado"
  | "admin_retirado"
  | "importacion_sellos"
  | "importacion_medidores"
  | "importacion_horas_extras"
  | "importacion_fallida"
  | "rpe_actualizado"
  | "reporte_generado"
  | "acceso_denegado"
  | "error";

export type NivelEvento = "info" | "advertencia" | "error";

export interface Evento {
  id: number;
  fecha: string;
  tipo: TipoEvento;
  nivel: NivelEvento;
  descripcion: string;
  detalle: Record<string, unknown> | null;
  usuario_id: number | null;
  usuario_nombre: string | null;
  ip: string | null;
}

export interface PaginaEventos {
  total: number;
  pagina: number;
  por_pagina: number;
  eventos: Evento[];
}

export interface FiltrosEventos {
  tipo: TipoEvento | null;
  nivel: NivelEvento | null;
  desde: string | null;
  hasta: string | null;
  pagina: number;
  por_pagina: number;
}
