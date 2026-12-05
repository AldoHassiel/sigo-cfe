import { createContext } from "react";
import type { Area } from "@/types/areas";

export interface ValorCatalogos {
  areas: Area[];
  cargandoAreas: boolean;
}

export const CatalogosContext = createContext<ValorCatalogos | null>(null);
