import { createContext } from "react";
import type { Usuario } from "@/types/auth";

export interface ValorAuth {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => void;
  cambiarContrasena: (actual: string, nueva: string) => Promise<void>;
  cambiarCorreo: (correoNuevo: string, contrasenaActual: string) => Promise<void>;
  cambiarNombre: (nombre: string) => Promise<void>;
}

export const AuthContext = createContext<ValorAuth | null>(null);
