import { useContext } from "react";
import { CatalogosContext } from "@/context/CatalogosContext";

function useAreas() {
  const valor = useContext(CatalogosContext);
  if (!valor) throw new Error("useAreas debe usarse dentro de <CatalogosProvider>");
  return { areas: valor.areas, cargando: valor.cargandoAreas };
}

export default useAreas;
