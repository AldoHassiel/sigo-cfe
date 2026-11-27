import { useState, type FormEvent } from "react";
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
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/useAuth";
import {
  MINIMO_CONTRASENA as MINIMO,
  validarContrasenaNueva,
} from "@/lib/contrasena";

export default function DialogoCambioContrasena() {
  const { usuario, cambiarContrasena, cerrarSesion } = useAuth();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abierto = usuario?.debe_cambiar_contrasena ?? false;

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const problema = validarContrasenaNueva(actual, nueva, confirmacion);
    if (problema) {
      setError(problema);
      return;
    }

    setError(null);
    setEnviando(true);

    try {
      await cambiarContrasena(actual, nueva);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cambiar la contraseña.",
      );
    } finally {
      setEnviando(false);
    }
  }

  const completo = actual !== "" && nueva !== "" && confirmacion !== "";

  return (
    <Dialog open={abierto} onOpenChange={() => {}}>
      <DialogContent showCloseButton={false}>
        <form onSubmit={enviar} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Cambia tu contraseña</DialogTitle>
            <DialogDescription>
              Es tu primer inicio de sesión. Por seguridad, reemplaza la
              contraseña temporal que te asignaron antes de continuar.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-1.5">
            <label htmlFor="contrasena-actual" className="font-medium">
              Contraseña temporal
            </label>
            <Input
              id="contrasena-actual"
              type="password"
              autoComplete="current-password"
              value={actual}
              onChange={(e) => setActual(e.target.value)}
              disabled={enviando}
              required
            />
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="contrasena-nueva" className="font-medium">
              Contraseña nueva
            </label>
            <Input
              id="contrasena-nueva"
              type="password"
              autoComplete="new-password"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
              disabled={enviando}
              required
            />
            <p className="text-xs text-muted-foreground">
              Mínimo {MINIMO} caracteres.
            </p>
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="contrasena-confirmacion" className="font-medium">
              Confirma la contraseña nueva
            </label>
            <Input
              id="contrasena-confirmacion"
              type="password"
              autoComplete="new-password"
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              disabled={enviando}
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={cerrarSesion}
              disabled={enviando}
            >
              Cerrar sesión
            </Button>
            <Button
              type="submit"
              disabled={!completo || enviando}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              {enviando && <Spinner />}
              {enviando ? "Guardando..." : "Guardar contraseña"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
