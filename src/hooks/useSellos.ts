import api from "@/api/api.config";
import { errorDeApi } from "@/api/errores";
import type { APIRespuesta } from "@/types/apiRespuesta";
import type { Sello } from "@/types/sellos";
import { useEffect, useState } from "react";

async function obtenerSellos(): Promise<Sello[]> {
  try {
    const { data } = await api.get<APIRespuesta<Sello[]>>("/sellos/");

    if (!data.exito || !data.datos) {
      throw new Error(data.mensaje || "No se encontraron los sellos.");
    }

    return data.datos;
  } catch (error) {
    throw errorDeApi(error);
  }
}

function useSellos() {
  const [todosLosSellos, setTodosLosSellos] = useState<Sello[]>([]);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroArea, setFiltroArea] = useState<string | null>(null);
  const [filtroRpe, setFiltroRpe] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function subirSellos(excel: File) {
    const formData = new FormData();
    formData.append("archivo", excel);

    try {
      const peticion = await api.post<APIRespuesta<Sello[]>>(
        "/sellos/importar",
        formData,
      );
      const datos = peticion.data;

      if (!datos.exito) {
        throw new Error(datos.mensaje);
      }

      setTodosLosSellos(datos.datos);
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

  function eliminarSellos() {
    setTodosLosSellos([]);
    setFiltroEstado("");
    setFiltroArea(null);
    setFiltroRpe("");
  }

  useEffect(() => {
    let cancelado = false;

    obtenerSellos()
      .then((lista) => {
        if (!cancelado) setTodosLosSellos(lista);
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

  const sellos = todosLosSellos.filter(
    (sello) =>
      (!filtroEstado || sello.estado === filtroEstado) &&
      (!filtroArea || sello.cvearea === filtroArea) &&
      (!filtroRpe ||
        sello.rpe.toLowerCase().includes(filtroRpe.trim().toLowerCase())),
  );

  const rpes = [...new Set(todosLosSellos.map((sello) => sello.rpe))].sort();

  const textoRpe = filtroRpe.trim().toUpperCase();
  const rpeSeleccionado = rpes.includes(textoRpe) ? textoRpe : null;

  const sellosDelRpe = rpeSeleccionado
    ? todosLosSellos.filter((sello) => sello.rpe === rpeSeleccionado)
    : [];

  return {
    sellos,
    filtroEstado,
    filtroArea,
    filtroRpe,
    rpes,
    rpeSeleccionado,
    sellosDelRpe,
    cargando,
    error,
    filtrarPorEstado,
    filtrarPorArea: setFiltroArea,
    filtrarPorRpe: setFiltroRpe,
    subirSellos,
    eliminarSellos,
  };
}

export default useSellos;
