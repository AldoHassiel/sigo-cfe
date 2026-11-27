import api from "@/api/api.config";
import { borrarToken, guardarToken } from "@/api/token";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { TokenRespuesta, Usuario } from "@/types/auth";
import { isAxiosError } from "axios";

function mensajeDeError(error: unknown, mensajePorDefecto: string): string {
  if (isAxiosError<APIRespuesta<null>>(error)) {
    if (error.response) return error.response.data.mensaje;
    return "No se pudo conectar con el servidor.";
  }
  return mensajePorDefecto;
}

export async function iniciarSesion(
  correo: string,
  contrasena: string,
): Promise<Usuario> {
  try {
    const { data } = await api.post<APIRespuesta<TokenRespuesta>>(
      "/auth/login",
      { correo, contrasena },
    );
    guardarToken(data.datos.access_token);
    return data.datos.usuario;
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo iniciar sesión."), {
      cause: error,
    });
  }
}

export async function obtenerUsuarioSesion(): Promise<Usuario> {
  try {
    const { data } = await api.get<APIRespuesta<Usuario>>("/auth/yo");
    return data.datos;
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo recuperar la sesión."), {
      cause: error,
    });
  }
}

export async function cambiarContrasena(
  contrasenaActual: string,
  contrasenaNueva: string,
): Promise<void> {
  try {
    await api.put<APIRespuesta<null>>("/auth/contrasena", {
      contrasena_actual: contrasenaActual,
      contrasena_nueva: contrasenaNueva,
    });
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo cambiar la contraseña."), {
      cause: error,
    });
  }
}

export async function cambiarCorreo(
  correoNuevo: string,
  contrasenaActual: string,
): Promise<Usuario> {
  try {
    const { data } = await api.put<APIRespuesta<Usuario>>("/auth/correo", {
      correo_nuevo: correoNuevo,
      contrasena_actual: contrasenaActual,
    });
    return data.datos;
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo cambiar el correo."), {
      cause: error,
    });
  }
}

export async function cambiarNombre(nombre: string): Promise<Usuario> {
  try {
    const { data } = await api.put<APIRespuesta<Usuario>>("/auth/nombre", {
      nombre,
    });
    return data.datos;
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo cambiar el nombre."), {
      cause: error,
    });
  }
}

export function cerrarSesion() {
  borrarToken();
}
