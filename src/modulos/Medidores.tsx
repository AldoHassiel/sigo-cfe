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
import useMedidores from "@/hooks/useMedidores";
import { CloudUploadIcon } from "lucide-react";

const estiloFondoFila = {
  vencido: "bg-red-300",
  proximo: "bg-orange-400",
  vigente: "bg-white",
};

export default function Medidores() {
  const {
    medidores,
    filtroEstado,
    filtroArea,
    filtroRpe,
    rpes,
    cargando,
    error,
    filtrarPorEstado,
    filtrarPorArea,
    filtrarPorRpe,
    subirMedidores,
    eliminarMedidores,
  } = useMedidores();

  if (cargando) {
    return (
      <ModuloSkeleton
        leyenda={LEYENDA_VENCIMIENTO}
        titulo="Medidores"
        columnas={["Medidor", "RPE", "Área", "Fecha", "Dias restantes"]}
        filtros={3}
      />
    );
  }

  if (error) {
    return (
      <div>
        <h2 className="text-2xl font-bold">Medidores</h2>
        <p className="mt-5 text-red-600">{error}</p>
      </div>
    );
  }

  if (
    !cargando &&
    medidores.length == 0 &&
    filtroEstado == "" &&
    !filtroArea &&
    !filtroRpe
  ) {
    return <SubirExcel onExcelCargado={subirMedidores} />;
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="font-bold text-2xl">Medidores</h2>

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

          <Tooltip>
            <TooltipTrigger>
              <CloudUploadIcon
                className="cursor-pointer"
                onClick={eliminarMedidores}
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
            <TableHead>Medidor</TableHead>
            <TableHead>RPE</TableHead>
            <TableHead>Área</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Dias restantes</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {medidores.length == 0 && (
            <TableRow className="bg-white">
              <TableCell colSpan={5} className="text-center">
                No hay medidores con estos filtros
              </TableCell>
            </TableRow>
          )}

          {medidores.map((medidor) => (
            <TableRow
              key={medidor.nummedidor}
              className={`${estiloFondoFila[medidor.estado]}`}
            >
              <TableCell>{medidor.nummedidor}</TableCell>
              <TableCell>{medidor.rpe}</TableCell>
              <TableCell>{medidor.nombre_area}</TableCell>
              <TableCell>{medidor.fechaultimomovimiento}</TableCell>
              <TableCell>{medidor.dias_restantes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
