import { useEffect, useState, type FormEvent } from "react";
import { format } from "date-fns";
import {
  Copy,
  KeyRound,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserPlus,
} from "lucide-react";
import {
  cambiarAdmin,
  crearSupervisor,
  eliminarSupervisor,
  listarSupervisores,
} from "@/api/supervisores";
import { Badge } from "@/components/ui/badge";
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
import { TablaSkeleton } from "@/components/TablaSkeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { generarContrasenaTemporal, MINIMO_CONTRASENA } from "@/lib/contrasena";
import type { Usuario } from "@/types/auth";

function ordenarPorNombre(lista: Usuario[]) {
  return [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export default function Supervisores() {
  const [supervisores, setSupervisores] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [porConfirmar, setPorConfirmar] = useState<Usuario | null>(null);
  const [porEliminar, setPorEliminar] = useState<Usuario | null>(null);
  const { usuario } = useAuth();

  useEffect(() => {
    let cancelado = false;

    listarSupervisores()
      .then((lista) => {
        if (!cancelado) setSupervisores(ordenarPorNombre(lista));
      })
      .catch((err: Error) => {
        if (!cancelado) setError(err.message);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  function agregar(nuevo: Usuario) {
    setSupervisores((prev) => ordenarPorNombre([...prev, nuevo]));
  }

  function quitar(id: number) {
    setSupervisores((prev) => prev.filter((s) => s.id !== id));
  }

  function reemplazar(actualizado: Usuario) {
    setSupervisores((prev) =>
      prev.map((s) => (s.id === actualizado.id ? actualizado : s)),
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Supervisores</h2>
        <Button
          onClick={() => setDialogoAbierto(true)}
          className="bg-green-600 text-white hover:bg-green-700"
        >
          <UserPlus />
          Nuevo supervisor
        </Button>
      </div>

      {cargando ? (
        <TablaSkeleton
          columnas={["Nombre", "Correo", "Estado", "Administrador", "Alta", "Acciones"]}
          filas={4}
          className="mt-5"
        />
      ) : error ? (
        <p className="mt-5 text-red-600">{error}</p>
      ) : (
        <Table className="mt-5">
          <TableHeader className="bg-white">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Correo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Administrador</TableHead>
              <TableHead>Alta</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {supervisores.length === 0 && (
              <TableRow className="bg-white">
                <TableCell colSpan={6} className="text-center">
                  Aún no hay supervisores registrados
                </TableCell>
              </TableRow>
            )}

            {supervisores.map((s) => (
              <TableRow key={s.id} className="bg-white">
                <TableCell className="font-medium">{s.nombre}</TableCell>
                <TableCell>{s.correo}</TableCell>
                <TableCell>
                  {!s.activo ? (
                    <Badge variant="destructive">Inactivo</Badge>
                  ) : s.debe_cambiar_contrasena ? (
                    <Badge className="bg-orange-100 text-orange-800">
                      Contraseña temporal
                    </Badge>
                  ) : (
                    <Badge className="bg-green-100 text-green-800">
                      Activo
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {s.es_admin ? (
                    <Badge className="bg-blue-100 text-blue-800">Sí</Badge>
                  ) : (
                    <span className="text-muted-foreground">No</span>
                  )}
                </TableCell>
                <TableCell>
                  {format(new Date(s.creado_en), "dd/MM/yyyy")}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    {s.es_admin ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPorConfirmar(s)}
                        disabled={s.id === usuario?.id}
                        title={
                          s.id === usuario?.id
                            ? "No puedes quitarte el administrador a ti mismo"
                            : undefined
                        }
                      >
                        <ShieldOff />
                        Quitar administrador
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPorConfirmar(s)}
                      >
                        <ShieldCheck />
                        Hacer administrador
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPorEliminar(s)}
                      disabled={s.id === usuario?.id}
                      title={
                        s.id === usuario?.id
                          ? "No puedes eliminarte a ti mismo"
                          : undefined
                      }
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 />
                      Eliminar
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <DialogoNuevoSupervisor
        abierto={dialogoAbierto}
        onCerrar={() => setDialogoAbierto(false)}
        onCreado={agregar}
      />

      <DialogoConfirmarAdmin
        supervisor={porConfirmar}
        onCerrar={() => setPorConfirmar(null)}
        onActualizado={reemplazar}
      />

      <DialogoEliminarSupervisor
        supervisor={porEliminar}
        onCerrar={() => setPorEliminar(null)}
        onEliminado={quitar}
      />
    </div>
  );
}

interface PropsConfirmarAdmin {
  supervisor: Usuario | null;
  onCerrar: () => void;
  onActualizado: (supervisor: Usuario) => void;
}

function DialogoConfirmarAdmin({
  supervisor,
  onCerrar,
  onActualizado,
}: PropsConfirmarAdmin) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrado, setMostrado] = useState<Usuario | null>(supervisor);

  if (supervisor && supervisor !== mostrado) setMostrado(supervisor);

  const quitar = mostrado?.es_admin ?? false;

  function cerrar() {
    if (enviando) return;
    setError(null);
    onCerrar();
  }

  async function confirmar() {
    if (!mostrado) return;
    setError(null);
    setEnviando(true);

    try {
      onActualizado(await cambiarAdmin(mostrado.id, !quitar));
      onCerrar();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar el administrador.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog
      open={supervisor !== null}
      onOpenChange={(abrir) => !abrir && cerrar()}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {quitar ? "Quitar administrador" : "Hacer administrador"}
          </DialogTitle>
          <DialogDescription>
            {quitar ? (
              <>
                <strong>{mostrado?.nombre}</strong> dejará de poder crear
                supervisores, cambiar administradores y ver el monitoreo.
                Seguirá siendo supervisor.
              </>
            ) : (
              <>
                <strong>{mostrado?.nombre}</strong> podrá crear supervisores,
                cambiar administradores y ver el monitoreo. Seguirá apareciendo
                como supervisor.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <p>¿Deseas continuar?</p>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={cerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            onClick={confirmar}
            disabled={enviando}
            className={
              quitar
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-green-600 text-white hover:bg-green-700"
            }
          >
            {enviando && <Spinner />}
            {enviando
              ? "Guardando..."
              : quitar
                ? "Quitar administrador"
                : "Hacer administrador"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface PropsEliminar {
  supervisor: Usuario | null;
  onCerrar: () => void;
  onEliminado: (id: number) => void;
}

function DialogoEliminarSupervisor({
  supervisor,
  onCerrar,
  onEliminado,
}: PropsEliminar) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mostrado, setMostrado] = useState<Usuario | null>(supervisor);

  if (supervisor && supervisor !== mostrado) setMostrado(supervisor);

  function cerrar() {
    if (enviando) return;
    setError(null);
    onCerrar();
  }

  async function confirmar() {
    if (!mostrado) return;
    setError(null);
    setEnviando(true);

    try {
      await eliminarSupervisor(mostrado.id);
      onEliminado(mostrado.id);
      onCerrar();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el supervisor.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Dialog
      open={supervisor !== null}
      onOpenChange={(abrir) => !abrir && cerrar()}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar supervisor</DialogTitle>
          <DialogDescription>
            <strong>{mostrado?.nombre}</strong> ({mostrado?.correo}) ya no podrá
            iniciar sesión y dejará de aparecer en la lista.
          </DialogDescription>
        </DialogHeader>

        <p>
          ¿Deseas eliminarlo? Esta acción no se puede deshacer desde la página.
        </p>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <DialogFooter>
          <Button variant="outline" onClick={cerrar} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            onClick={confirmar}
            disabled={enviando}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {enviando && <Spinner />}
            {enviando ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface PropsDialogo {
  abierto: boolean;
  onCerrar: () => void;
  onCreado: (supervisor: Usuario) => void;
}

function DialogoNuevoSupervisor({ abierto, onCerrar, onCreado }: PropsDialogo) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState(() =>
    generarContrasenaTemporal(),
  );
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creado, setCreado] = useState<{
    correo: string;
    contrasena: string;
  } | null>(null);
  const [copiado, setCopiado] = useState(false);

  function reiniciar() {
    setNombre("");
    setCorreo("");
    setContrasena(generarContrasenaTemporal());
    setError(null);
    setCreado(null);
    setCopiado(false);
  }

  function cerrar() {
    if (enviando) return;
    onCerrar();
    reiniciar();
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (contrasena.length < MINIMO_CONTRASENA) {
      setError(
        `La contraseña debe tener al menos ${MINIMO_CONTRASENA} caracteres.`,
      );
      return;
    }

    setError(null);
    setEnviando(true);

    try {
      const nuevo = await crearSupervisor({
        nombre: nombre.trim(),
        correo: correo.trim(),
        contrasena,
      });
      onCreado(nuevo);
      setCreado({ correo: nuevo.correo, contrasena });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo crear el supervisor.",
      );
    } finally {
      setEnviando(false);
    }
  }

  async function copiarCredenciales() {
    if (!creado) return;
    try {
      await navigator.clipboard.writeText(
        `Correo: ${creado.correo}\nContraseña temporal: ${creado.contrasena}`,
      );
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  const completo =
    nombre.trim() !== "" && correo.trim() !== "" && contrasena !== "";

  return (
    <Dialog open={abierto} onOpenChange={(abrir) => !abrir && cerrar()}>
      <DialogContent>
        {creado ? (
          <>
            <DialogHeader>
              <DialogTitle>Supervisor creado</DialogTitle>
              <DialogDescription>
                Comparte estas credenciales con el supervisor. Deberá cambiar la
                contraseña en su primer inicio de sesión.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-1 rounded-lg bg-muted p-3 font-mono text-sm">
              <span>Correo: {creado.correo}</span>
              <span>Contraseña temporal: {creado.contrasena}</span>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={copiarCredenciales}>
                <Copy />
                {copiado ? "Copiado" : "Copiar"}
              </Button>
              <Button
                onClick={cerrar}
                className="bg-green-600 text-white hover:bg-green-700"
              >
                Listo
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={enviar} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Nuevo supervisor</DialogTitle>
              <DialogDescription>
                Se le asignará una contraseña temporal que deberá cambiar al
                entrar.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-1.5">
              <label htmlFor="sup-nombre" className="font-medium">
                Nombre
              </label>
              <Input
                id="sup-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. JUAN PÉREZ LÓPEZ"
                className="uppercase"
                disabled={enviando}
                required
              />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="sup-correo" className="font-medium">
                Correo
              </label>
              <Input
                id="sup-correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                disabled={enviando}
                required
              />
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="sup-contrasena" className="font-medium">
                Contraseña temporal
              </label>
              <div className="flex gap-2">
                <Input
                  id="sup-contrasena"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  className="font-mono"
                  autoComplete="off"
                  disabled={enviando}
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setContrasena(generarContrasenaTemporal())}
                  disabled={enviando}
                  aria-label="Generar otra contraseña"
                  title="Generar otra contraseña"
                >
                  <KeyRound />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Mínimo {MINIMO_CONTRASENA} caracteres. Puedes editarla o generar
                otra.
              </p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={cerrar}
                disabled={enviando}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!completo || enviando}
                className="bg-green-600 text-white hover:bg-green-700"
              >
                {enviando && <Spinner />}
                {enviando ? "Creando..." : "Crear supervisor"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
