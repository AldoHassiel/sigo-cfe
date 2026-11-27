const CLAVE_TOKEN = "sigo-token";

export const EVENTO_SESION_EXPIRADA = "sigo:sesion-expirada";

export function leerToken(): string | null {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
}

export function guardarToken(token: string) {
  try {
    localStorage.setItem(CLAVE_TOKEN, token);
  } catch {
    return;
  }
}

export function borrarToken() {
  try {
    localStorage.removeItem(CLAVE_TOKEN);
  } catch {
    return;
  }
}
