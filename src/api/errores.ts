import type { APIRespuesta } from "@/types/apiRespuesta";
import { isAxiosError } from "axios";

export function errorDeApi(error: unknown): Error {
  if (isAxiosError<APIRespuesta<null>>(error)) {
    const mensaje = error.response
      ? error.response.data.mensaje
      : "No se pudo conectar con el servidor.";
    return new Error(mensaje, { cause: error });
  }

  if (error instanceof Error) return error;

  return new Error("Ocurrió un error inesperado.", { cause: error });
}
