import { useState, useEffect } from "react";
import type { HorasExtras } from "../types/horasExtras";
import api from "@/api/api.config";
import { errorDeApi } from "@/api/errores";
import type { APIRespuesta } from "@/types/apiRespuesta";

async function obtenerHorasExtras(): Promise<HorasExtras[]> {
  try {
    const { data } = await api.get<APIRespuesta<HorasExtras[]>>("/horas-extras/");

    if (!data.exito || !data.datos) {
      throw new Error(data.mensaje || "No se encontraron las horas extras.");
    }

    return data.datos;
  } catch (error) {
    throw errorDeApi(error);
  }
}

export interface FilaHorasExtras {
  rpe: string;
  horas: string;
  semanasExcedidas: number | null;
  totalSemanas: number | null;
  excede: boolean;
}

function useHorasExtras() {
  const [horasExtras, setHorasExtras] = useState<HorasExtras[]>([]);
  const [filtroRpe, setFiltroRpe] = useState("");
  const [filtroSemana, setFiltroSemana] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function importarHorasExtras(archivos: File[], textos: string[]) {
    const formData = new FormData();
    archivos.forEach((archivo) => formData.append("archivos", archivo));
    textos.forEach((texto) => formData.append("textos", texto));

    try {
      const peticion = await api.post<APIRespuesta<HorasExtras[]>>(
        "/horas-extras/importar",
        formData,
      );
      const datos = peticion.data;

      if (!datos.exito) {
        throw new Error(datos.mensaje);
      }

      setHorasExtras(datos.datos);
    } catch (error) {
      throw errorDeApi(error);
    }
  }

  function eliminarHoras() {
    setHorasExtras([]);
    setFiltroRpe("");
    setFiltroSemana(null);
  }

  useEffect(() => {
    let cancelado = false;

    obtenerHorasExtras()
      .then((lista) => {
        if (!cancelado) setHorasExtras(lista);
      })
      .catch((err: Error) => {
        if (!cancelado) setError(err.message);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  const filas: FilaHorasExtras[] = horasExtras
    .filter(
      (horaExtra) =>
        !filtroRpe ||
        horaExtra.rpe.toLowerCase().includes(filtroRpe.trim().toLowerCase()),
    )
    .flatMap((horaExtra): FilaHorasExtras[] => {
      if (!filtroSemana) {
        return [
          {
            rpe: horaExtra.rpe,
            horas: horaExtra.horas_totales,
            semanasExcedidas: horaExtra.semanas_excedidas,
            totalSemanas: horaExtra.total_semanas,
            excede: horaExtra.excede_limite_semanal,
          },
        ];
      }

      const semana = horaExtra.semanas.find((s) => s.semana === filtroSemana);
      if (!semana) return [];

      return [
        {
          rpe: horaExtra.rpe,
          horas: semana.horas,
          semanasExcedidas: null,
          totalSemanas: null,
          excede: semana.excede_limite_semanal,
        },
      ];
    });

  const rpes = horasExtras.map((horaExtra) => horaExtra.rpe).sort();

  const semanas = [
    ...new Set(
      horasExtras.flatMap((horaExtra) =>
        horaExtra.semanas.map((s) => s.semana),
      ),
    ),
  ]
    .sort()
    .reverse();

  return {
    horasExtras,
    filas,
    filtroRpe,
    filtroSemana,
    rpes,
    semanas,
    cargando,
    error,
    filtrarPorRpe: setFiltroRpe,
    filtrarPorSemana: setFiltroSemana,
    importarHorasExtras,
    eliminarHoras,
  };
}

export default useHorasExtras;
