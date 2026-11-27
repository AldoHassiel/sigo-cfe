import { X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Modulos from "./Modulos";
import { modulosPara } from "@/modulos/catalogo";
import { useAuth } from "@/hooks/useAuth";
import { useTabs, ID_MODULOS } from "@/hooks/useTabs";

const ESTILO_PANEL = "bg-gray-200/90 p-3 sm:p-6 rounded-b-md rounded-tr-md";

export default function ContenedorTabs() {
  const { usuario } = useAuth();
  const modulos = modulosPara(usuario!.rol);
  const { abiertas, activa, abrir, cerrar, setActiva } = useTabs(modulos);

  return (
    <Tabs
      value={activa}
      onValueChange={(valor) => setActiva(String(valor))}
      className="w-full gap-0"
    >
      <TabsList className="bg-transparent p-0 rounded-none gap-0.5 max-w-full flex-wrap justify-start group-data-horizontal/tabs:h-auto *:min-h-8">
        <TabsTrigger
          value={ID_MODULOS}
          className="rounded-none rounded-t-md border-0 px-4 bg-gray-200 data-active:bg-gray-300 data-active:shadow-none!"
        >
          Módulos
        </TabsTrigger>

        {abiertas.map((id) => {
          const modulo = modulos.find((m) => m.id === id)!;
          return (
            <TabsTrigger key={id} value={id}>
              {modulo.titulo}
              <span
                role="button"
                aria-label={`Cerrar ${modulo.titulo}`}
                className="rounded p-0.5 hover:bg-gray-300"
                onClick={(e) => {
                  e.stopPropagation();
                  cerrar(id);
                }}
              >
                <X className="size-3" />
              </span>
            </TabsTrigger>
          );
        })}
      </TabsList>

      <TabsContent value={ID_MODULOS} keepMounted className={ESTILO_PANEL}>
        <Modulos modulos={modulos} onAbrir={abrir} />
      </TabsContent>

      {abiertas.map((id) => {
        const { componente: Vista } = modulos.find((m) => m.id === id)!;
        return (
          <TabsContent key={id} value={id} keepMounted className={ESTILO_PANEL}>
            <Vista />
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
