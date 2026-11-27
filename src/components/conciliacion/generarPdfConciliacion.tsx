import { pdf } from "@react-pdf/renderer";
import ConciliacionPdf, {
  type DatosConciliacion,
} from "@/components/conciliacion/ConciliacionPdf";

export async function generarPdfConciliacion(
  datos: DatosConciliacion,
): Promise<Blob> {
  return pdf(<ConciliacionPdf {...datos} />).toBlob();
}
