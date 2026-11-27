import type { Sello } from "@/types/sellos";

export function situacionSello(sello: Sello): "VENCIDO" | "EN TIEMPO" | "" {
  const movimiento = sello.ultimomovimiento.trim();
  const dias = sello.dias_con_sello;

  if ((movimiento === "EM" && dias > 29) || (movimiento === "MR" && dias > 6)) {
    return "VENCIDO";
  }
  if (movimiento === "EM" || movimiento === "MR") return "EN TIEMPO";
  return "";
}

export function resumenPendientes(sellos: Sello[]): string {
  const mr = sellos.filter((s) => s.ultimomovimiento.includes("MR")).length;
  const em = sellos.filter((s) => s.ultimomovimiento.includes("EM")).length;
  return `${mr} MR, ${em} EM`;
}

export function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.slice(0, 10).split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : fecha;
}

export function fechaDeHoy(): string {
  const hoy = new Date();
  const dia = String(hoy.getDate()).padStart(2, "0");
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${hoy.getFullYear()}`;
}
