import { useEffect, useState } from "react";
import type { Modulo } from "@/modulos/catalogo";

export const ID_MODULOS = "modulos";
const CLAVE_GUARDADO = "pestanas-abiertas";

function leerRuta(esValido: (id: string) => boolean): string {
  const id = window.location.pathname.slice(1);
  return esValido(id) ? id : ID_MODULOS;
}

function leerGuardadas(esValido: (id: string) => boolean): string[] {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) ?? "[]");
    return Array.isArray(guardado) ? guardado.filter(esValido) : [];
  } catch {
    return [];
  }
}

export function useTabs(modulos: Modulo[]) {
  const esValido = (id: string) => modulos.some((m) => m.id === id);

  const [activa, setActiva] = useState<string>(() => leerRuta(esValido));

  const [abiertas, setAbiertas] = useState<string[]>(() => {
    const guardadas = leerGuardadas(esValido);
    const desdeRuta = leerRuta(esValido);
    if (desdeRuta !== ID_MODULOS && !guardadas.includes(desdeRuta)) {
      guardadas.push(desdeRuta);
    }
    return guardadas;
  });

  useEffect(() => {
    const ruta = activa === ID_MODULOS ? "/" : `/${activa}`;
    window.history.replaceState(null, "", ruta);
  }, [activa]);

  useEffect(() => {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(abiertas));
  }, [abiertas]);

  function abrir(id: string) {
    setAbiertas((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiva(id);
  }

  function cerrar(id: string) {
    const indice = abiertas.indexOf(id);
    const restantes = abiertas.filter((t) => t !== id);
    setAbiertas(restantes);

    if (activa === id) {
      const vecina = restantes[indice] ?? restantes[indice - 1] ?? ID_MODULOS;
      setActiva(vecina);
    }
  }

  return { abiertas, activa, abrir, cerrar, setActiva };
}
