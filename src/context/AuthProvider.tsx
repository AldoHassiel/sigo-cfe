import { useEffect, useState, type ReactNode } from "react";
import * as apiAuth from "@/api/auth";
import { EVENTO_SESION_EXPIRADA, leerToken } from "@/api/token";
import type { Usuario } from "@/types/auth";
import { AuthContext } from "./AuthContext";

interface Props {
  children: ReactNode;
}

export default function AuthProvider({ children }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(() => leerToken() !== null);

  useEffect(() => {
    if (!leerToken()) return;

    let cancelado = false;

    apiAuth
      .obtenerUsuarioSesion()
      .then((u) => {
        if (!cancelado) setUsuario(u);
      })
      .catch(() => {
        if (!cancelado) setUsuario(null);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  async function iniciarSesion(correo: string, contrasena: string) {
    const u = await apiAuth.iniciarSesion(correo, contrasena);
    setUsuario(u);
  }

  function cerrarSesion() {
    apiAuth.cerrarSesion();
    setUsuario(null);
  }

  async function cambiarContrasena(actual: string, nueva: string) {
    await apiAuth.cambiarContrasena(actual, nueva);
    setUsuario((u) => (u ? { ...u, debe_cambiar_contrasena: false } : u));
  }

  async function cambiarCorreo(correoNuevo: string, contrasenaActual: string) {
    setUsuario(await apiAuth.cambiarCorreo(correoNuevo, contrasenaActual));
  }

  async function cambiarNombre(nombre: string) {
    setUsuario(await apiAuth.cambiarNombre(nombre));
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        cargando,
        iniciarSesion,
        cerrarSesion,
        cambiarContrasena,
        cambiarCorreo,
        cambiarNombre,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
