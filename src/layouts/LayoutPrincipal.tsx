import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  children: ReactNode;
}

export default function LayoutPrincipal({ children }: Props) {
  const { usuario, cerrarSesion } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex items-center justify-between gap-3 bg-green-700 p-4 text-white sm:pl-6">
        <span className="text-lg font-bold sm:text-2xl">
          Sistema Integral de Gestión Comercial CFE
        </span>

        {usuario && (
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span className="max-w-32 truncate text-sm font-medium sm:max-w-none sm:text-base">
              {usuario.nombre}
            </span>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={cerrarSesion}
                    aria-label="Cerrar sesión"
                    className="text-white hover:bg-green-800 hover:text-white"
                  />
                }
              >
                <LogOut />
              </TooltipTrigger>
              <TooltipContent>
                <p>Cerrar sesión</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </header>
      <main className="p-3 sm:p-6">{children}</main>
    </div>
  );
}
