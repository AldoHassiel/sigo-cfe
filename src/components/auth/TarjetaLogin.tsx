import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/hooks/useAuth";

export default function TarjetaLogin() {
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      await iniciarSesion(correo.trim(), contrasena);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
      setContrasena("");
      setEnviando(false);
    }
  }

  const puedeEnviar = !enviando && correo.trim() !== "" && contrasena !== "";

  return (
    <div className="grid min-h-[calc(100vh-10rem)] place-items-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Iniciar sesión</CardTitle>
          <CardDescription>
            Ingresa tu correo y contraseña para acceder a los módulos.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={enviar} className="grid gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="login-correo" className="font-medium">
                Correo
              </label>
              <Input
                id="login-correo"
                type="email"
                autoComplete="username"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                disabled={enviando}
                autoFocus
                required
              />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="login-contrasena" className="font-medium">
                Contraseña
              </label>
              <Input
                id="login-contrasena"
                type="password"
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                disabled={enviando}
                required
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button
              type="submit"
              disabled={!puedeEnviar}
              className="w-full bg-green-600 text-white hover:bg-green-700"
            >
              {enviando && <Spinner />}
              {enviando ? "Entrando..." : "Iniciar sesión"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
