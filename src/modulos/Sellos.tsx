import ConciliacionSellos from "@/components/conciliacion/ConciliacionSellos";
import FiltroArea from "@/components/FiltroArea";
import FiltroRpe from "@/components/FiltroRpe";
import SubirExcel from "@/components/SubirExcel";
import Leyenda from "@/components/Leyenda";
import { LEYENDA_VENCIMIENTO } from "@/lib/leyendas";
import { ModuloSkeleton } from "@/components/TablaSkeleton";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import useSellos from "@/hooks/useSellos";
import { cn } from "@/lib/utils";
import type { Sello } from "@/types/sellos";
import { CloudUploadIcon } from "lucide-react";

const estiloFondoFila: Record<Sello["estado"], string> = {
  vencido: "bg-red-300",
  proximo: "bg-orange-400",
  vigente: "bg-white",
};

export default function Sellos() {
  const {
    sellos,
    filtroEstado,
    filtroArea,
    filtroRpe,
    rpes,
    rpeSeleccionado,
    sellosDelRpe,
    cargando,
    error,
    filtrarPorEstado,
    filtrarPorArea,
    filtrarPorRpe,
    subirSellos,
    eliminarSellos,
  } = useSellos();

  if (cargando) {
    return (
      <ModuloSkeleton
        leyenda={LEYENDA_VENCIMIENTO}
        titulo="Sellos"
        columnas={["Sello", "RPE", "Área", "Fecha", "Dias restantes"]}
        filtros={4}
      />
    );
  }

  if (error) {
    return (
      <div>
        <h2 className="text-2xl font-bold">Sellos</h2>
        <p className="mt-5 text-red-600">{error}</p>
      </div>
    );
  }

  if (
    !cargando &&
    sellos.length == 0 &&
    filtroEstado == "" &&
    !filtroArea &&
    !filtroRpe
  ) {
    return <SubirExcel onExcelCargado={subirSellos} />;
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="font-bold text-2xl">Sellos</h2>

        <Leyenda elementos={LEYENDA_VENCIMIENTO} />

        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <p className="font-bold">Filtros</p>

          <FiltroArea onAreaChange={filtrarPorArea} />

          <FiltroRpe
            rpes={rpes}
            valor={filtroRpe}
            onRpeChange={filtrarPorRpe}
          />

          <Select defaultValue="Todos" onValueChange={filtrarPorEstado}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos</SelectItem>
              <SelectItem value="Vencidos">Vencidos</SelectItem>
              <SelectItem value="Por vencer">Por vencer</SelectItem>
              <SelectItem value="A tiempo">A tiempo</SelectItem>
            </SelectContent>
          </Select>

          <ConciliacionSellos rpe={rpeSeleccionado} sellos={sellosDelRpe} />

          <Tooltip>
            <TooltipTrigger>
              <CloudUploadIcon
                className="cursor-pointer"
                onClick={eliminarSellos}
              />
            </TooltipTrigger>
            <TooltipContent>
              <p>Subir archivos</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <Table className="mt-5">
        <TableHeader className="bg-white">
          <TableRow>
            <TableHead>Sello</TableHead>
            <TableHead>RPE</TableHead>
            <TableHead>Área</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Dias restantes</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {sellos.length == 0 && (
            <TableRow className="bg-white">
              <TableCell colSpan={5} className="text-center">
                No hay sellos con estos filtros
              </TableCell>
            </TableRow>
          )}

          {sellos.map((sello) => (
            <TableRow
              key={sello.numsello}
              className={cn(estiloFondoFila[sello.estado])}
            >
              <TableCell>{sello.numsello}</TableCell>
              <TableCell>{sello.rpe}</TableCell>
              <TableCell>{sello.nombre_area}</TableCell>
              <TableCell>{sello.fechaultimomovimiento}</TableCell>
              <TableCell>{sello.dias_restantes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
