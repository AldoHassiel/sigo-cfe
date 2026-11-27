import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  fechaDeHoy,
  formatearFecha,
  resumenPendientes,
  situacionSello,
} from "@/lib/conciliacion";
import type { Sello } from "@/types/sellos";

// Formato de la hoja "CONCILIACIÓN S" del Excel, replicado con React PDF.

// Desactiva la división de palabras con guion (ej. "SEL-LO"):
// si un texto no cabe, pasa completo al siguiente renglón.
Font.registerHyphenationCallback((palabra) => [palabra]);

export interface DatosConciliacion {
  rpe: string;
  nombreTrabajador: string;
  supervisor: string;
  sellos: Sello[];
}

const MICRONEGOCIO = "GESCOM";
const PERIODO_INICIO = "01/01/2015";
// El formato del Excel tiene 54 renglones; se rellenan con renglones vacíos
const FILAS_MINIMAS = 54;

// Anchos de columna en puntos (la tabla mide 502 pt en carta vertical)
const ANCHO = {
  numSello: 66,
  codigo: 52,
  area: 24,
  ultimoMov: 11,
  proximoMov: 7,
  rpeSituacion: 24,
  rpe: 24,
  fecha: 78,
  dias: 48,
  situacion: 45,
  seguimiento: 63,
  sello: 22,
  tipo: 38,
};
const ANCHO_SITUACION =
  ANCHO.area + ANCHO.ultimoMov + ANCHO.proximoMov + ANCHO.rpeSituacion;

const GRIS_ENCABEZADO = "#bfbfbf";
const GRIS_DATO = "#d9d9d9";
const AMARILLO = "#ffff00";

const s = StyleSheet.create({
  pagina: {
    paddingTop: 48,
    paddingBottom: 36,
    paddingHorizontal: 55,
    fontFamily: "Helvetica",
    fontSize: 6.5,
  },
  titulo: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    textAlign: "center",
    marginBottom: 10,
  },
  fila: { flexDirection: "row", alignItems: "flex-end", marginBottom: 5 },
  etiqueta: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.5,
    textAlign: "right",
  },
  subrayado: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.5,
    textAlign: "center",
    borderBottomWidth: 0.75,
    paddingBottom: 1,
  },
  nombreTrabajador: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    textAlign: "center",
    borderBottomWidth: 0.75,
    paddingBottom: 1,
  },
  cajaRpe: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    textAlign: "center",
    backgroundColor: AMARILLO,
    borderWidth: 0.75,
    paddingVertical: 1,
  },
  tabla: {
    marginTop: 6,
    borderLeftWidth: 0.75,
    borderTopWidth: 0.75,
  },
  filaTabla: { flexDirection: "row" },
  celdaEncabezado: {
    height: 16,
    backgroundColor: GRIS_ENCABEZADO,
    borderRightWidth: 0.75,
    borderBottomWidth: 0.75,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  textoEncabezado: {
    fontFamily: "Helvetica-Bold",
    fontSize: 5.6,
    textAlign: "center",
  },
  celda: {
    height: 9.6,
    borderRightWidth: 0.5,
    borderBottomWidth: 0.5,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  texto: { fontFamily: "Helvetica-Bold", fontSize: 6, textAlign: "center" },
  textoNumSello: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.2,
    textAlign: "center",
  },
  firmas: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingHorizontal: 10,
  },
  firma: { width: 185, alignItems: "center" },
  lineaFirma: { width: "100%", borderTopWidth: 0.75, marginBottom: 2 },
  textoFirma: { fontFamily: "Helvetica-Bold", fontSize: 6.5 },
});

interface PropsCelda {
  ancho: number;
  texto?: string | number;
  conDato: boolean;
  // "numSello" usa letra más grande para el número de sello
  variante?: "numSello";
}

function Celda({ ancho, texto = "", conDato, variante }: PropsCelda) {
  const estiloTexto = variante === "numSello" ? s.textoNumSello : s.texto;

  return (
    <View
      style={[
        s.celda,
        { width: ancho },
        conDato ? { backgroundColor: GRIS_DATO } : {},
      ]}
    >
      <Text style={estiloTexto}>{texto}</Text>
    </View>
  );
}

function Encabezado({ ancho, texto }: { ancho: number; texto: string }) {
  return (
    <View style={[s.celdaEncabezado, { width: ancho }]}>
      <Text style={s.textoEncabezado}>{texto}</Text>
    </View>
  );
}

function FilaSello({ sello }: { sello: Sello | null }) {
  const conDato = sello !== null;

  return (
    <View style={s.filaTabla} wrap={false}>
      <Celda
        ancho={ANCHO.numSello}
        texto={sello?.numsello}
        conDato={conDato}
        variante="numSello"
      />
      <Celda ancho={ANCHO.codigo} texto={sello?.codigosello} conDato={conDato} />
      <Celda ancho={ANCHO.area} texto={sello?.cvearea} conDato={conDato} />
      <Celda
        ancho={ANCHO.ultimoMov}
        texto={sello?.ultimomovimiento.trim()}
        conDato={conDato}
      />
      <Celda
        ancho={ANCHO.proximoMov}
        texto={sello?.proximomovimiento.trim()}
        conDato={conDato}
      />
      <Celda ancho={ANCHO.rpeSituacion} texto={sello?.rpe} conDato={conDato} />
      <Celda ancho={ANCHO.rpe} texto={sello?.rpesimed} conDato={conDato} />
      <Celda
        ancho={ANCHO.fecha}
        texto={sello ? formatearFecha(sello.fechaultimomovimiento) : ""}
        conDato={conDato}
      />
      <Celda
        ancho={ANCHO.dias}
        texto={sello?.dias_con_sello}
        conDato={conDato}
      />
      <Celda
        ancho={ANCHO.situacion}
        texto={sello ? situacionSello(sello) : ""}
        conDato={conDato}
      />
      <Celda
        ancho={ANCHO.seguimiento}
        texto={sello?.cveareasimed}
        conDato={conDato}
      />
      <Celda ancho={ANCHO.sello} texto={sello?.sello} conDato={conDato} />
      <Celda
        ancho={ANCHO.tipo}
        texto={sello?.tipo}
        conDato={false}
      />
    </View>
  );
}

export default function ConciliacionPdf({
  rpe,
  nombreTrabajador,
  supervisor,
  sellos,
}: DatosConciliacion) {
  const filas: (Sello | null)[] = [...sellos];
  while (filas.length < FILAS_MINIMAS) filas.push(null);

  return (
    <Document
      title={`Conciliación de sellos ${rpe}`}
      author="SIGO CFE"
      subject="Conciliación físico-documental de sellos"
    >
      <Page size="LETTER" style={s.pagina}>
        <Text style={s.titulo}>
          CONCILIACION FISICA-DOCUMENTAL DE SELLOS ENTREGADOS PARA SU
          INSTALACION
        </Text>

        {/* Micronegocio y supervisor */}
        <View style={s.fila}>
          <Text style={[s.etiqueta, { width: 92 }]}>MICRONEGOCIO :</Text>
          <Text style={[s.subrayado, { width: 42, marginLeft: 48 }]}>
            {MICRONEGOCIO}
          </Text>
          <Text style={[s.subrayado, { width: 240, marginLeft: 24 }]}>
            {supervisor}
          </Text>
        </View>

        {/* Periodo y fecha de elaboración */}
        <View style={s.fila}>
          <Text style={[s.etiqueta, { width: 140 }]}>
            PERIODO COMPRENDIDO :
          </Text>
          <Text style={[s.subrayado, { width: 40, marginLeft: 5 }]}>
            {PERIODO_INICIO}
          </Text>
          <Text style={[s.etiqueta, { width: 114 }]}>FECHA ELABORACION:</Text>
          <Text style={[s.subrayado, { width: 42, marginLeft: 32 }]}>
            {fechaDeHoy()}
          </Text>
        </View>

        {/* Trabajador */}
        <View style={[s.fila, { marginTop: 4, marginBottom: 2 }]}>
          <Text style={[s.etiqueta, { width: 200 }]}>TRABAJADOR :</Text>
          <Text style={[s.nombreTrabajador, { width: 240, marginLeft: 6 }]}>
            {nombreTrabajador}
          </Text>
        </View>

        {/* RPE resaltado */}
        <View style={[s.fila, { marginBottom: 2 }]}>
          <Text style={[s.etiqueta, { width: 200 }]}>RPE:</Text>
          <Text style={[s.cajaRpe, { width: 240, marginLeft: 6 }]}>{rpe}</Text>
        </View>

        {/* Pendientes según SIMED */}
        <View style={[s.fila, { alignItems: "center" }]}>
          <Text style={[s.etiqueta, { width: 115, textAlign: "center" }]}>
            SELLOS PENDIENTES DE INSTALAR SEGÚN SIMED
          </Text>
          <Text style={[s.etiqueta, { marginLeft: 32, textAlign: "left" }]}>
            {resumenPendientes(sellos)}
          </Text>
        </View>

        {/* Tabla */}
        <View style={s.tabla}>
          <View style={s.filaTabla} fixed>
            <Encabezado ancho={ANCHO.numSello} texto="NUM  DE SELLO" />
            <Encabezado ancho={ANCHO.codigo} texto="CÓDIGO DE SELLO" />
            <Encabezado ancho={ANCHO_SITUACION} texto="SITUACIÓN DEL SELLO" />
            <Encabezado ancho={ANCHO.rpe} texto="RPE" />
            <Encabezado ancho={ANCHO.fecha} texto="FECHA ÚLTIMO MOVIMIENTO" />
            <Encabezado ancho={ANCHO.dias} texto="DÍAS CON SELLO" />
            <Encabezado ancho={ANCHO.situacion} texto={"EN TIEMPO /\nVENCIDO"} />
            <Encabezado ancho={ANCHO.seguimiento} texto="SEGUIMIENTO" />
            <Encabezado ancho={ANCHO.sello} texto="SELLO" />
            <Encabezado ancho={ANCHO.tipo} texto="TIPO" />
          </View>

          {filas.map((sello, indice) => (
            <FilaSello key={sello?.numsello ?? `vacia-${indice}`} sello={sello} />
          ))}
        </View>

        {/* Firmas */}
        <View style={s.firmas} wrap={false}>
          <View style={s.firma}>
            <View style={s.lineaFirma} />
            <Text style={s.textoFirma}>{supervisor}</Text>
            <Text style={s.textoFirma}>SUPERVISOR DE ZONA</Text>
          </View>
          <View style={s.firma}>
            <View style={s.lineaFirma} />
            <Text style={s.textoFirma}>{nombreTrabajador}</Text>
            <Text style={s.textoFirma}>COLABORADOR</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
