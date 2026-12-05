import { useState, type FormEvent, type ReactNode } from "react";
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
import { MINIMO_CONTRASENA, validarContrasenaNueva } from "@/lib/contrasena";

const ETIQUETA_ROL = { admin: "Administrador", supervisor: "Supervisor" };

export default function Perfil() {
  const { usuario } = useAuth();
  if (!usuario) return null;

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-2xl font-bold">Mi perfil</h2>
        <span className="text-muted-foreground">
          {usuario.nombre} · {usuario.correo} · {ETIQUETA_ROL[usuario.rol]}
          {usuario.rol === "supervisor" && usuario.es_admin && " · Administrador"}
        </span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <FormularioNombre />
        <FormularioCorreo />
        <FormularioContrasena />
      </div>
    </div>
  );
}

function useEnvio() {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  async function ejecutar(accion: () => Promise<void>, mensajeExito: string) {
    setError(null);
    setExito(null);
    setEnviando(true);
    try {
      await accion();
      setExito(mensajeExito);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    } finally {
      setEnviando(false);
    }
  }

  return { enviando, error, exito, setError, ejecutar };
}

interface PropsTarjeta {
  titulo: string;
  descripcion: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  enviando: boolean;
  deshabilitado: boolean;
  error: string | null;
  exito: string | null;
  children: ReactNode;
}

function TarjetaFormulario({
  titulo,
  descripcion,
  onSubmit,
  enviando,
  deshabilitado,
  error,
  exito,
  children,
}: PropsTarjeta) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        <CardDescription>{descripcion}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4">
          {children}

          {error && <p className="text-sm text-red-600">{error}</p>}
          {exito && <p className="text-sm text-green-700">{exito}</p>}

          <Button
            type="submit"
            disabled={deshabilitado || enviando}
            className="justify-self-end bg-green-600 text-white hover:bg-green-700"
          >
            {enviando && <Spinner />}
            {enviando ? "Guardando..." : "Guardar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

interface PropsCampo {
  id: string;
  etiqueta: string;
  ayuda?: string;
  children: ReactNode;
}

function Campo({ id, etiqueta, ayuda, children }: PropsCampo) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-medium">
        {etiqueta}
      </label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground">{ayuda}</p>}
    </div>
  );
}

function FormularioNombre() {
  const { usuario, cambiarNombre } = useAuth();
  const [nombre, setNombre] = useState(usuario?.nombre ?? "");
  const { enviando, error, exito, ejecutar } = useEnvio();

  const limpio = nombre.trim();
  const sinCambios = limpio.toUpperCase() === usuario?.nombre;

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    ejecutar(() => cambiarNombre(limpio), "Nombre actualizado.");
  }

  return (
    <TarjetaFormulario
      titulo="Nombre"
      descripcion="Así aparece en el encabezado y en los reportes."
      onSubmit={enviar}
      enviando={enviando}
      deshabilitado={limpio === "" || sinCambios}
      error={error}
      exito={exito}
    >
      <Campo id="perfil-nombre" etiqueta="Nombre completo">
        <Input
          id="perfil-nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="uppercase"
          disabled={enviando}
          required
        />
      </Campo>
    </TarjetaFormulario>
  );
}

function FormularioCorreo() {
  const { usuario, cambiarCorreo } = useAuth();
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const { enviando, error, exito, ejecutar } = useEnvio();

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    ejecutar(async () => {
      await cambiarCorreo(correo.trim(), contrasena);
      setCorreo("");
      setContrasena("");
    }, "Correo actualizado. Úsalo la próxima vez que inicies sesión.");
  }

  return (
    <TarjetaFormulario
      titulo="Correo"
      descripcion={`Actual: ${usuario?.correo ?? ""}`}
      onSubmit={enviar}
      enviando={enviando}
      deshabilitado={correo.trim() === "" || contrasena === ""}
      error={error}
      exito={exito}
    >
      <Campo id="perfil-correo" etiqueta="Correo nuevo">
        <Input
          id="perfil-correo"
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          disabled={enviando}
          required
        />
      </Campo>
      <Campo
        id="perfil-correo-contrasena"
        etiqueta="Contraseña actual"
        ayuda="Para confirmar que eres tú."
      >
        <Input
          id="perfil-correo-contrasena"
          type="password"
          autoComplete="current-password"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          disabled={enviando}
          required
        />
      </Campo>
    </TarjetaFormulario>
  );
}

function FormularioContrasena() {
  const { cambiarContrasena } = useAuth();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const { enviando, error, exito, setError, ejecutar } = useEnvio();

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const problema = validarContrasenaNueva(actual, nueva, confirmacion);
    if (problema) {
      setError(problema);
      return;
    }

    ejecutar(async () => {
      await cambiarContrasena(actual, nueva);
      setActual("");
      setNueva("");
      setConfirmacion("");
    }, "Contraseña actualizada.");
  }

  return (
    <TarjetaFormulario
      titulo="Contraseña"
      descripcion="Usa una contraseña que no uses en otros sitios."
      onSubmit={enviar}
      enviando={enviando}
      deshabilitado={actual === "" || nueva === "" || confirmacion === ""}
      error={error}
      exito={exito}
    >
      <Campo id="perfil-actual" etiqueta="Contraseña actual">
        <Input
          id="perfil-actual"
          type="password"
          autoComplete="current-password"
          value={actual}
          onChange={(e) => setActual(e.target.value)}
          disabled={enviando}
          required
        />
      </Campo>
      <Campo
        id="perfil-nueva"
        etiqueta="Contraseña nueva"
        ayuda={`Mínimo ${MINIMO_CONTRASENA} caracteres.`}
      >
        <Input
          id="perfil-nueva"
          type="password"
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          disabled={enviando}
          required
        />
      </Campo>
      <Campo id="perfil-confirmacion" etiqueta="Confirma la contraseña nueva">
        <Input
          id="perfil-confirmacion"
          type="password"
          autoComplete="new-password"
          value={confirmacion}
          onChange={(e) => setConfirmacion(e.target.value)}
          disabled={enviando}
          required
        />
      </Campo>
    </TarjetaFormulario>
  );
}
