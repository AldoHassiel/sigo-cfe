import LayoutPrincipal from "./layouts/LayoutPrincipal";
import ContenedorTabs from "./components/ContenedorTabs";
import TarjetaLogin from "./components/auth/TarjetaLogin";
import DialogoCambioContrasena from "./components/auth/DialogoCambioContrasena";
import AuthProvider from "./context/AuthProvider";
import CatalogosProvider from "./context/CatalogosProvider";
import { Spinner } from "./components/ui/spinner";
import { useAuth } from "./hooks/useAuth";

function Contenido() {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return (
      <div className="grid min-h-[calc(100vh-10rem)] place-items-center">
        <Spinner className="size-8 text-green-600" />
      </div>
    );
  }

  if (!usuario) return <TarjetaLogin />;

  return (
    <CatalogosProvider habilitado={!usuario.debe_cambiar_contrasena}>
      <ContenedorTabs
        key={usuario.debe_cambiar_contrasena ? "pendiente" : "lista"}
      />
      <DialogoCambioContrasena />
    </CatalogosProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <LayoutPrincipal>
        <Contenido />
      </LayoutPrincipal>
    </AuthProvider>
  );
}

export default App;
