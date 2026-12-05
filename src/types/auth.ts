export type Rol = "admin" | "supervisor";

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
  es_admin: boolean;
  activo: boolean;
  debe_cambiar_contrasena: boolean;
  creado_en: string;
}

export interface TokenRespuesta {
  access_token: string;
  token_type: string;
  expira_en: number;
  usuario: Usuario;
}
