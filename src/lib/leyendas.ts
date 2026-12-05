export interface ElementoLeyenda {
  color: string;
  etiqueta: string;
}

export const LEYENDA_VENCIMIENTO: ElementoLeyenda[] = [
  { color: "bg-red-500", etiqueta: "Vencidos" },
  { color: "bg-orange-400", etiqueta: "Por vencer" },
  { color: "bg-white", etiqueta: "A tiempo" },
];

export const LEYENDA_HORAS: ElementoLeyenda[] = [
  { color: "bg-red-500", etiqueta: "Excede" },
  { color: "bg-white", etiqueta: "Normal" },
];
