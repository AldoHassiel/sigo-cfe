export const MINIMO_CONTRASENA = 8;

export function validarContrasenaNueva(
  actual: string,
  nueva: string,
  confirmacion: string,
): string | null {
  if (nueva.length < MINIMO_CONTRASENA)
    return `La contraseña nueva debe tener al menos ${MINIMO_CONTRASENA} caracteres.`;
  if (nueva !== confirmacion) return "Las contraseñas nuevas no coinciden.";
  if (nueva === actual)
    return "La contraseña nueva debe ser distinta a la actual.";
  return null;
}

export function generarContrasenaTemporal(longitud = 10): string {
  const caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const valores = crypto.getRandomValues(new Uint32Array(longitud));
  return Array.from(valores, (v) => caracteres[v % caracteres.length]).join("");
}
