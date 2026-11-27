import api from "@/api/api.config";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { Rpe, Supervisor } from "@/types/conciliacion";
import { isAxiosError } from "axios";

function mensajeDeError(error: unknown, mensajePorDefecto: string): string {
  if (isAxiosError<APIRespuesta<null>>(error)) {
    if (error.response) return error.response.data.mensaje;
    return "No se pudo conectar con el servidor.";
  }
  return mensajePorDefecto;
}

// Nombre guardado para el RPE, o null si todavía no tiene uno
export async function obtenerNombreRpe(rpe: string): Promise<string | null> {
  try {
    const { data } = await api.get<APIRespuesta<Rpe>>(
      `/rpes/${encodeURIComponent(rpe)}`,
    );
    return data.datos?.nombre ?? null;
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudo consultar el nombre del RPE."),
      { cause: error },
    );
  }
}

// Crea o actualiza el nombre del RPE y regresa el nombre como quedó guardado
export async function guardarNombreRpe(
  rpe: string,
  nombre: string,
): Promise<string> {
  try {
    const { data } = await api.put<APIRespuesta<Rpe>>(
      `/rpes/${encodeURIComponent(rpe)}`,
      { nombre },
    );
    return data.datos?.nombre ?? nombre;
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudo guardar el nombre del RPE."),
      { cause: error },
    );
  }
}

export async function obtenerSupervisores(): Promise<Supervisor[]> {
  try {
    const { data } =
      await api.get<APIRespuesta<Supervisor[]>>("/supervisores/");
    return data.datos ?? [];
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudieron obtener los supervisores."),
      { cause: error },
    );
  }
}
