import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { obtenerEventos } from "@/api/monitoreo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TablaSkeleton } from "@/components/TablaSkeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  FiltrosEventos,
  NivelEvento,
  PaginaEventos,
  TipoEvento,
} from "@/types/monitoreo";

const POR_PAGINA = 50;
const TODOS = "todos";

const ETIQUETA_TIPO: Record<TipoEvento, string> = {
  login_exitoso: "Inicio de sesión",
  login_fallido: "Inicio de sesión fallido",
  contrasena_cambiada: "Cambio de contraseña",
  correo_cambiado: "Cambio de correo",
  nombre_cambiado: "Cambio de nombre",
  supervisor_creado: "Supervisor creado",
  supervisor_eliminado: "Supervisor eliminado",
  admin_otorgado: "Administrador otorgado",
  admin_retirado: "Administrador retirado",
  importacion_sellos: "Importación de sellos",
  importacion_medidores: "Importación de medidores",
  importacion_horas_extras: "Importación de horas extras",
  importacion_fallida: "Importación rechazada",
  rpe_actualizado: "RPE actualizado",
  reporte_generado: "Reporte generado",
  acceso_denegado: "Acceso denegado",
  error: "Error",
};

const ETIQUETA_NIVEL: Record<NivelEvento, string> = {
  info: "Info",
  advertencia: "Advertencia",
  error: "Error",
};

const ESTILO_NIVEL: Record<NivelEvento, string> = {
  info: "bg-green-100 text-green-800",
  advertencia: "bg-orange-100 text-orange-800",
  error: "bg-red-100 text-red-800",
};

const OPCIONES_TIPO = [
  { value: TODOS, label: "Todos los eventos" },
  ...Object.entries(ETIQUETA_TIPO).map(([value, label]) => ({ value, label })),
];

const OPCIONES_NIVEL = [
  { value: TODOS, label: "Todos los niveles" },
  ...Object.entries(ETIQUETA_NIVEL).map(([value, label]) => ({ value, label })),
];

interface Resultado {
  clave: string;
  datos: PaginaEventos | null;
  error: string | null;
}

export default function Monitoreo() {
  const [tipo, setTipo] = useState<TipoEvento | null>(null);
  const [nivel, setNivel] = useState<NivelEvento | null>(null);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [pagina, setPagina] = useState(1);
  const [recargas, setRecargas] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const filtros: FiltrosEventos = {
    tipo,
    nivel,
    desde: desde || null,
    hasta: hasta || null,
    pagina,
    por_pagina: POR_PAGINA,
  };
  const clave = JSON.stringify({ ...filtros, recargas });
  const cargando = resultado?.clave !== clave;

  useEffect(() => {
    let cancelado = false;
    const actuales: FiltrosEventos = JSON.parse(clave);

    obtenerEventos(actuales)
      .then((datos) => {
        if (!cancelado) setResultado({ clave, datos, error: null });
      })
      .catch((err: Error) => {
        if (!cancelado) setResultado({ clave, datos: null, error: err.message });
      });

    return () => {
      cancelado = true;
    };
  }, [clave]);

  function cambiarFiltro<T>(aplicar: (valor: T) => void) {
    return (valor: T) => {
      aplicar(valor);
      setPagina(1);
    };
  }

  const datos = resultado?.datos ?? null;
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / POR_PAGINA)) : 1;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Monitoreo</h2>

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <p className="font-bold">Filtros</p>

          <Select
            items={OPCIONES_TIPO}
            value={tipo ?? TODOS}
            onValueChange={cambiarFiltro((v: string | null) =>
              setTipo(!v || v === TODOS ? null : (v as TipoEvento)),
            )}
          >
            <SelectTrigger className="bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OPCIONES_TIPO.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={OPCIONES_NIVEL}
            value={nivel ?? TODOS}
            onValueChange={cambiarFiltro((v: string | null) =>
              setNivel(!v || v === TODOS ? null : (v as NivelEvento)),
            )}
          >
            <SelectTrigger className="bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OPCIONES_NIVEL.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <label className="flex items-center gap-1.5">
            <span className="text-sm">Desde</span>
            <Input
              type="date"
              value={desde}
              max={hasta || undefined}
              onChange={(e) => cambiarFiltro(setDesde)(e.target.value)}
              className="w-auto bg-white"
            />
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-sm">Hasta</span>
            <Input
              type="date"
              value={hasta}
              min={desde || undefined}
              onChange={(e) => cambiarFiltro(setHasta)(e.target.value)}
              className="w-auto bg-white"
            />
          </label>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setRecargas((n) => n + 1)}
            disabled={cargando}
            aria-label="Actualizar"
            title="Actualizar"
          >
            <RefreshCw className={cargando ? "animate-spin" : undefined} />
          </Button>
        </div>
      </div>

      {resultado?.error && !cargando ? (
        <p className="mt-5 text-red-600">{resultado.error}</p>
      ) : !datos ? (
        <TablaSkeleton
          columnas={["Fecha", "Nivel", "Evento", "Usuario", "Descripción", "IP"]}
          filas={10}
          className="mt-5"
        />
      ) : (
        <>
          <Table className={`mt-5 ${cargando ? "opacity-60" : ""}`}>
            <TableHeader className="bg-white">
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Nivel</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {datos.eventos.length === 0 && (
                <TableRow className="bg-white">
                  <TableCell colSpan={6} className="text-center">
                    No hay eventos con estos filtros
                  </TableCell>
                </TableRow>
              )}

              {datos.eventos.map((e) => (
                <TableRow key={e.id} className="bg-white">
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(e.fecha), "dd/MM/yyyy HH:mm:ss")}
                  </TableCell>
                  <TableCell>
                    <Badge className={ESTILO_NIVEL[e.nivel]}>
                      {ETIQUETA_NIVEL[e.nivel]}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {ETIQUETA_TIPO[e.tipo] ?? e.tipo}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {e.usuario_nombre ?? "—"}
                  </TableCell>
                  <TableCell className="min-w-64 whitespace-normal">
                    {e.descripcion}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{e.ip ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            <span className="text-sm text-muted-foreground">
              {datos.total} {datos.total === 1 ? "evento" : "eventos"} · página{" "}
              {pagina} de {totalPaginas}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagina((p) => p - 1)}
              disabled={cargando || pagina <= 1}
            >
              <ChevronLeft />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPagina((p) => p + 1)}
              disabled={cargando || pagina >= totalPaginas}
            >
              Siguiente
              <ChevronRight />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
