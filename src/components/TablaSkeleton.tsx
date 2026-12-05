import { useEffect, useState } from "react";
import Leyenda from "@/components/Leyenda";
import type { ElementoLeyenda } from "@/lib/leyendas";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const RETRASO_MS = 250;
const ANCHOS = ["w-3/4", "w-1/2", "w-2/3", "w-5/6", "w-2/5"];

function useVisibleTrasRetraso() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const temporizador = setTimeout(() => setVisible(true), RETRASO_MS);
    return () => clearTimeout(temporizador);
  }, []);

  return visible;
}

interface PropsTabla {
  columnas: string[];
  filas?: number;
  className?: string;
}

export function TablaSkeleton({ columnas, filas = 8, className }: PropsTabla) {
  const visible = useVisibleTrasRetraso();

  return (
    <Table
      aria-busy="true"
      aria-label="Cargando datos"
      className={cn("transition-opacity", !visible && "opacity-0", className)}
    >
      <TableHeader className="bg-white">
        <TableRow>
          {columnas.map((columna) => (
            <TableHead key={columna}>{columna}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: filas }, (_, fila) => (
          <TableRow key={fila} className="bg-white hover:bg-white">
            {columnas.map((columna, i) => (
              <TableCell key={columna}>
                <Skeleton className={cn("h-4 bg-green-100", ANCHOS[(fila + i) % ANCHOS.length])} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

interface PropsModulo {
  titulo: string;
  columnas: string[];
  filtros?: number;
  leyenda?: ElementoLeyenda[];
}

export function ModuloSkeleton({
  titulo,
  columnas,
  filtros = 3,
  leyenda,
}: PropsModulo) {
  const visible = useVisibleTrasRetraso();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{titulo}</h2>

        {leyenda && <Leyenda elementos={leyenda} />}

        <div
          className={cn(
            "flex w-full flex-wrap items-center gap-3 transition-opacity sm:w-auto",
            !visible && "opacity-0",
          )}
        >
          <p className="font-bold">Filtros</p>
          {Array.from({ length: filtros }, (_, i) => (
            <Skeleton key={i} className="h-8 w-36 bg-green-100" />
          ))}
        </div>
      </div>

      <TablaSkeleton columnas={columnas} className="mt-5" />
    </div>
  );
}
