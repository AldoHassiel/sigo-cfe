import ModuloCard from "./ModuloCard";
import type { Modulo } from "@/modulos/catalogo";

interface Props {
  modulos: Modulo[];
  onAbrir: (id: string) => void;
}

export default function Modulos({ modulos, onAbrir }: Props) {
  return (
    <div className="flex flex-wrap gap-4">
      {modulos.map((m) => (
        <ModuloCard
          key={m.id}
          titulo={m.titulo}
          Icono={m.Icono}
          onClick={() => onAbrir(m.id)}
        />
      ))}
    </div>
  );
}
