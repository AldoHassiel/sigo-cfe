import type { ElementoLeyenda } from "@/lib/leyendas";

export default function Leyenda({ elementos }: { elementos: ElementoLeyenda[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
      {elementos.map(({ color, etiqueta }) => (
        <div key={etiqueta} className="flex items-center gap-1">
          <span className={`block w-3 h-3 rounded-full ${color}`} />
          <span>{etiqueta}</span>
        </div>
      ))}
    </div>
  );
}
