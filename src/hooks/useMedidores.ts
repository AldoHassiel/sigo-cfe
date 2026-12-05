import api from "@/api/api.config";
import { errorDeApi } from "@/api/errores";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { Medidor } from "@/types/medidores";
import { useEffect, useState } from "react";

async function obtenerMedidores(): Promise<Medidor[]> {
  try {
    const { data } = await api.get<APIRespuesta<Medidor[]>>("/medidores/");

    if (!data.exito || !data.datos) {
      throw new Error(data.mensaje || "No se encontraron los medidores.");
    }

    return data.datos;
  } catch (error) {
    throw errorDeApi(error);
  }
}

function useMedidores() {
  const [todosLosMedidores, setTodosLosMedidores] = useState<Medidor[]>([]);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroArea, setFiltroArea] = useState<string | null>(null);
  const [filtroRpe, setFiltroRpe] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function subirMedidores(excel: File) {
    const formData = new FormData();
    formData.append("archivo", excel);

    try {
      const peticion = await api.post<APIRespuesta<Medidor[]>>(
        "/medidores/importar",
        formData,
      );
      const datos = peticion.data;

      if (!datos.exito) {
        throw new Error(datos.mensaje);
      }

      setTodosLosMedidores(datos.datos);
    } catch (error) {
      throw errorDeApi(error);
    }
  }

  function filtrarPorEstado(filtro: string | null) {
    if (!filtro) return;

    if (filtro == "Vencidos") filtro = "vencido";
    else if (filtro == "Por vencer") filtro = "proximo";
    else if (filtro == "A tiempo") filtro = "vigente";
    else if (filtro == "Todos") filtro = "";

    setFiltroEstado(filtro);
  }

  function eliminarMedidores() {
    setTodosLosMedidores([]);
    setFiltroEstado("");
    setFiltroArea(null);
    setFiltroRpe("");
  }

  useEffect(() => {
    let cancelado = false;

    obtenerMedidores()
      .then((lista) => {
        if (!cancelado) setTodosLosMedidores(lista);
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

  const medidores = todosLosMedidores.filter(
    (medidor) =>
      (!filtroEstado || medidor.estado === filtroEstado) &&
      (!filtroArea || medidor.cvearea === filtroArea) &&
      (!filtroRpe ||
        medidor.rpe.toLowerCase().includes(filtroRpe.trim().toLowerCase())),
  );

  const rpes = [...new Set(todosLosMedidores.map((medidor) => medidor.rpe))].sort();

  return {
    medidores,
    filtroEstado,
    filtroArea,
    filtroRpe,
    rpes,
    cargando,
    error,
    filtrarPorEstado,
    filtrarPorArea: setFiltroArea,
    filtrarPorRpe: setFiltroRpe,
    subirMedidores,
    eliminarMedidores,
  };
}

export default useMedidores;
