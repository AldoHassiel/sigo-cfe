import api from "@/api/api.config";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { FiltrosEventos, PaginaEventos } from "@/types/monitoreo";
import { isAxiosError } from "axios";

function mensajeDeError(error: unknown, mensajePorDefecto: string): string {
  if (isAxiosError<APIRespuesta<null>>(error)) {
    if (error.response) return error.response.data.mensaje;
    return "No se pudo conectar con el servidor.";
  }
  return mensajePorDefecto;
}

function inicioDelDia(fecha: string): string {
  return new Date(`${fecha}T00:00:00`).toISOString();
}

function finDelDia(fecha: string): string {
  return new Date(`${fecha}T23:59:59.999`).toISOString();
}

export async function obtenerEventos(
  filtros: FiltrosEventos,
): Promise<PaginaEventos> {
  const params: Record<string, string | number> = {
    pagina: filtros.pagina,
    por_pagina: filtros.por_pagina,
  };
  if (filtros.tipo) params.tipo = filtros.tipo;
  if (filtros.nivel) params.nivel = filtros.nivel;
  if (filtros.desde) params.desde = inicioDelDia(filtros.desde);
  if (filtros.hasta) params.hasta = finDelDia(filtros.hasta);

  try {
    const { data } = await api.get<APIRespuesta<PaginaEventos>>(
      "/monitoreo/eventos",
      { params },
    );
    return data.datos;
  } catch (error) {
    throw new Error(
      mensajeDeError(error, "No se pudieron obtener los eventos."),
      { cause: error },
    );
  }
}

export async function registrarReporte(
  reporte: string,
  referencia?: string,
): Promise<void> {
  try {
    await api.post("/monitoreo/reportes", { reporte, referencia });
  } catch {
    return;
  }
}
