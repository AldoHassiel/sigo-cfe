import { pdf } from "@react-pdf/renderer";
import ConciliacionPdf, {
  type DatosConciliacion,
} from "@/components/conciliacion/ConciliacionPdf";

// Este archivo solo se carga cuando se genera el PDF (import dinámico),
// así @react-pdf/renderer no hace más pesada la carga inicial de la app.
export async function generarPdfConciliacion(
  datos: DatosConciliacion,
): Promise<Blob> {
  return pdf(<ConciliacionPdf {...datos} />).toBlob();
}
