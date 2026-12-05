import { useEffect, useState, type ReactNode } from "react";
import { obtenerAreas } from "@/api/areas";
import type { Area } from "@/types/areas";
import { CatalogosContext } from "./CatalogosContext";

interface Props {
  habilitado: boolean;
  children: ReactNode;
}

export default function CatalogosProvider({ habilitado, children }: Props) {
  const [areas, setAreas] = useState<Area[] | null>(null);

  useEffect(() => {
    if (!habilitado) return;

    let cancelado = false;

    obtenerAreas()
      .then((lista) => {
        if (!cancelado) setAreas(lista);
      })
      .catch((error: Error) => {
        console.error(error.message);
        if (!cancelado) setAreas([]);
      });

    return () => {
      cancelado = true;
    };
  }, [habilitado]);

  return (
    <CatalogosContext.Provider value={{ areas: areas ?? [], cargandoAreas: areas === null }}>
      {children}
    </CatalogosContext.Provider>
  );
}
