import api from "@/api/api.config";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { Area } from "@/types/areas";
import { isAxiosError } from "axios";

export async function obtenerAreas(): Promise<Area[]> {
  try {
    const { data } = await api.get<APIRespuesta<Area[]>>("/areas/");
    return data.datos ?? [];
  } catch (error) {
    const mensaje =
      isAxiosError<APIRespuesta<null>>(error) && error.response
        ? error.response.data.mensaje
        : "No se pudieron obtener las áreas.";
    throw new Error(mensaje, { cause: error });
  }
}
