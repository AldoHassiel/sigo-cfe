import { useState } from "react";
import {
  guardarNombreRpe,
  obtenerNombreRpe,
  obtenerSupervisores,
} from "@/api/conciliacion";
import { registrarReporte } from "@/api/monitoreo";
import IconoPdf from "@/components/conciliacion/IconoPdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import type { Supervisor } from "@/types/conciliacion";
import type { Sello } from "@/types/sellos";

interface Props {
  rpe: string | null;
  sellos: Sello[];
}

function descargarArchivo(blob: Blob, nombreArchivo: string) {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ConciliacionSellos({ rpe, sellos }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [supervisores, setSupervisores] = useState<Supervisor[]>([]);
  const [idSupervisor, setIdSupervisor] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { usuario } = useAuth();

  function buscarUsuarioEnLista(lista: Supervisor[]) {
    if (!usuario) return undefined;
    const nombreSesion = usuario.nombre.trim().toUpperCase();
    return (
      lista.find((s) => s.id === usuario.id) ??
      lista.find((s) => s.nombre.trim().toUpperCase() === nombreSesion)
    );
  }

  async function abrirModal() {
    if (!rpe) return;

    setAbierto(true);
    setError(null);
    setNombre("");
    setCargando(true);

    try {
      const [nombreGuardado, lista] = await Promise.all([
        obtenerNombreRpe(rpe),
        obtenerSupervisores(),
      ]);
      setNombre(nombreGuardado ?? "");
      setSupervisores(lista);
      setIdSupervisor((actual) => {
        if (lista.some((s) => String(s.id) === actual)) return actual;
        const propio = buscarUsuarioEnLista(lista);
        return propio ? String(propio.id) : null;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los datos.");
    } finally {
      setCargando(false);
    }
  }

  async function generarPdf() {
    const supervisor = supervisores.find((s) => String(s.id) === idSupervisor);
    const nombreLimpio = nombre.trim();
    if (!rpe || !supervisor || !nombreLimpio) return;

    setGenerando(true);
    setError(null);

    try {
      const nombreGuardado = await guardarNombreRpe(rpe, nombreLimpio);
      setNombre(nombreGuardado);

      const { generarPdfConciliacion } = await import(
        "@/components/conciliacion/generarPdfConciliacion"
      );
      const blob = await generarPdfConciliacion({
        rpe,
        nombreTrabajador: nombreGuardado,
        supervisor: supervisor.nombre,
        sellos,
      });

      descargarArchivo(blob, `CONCILIACION_SELLOS_${rpe}.pdf`);
      void registrarReporte("conciliacion_sellos", rpe);
      setAbierto(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo generar el PDF.");
    } finally {
      setGenerando(false);
    }
  }

  const puedeGenerar =
    !cargando && !generando && nombre.trim() !== "" && idSupervisor !== null;

  return (
    <>
      <Tooltip>
        <TooltipTrigger render={<span className="inline-flex" />}>
          <Button
            variant="ghost"
            size="icon"
            disabled={!rpe}
            onClick={abrirModal}
            aria-label="Generar conciliación en PDF"
          >
            <IconoPdf className="size-6" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {rpe
              ? `Generar conciliación de ${rpe}`
              : "Filtra por un RPE para generar la conciliación"}
          </p>
        </TooltipContent>
      </Tooltip>

      <Dialog
        open={abierto}
        onOpenChange={(abrir) => {
          if (!generando) setAbierto(abrir);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Conciliación de sellos</DialogTitle>
            <DialogDescription>
              RPE <span className="font-semibold">{rpe}</span> ·{" "}
              {sellos.length} {sellos.length === 1 ? "sello" : "sellos"}
            </DialogDescription>
          </DialogHeader>

          {cargando ? (
            <div className="grid place-items-center py-6">
              <Spinner className="size-6 text-green-600" />
            </div>
          ) : (
            <div className="grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="nombre-trabajador" className="font-medium">
                  Nombre del trabajador
                </label>
                <Input
                  id="nombre-trabajador"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. IRVING LEAL ORTEGA"
                  className="uppercase"
                  disabled={generando}
                />
                <p className="text-xs text-muted-foreground">
                  Se guarda para este RPE; si cambia, solo se actualiza.
                </p>
              </div>

              <div className="grid gap-1.5">
                <span className="font-medium">Supervisor de zona</span>
                {supervisores.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No hay supervisores registrados.
                  </p>
                ) : (
                  <Select
                    items={supervisores.map((s) => ({
                      value: String(s.id),
                      label: s.nombre,
                    }))}
                    value={idSupervisor}
                    onValueChange={(valor) => setIdSupervisor(valor)}
                    disabled={generando}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona un supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {supervisores.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAbierto(false)}
              disabled={generando}
            >
              Cancelar
            </Button>
            <Button
              onClick={generarPdf}
              disabled={!puedeGenerar}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              {generando && <Spinner />}
              {generando ? "Generando..." : "Generar PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
