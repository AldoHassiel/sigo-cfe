import api from "@/api/api.config";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { Usuario } from "@/types/auth";
import { isAxiosError } from "axios";

export interface SupervisorNuevo {
  nombre: string;
  correo: string;
  contrasena: string;
}

function mensajeDeError(error: unknown, mensajePorDefecto: string): string {
  if (isAxiosError<APIRespuesta<null>>(error)) {
    if (error.response) return error.response.data.mensaje;
    return "No se pudo conectar con el servidor.";
  }
  return mensajePorDefecto;
}

export async function listarSupervisores(): Promise<Usuario[]> {
  try {
    const { data } = await api.get<APIRespuesta<Usuario[]>>("/supervisores/");
    return data.datos ?? [];
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudieron obtener los supervisores."),
      { cause: error },
    );
  }
}

export async function cambiarAdmin(
  id: number,
  esAdmin: boolean,
): Promise<Usuario> {
  try {
    const { data } = await api.patch<APIRespuesta<Usuario>>(
      `/supervisores/${id}/admin`,
      { es_admin: esAdmin },
    );
    return data.datos;
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudo cambiar el administrador."),
      { cause: error },
    );
  }
}

export async function eliminarSupervisor(id: number): Promise<void> {
  try {
    await api.delete<APIRespuesta<null>>(`/supervisores/${id}`);
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo eliminar el supervisor."), {
      cause: error,
    });
  }
}

export async function crearSupervisor(datos: SupervisorNuevo): Promise<Usuario> {
  try {
    const { data } = await api.post<APIRespuesta<Usuario>>(
      "/supervisores/",
      datos,
    );
    return data.datos;
  } catch (error) {
    throw new Error(mensajeDeError(error, "No se pudo crear el supervisor."), {
      cause: error,
    });
  }
}
