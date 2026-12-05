import type { ComponentType } from "react";
import type { LucideIcon } from "lucide-react";
import { Activity, CircleUser, Clock, Gauge, Lock, Users } from "lucide-react";
import type { Usuario } from "@/types/auth";
import Sellos from "./Sellos";
import Medidores from "./Medidores";
import HorasExtras from "./HorasExtras";
import Supervisores from "./Supervisores";
import Perfil from "./Perfil";
import Monitoreo from "./Monitoreo";

export interface Modulo {
  id: string;
  titulo: string;
  Icono: LucideIcon;
  componente: ComponentType;
  soloAdmin?: boolean;
}

export const CATALOGO: Modulo[] = [
  { id: "sellos", titulo: "Sellos", Icono: Lock, componente: Sellos },
  { id: "medidores", titulo: "Medidores", Icono: Gauge, componente: Medidores },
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
    soloAdmin: true,
  },
  {
    id: "monitoreo",
    titulo: "Monitoreo",
    Icono: Activity,
    componente: Monitoreo,
    soloAdmin: true,
  },
  { id: "perfil", titulo: "Mi perfil", Icono: CircleUser, componente: Perfil },
];

export function modulosPara(usuario: Usuario): Modulo[] {
  return CATALOGO.filter((m) => !m.soloAdmin || usuario.es_admin);
}
