import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  CircleUser,
  Clock,
  Gauge,
  Map as MapIcon,
  Lock,
  Users,
} from "lucide-react";
import type { Rol } from "@/types/auth";
import Sellos from "./Sellos";
import Medidores from "./Medidores";
import Mapas from "./Mapas";
import HorasExtras from "./HorasExtras";
import Supervisores from "./Supervisores";
import Perfil from "./Perfil";
import Monitoreo from "./Monitoreo";

export interface Modulo {
  id: string;
  titulo: string;
  Icono: LucideIcon;
  componente: ComponentType;
  roles?: Rol[];
}

export const CATALOGO: Modulo[] = [
  { id: "sellos", titulo: "Sellos", Icono: Lock, componente: Sellos },
  { id: "medidores", titulo: "Medidores", Icono: Gauge, componente: Medidores },
  { id: "mapas", titulo: "Mapas", Icono: MapIcon, componente: Mapas },
  {
    id: "horas-extras",
    titulo: "Horas Extras",
    Icono: Clock,
    componente: HorasExtras,
  },
  {
    id: "supervisores",
    titulo: "Supervisores",
    Icono: Users,
    componente: Supervisores,
    roles: ["admin"],
  },
  {
    id: "monitoreo",
    titulo: "Monitoreo",
    Icono: Activity,
    componente: Monitoreo,
    roles: ["admin"],
  },
  { id: "perfil", titulo: "Mi perfil", Icono: CircleUser, componente: Perfil },
];

export function modulosPara(rol: Rol): Modulo[] {
  return CATALOGO.filter((m) => !m.roles || m.roles.includes(rol));
}
