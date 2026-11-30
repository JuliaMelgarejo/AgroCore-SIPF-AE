"use client";

/** CUU38: delimitar un polígono dibujándolo o importándolo, con la validación RN21 en vivo. */
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Check, Eraser, FileUp, Minus, TriangleAlert, Undo2 } from "lucide-react";
import { proveedorMapas } from "@/adaptadores/proveedor-mapas";
import { Mensaje, tarjetaClase } from "@/components/comunes/formulario";
import { Button } from "@/components/ui/button";
import { areaHa, poligonosDeKml, validarPoligono, type LngLat } from "@/dominio/poligono";
import { cn } from "@/lib/utils";
import { Ventana } from "@/components/campanias/comunes";

const MapaDibujo = dynamic(() => import("./mapa-dibujo"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>,
});

export interface PropsEditor {
  titulo: string;
  instruccion: string;
  nombreContenedor: string | null;
  contenedor: LngLat[] | null;
  vecinos: LngLat[][];
  /** Puntos para centrar el mapa. */
  encuadre: LngLat[];
  ejemplos?: { valido: LngLat[]; invalido: LngLat[] };
  alConfirmar: (anillo: LngLat[]) => void;
  alVolver: () => void;
}

export function EditorPoligono({ titulo, instruccion, nombreContenedor, contenedor, vecinos, encuadre, ejemplos: dibujos, alConfirmar, alVolver }: PropsEditor) {
  // Los dibujos de ejemplo corresponden a los campos de la demostración: en otros no se ofrecen.
  const ejemplos = dibujos && validarPoligono(dibujos.valido, contenedor, vecinos).valido ? dibujos : undefined;
  const [puntos, setPuntos] = useState<LngLat[]>([]);
  const [importando, setImportando] = useState(false);
  const [opciones, setOpciones] = useState<ReturnType<typeof poligonosDeKml>>([]);
  const [errorArchivo, setErrorArchivo] = useState("");
  const [fallo, setFallo] = useState(false);
  const estilo = proveedorMapas.estiloSatelital();
  const sinMapa = !estilo || fallo;

  const v = useMemo(() => validarPoligono(puntos, contenedor, vecinos), [puntos, contenedor, vecinos]);
  const hayPuntos = puntos.length > 0;
  const reglas = [
    { texto: "Polígono cerrado", ok: v.cerrado, pendiente: !hayPuntos, bien: "Se cierra solo desde el tercer vértice.", mal: "Faltan vértices." },
    { texto: "Sin autointersecciones", ok: v.sinAutointersecciones, pendiente: !v.cerrado, bien: "Los lados no se cruzan.", mal: "Dos lados se cruzan: deshacé puntos." },
    { texto: nombreContenedor ? `Dentro ${nombreContenedor.startsWith("el ") ? `del ${nombreContenedor.slice(3)}` : `de ${nombreContenedor}`}` : "Ubicación", ok: v.contenido, pendiente: !hayPuntos, bien: contenedor ? "Todo queda adentro." : "Un establecimiento no tiene contenedor.", mal: "Hay vértices o lados afuera." },
    { texto: "Sin superposición con vecinos", ok: v.sinSuperposicion, pendiente: !hayPuntos, bien: "No pisa polígonos registrados.", mal: "Se superpone con un polígono vecino." },
  ];

  const cerrarImportar = () => { setImportando(false); setOpciones([]); setErrorArchivo(""); };
  const usar = (anillo: LngLat[]) => { setPuntos(anillo); cerrarImportar(); };
  const leerArchivo = async (archivo: File | undefined) => {
    setOpciones([]);
    setErrorArchivo("");
    if (!archivo) return;
    if (!/\.kml$/i.test(archivo.name)) return setErrorArchivo("Por ahora la demostración solo lee KML. KMZ y SHP todavía no se admiten.");
    if (archivo.size > 2_000_000) return setErrorArchivo("El archivo supera los 2 MB.");
    const encontrados = poligonosDeKml(await archivo.text());
    if (encontrados.length === 0) setErrorArchivo("El archivo no tiene polígonos válidos.");
    else if (encontrados.length === 1) usar(encontrados[0].anillo);
    else setOpciones(encontrados);
  };

  return (
    <div className="flex flex-col gap-4">
      <button type="button" onClick={alVolver} className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start font-semibold text-accion hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />Volver sin guardar
      </button>
      <div className="-mt-2 pr-14">
        <h1 className="text-3xl text-titulo">{titulo}</h1>
        <p className="text-texto-secundario">{instruccion}</p>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-3">
          <div role="toolbar" aria-label="Herramientas de dibujo" className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!hayPuntos} onClick={() => setPuntos((p) => p.slice(0, -1))}><Undo2 aria-hidden="true" />Deshacer punto</Button>
            <Button variant="outline" disabled={!hayPuntos} onClick={() => setPuntos([])}><Eraser aria-hidden="true" />Borrar</Button>
            <Button variant="outline" onClick={() => setImportando(true)}><FileUp aria-hidden="true" />Importar KML</Button>
            {ejemplos && (
              <span className="flex flex-wrap gap-2 rounded-lg border border-dashed border-borde-control p-1">
                <Button variant="ghost" size="sm" onClick={() => setPuntos(ejemplos.valido)}>Demo: dibujo válido</Button>
                <Button variant="ghost" size="sm" onClick={() => setPuntos(ejemplos.invalido)}>Demo: con errores</Button>
              </span>
            )}
          </div>
          <div className="relative h-[60dvh] min-h-[380px] overflow-hidden rounded-3xl bg-bosque shadow-md">
            {sinMapa ? (
              <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-superficie">
                <TriangleAlert aria-hidden="true" className="size-8 text-ambar" />
                <p className="max-w-[46ch]">El mapa satelital no está disponible{estilo ? ": el proveedor no respondió" : ": falta la clave de MapTiler"}. Podés importar el contorno desde un archivo KML y validarlo igual.</p>
                <Button variant="outline" onClick={() => setImportando(true)}>Importar archivo</Button>
              </div>
            ) : (
              <MapaDibujo estilo={estilo} alFallar={() => setFallo(true)} puntos={puntos} contenedor={contenedor} vecinos={vecinos} encuadre={encuadre} valido={v.valido} conError={v.verticesConError} alAgregar={(p) => setPuntos((x) => [...x, p])} />
            )}
          </div>
          <p className="text-[13px] text-texto-secundario">Línea punteada: polígono contenedor. Zonas oscuras: vecinos ya registrados. Los límites de ejemplo no corresponden a parcelas reales.</p>
        </div>

        <div className="flex flex-col gap-4">
          <section aria-labelledby="t-validacion" aria-live="polite" className={cn(tarjetaClase, "flex flex-col gap-3")}>
            <h2 id="t-validacion" className="text-lg text-titulo">Validación (RN21)</h2>
            <ul className="flex flex-col gap-3">
              {reglas.map((r) => (
                <li key={r.texto} className="flex items-start gap-2.5">
                  <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", r.pendiente ? "bg-superficie-hundida text-texto-secundario" : r.ok ? "bg-accion text-superficie" : "bg-error-texto text-superficie")}>
                    {r.pendiente ? <Minus aria-label="Pendiente" className="size-3.5" /> : r.ok ? <Check aria-label="Cumple" className="size-3.5" /> : <TriangleAlert aria-label="No cumple" className="size-3.5" />}
                  </span>
                  <span className="text-sm"><strong className="block">{r.texto}</strong><span className="text-texto-secundario">{r.pendiente ? "Pendiente" : r.ok ? r.bien : r.mal}</span></span>
                </li>
              ))}
            </ul>
          </section>
          <div aria-live="polite" className="rounded-3xl bg-bosque p-5 text-superficie shadow-md">
            <p className="text-sm text-rocio">Superficie</p>
            <p className="text-4xl font-bold tabular-nums text-ambar">{v.cerrado ? areaHa(puntos).toLocaleString("es-AR", { maximumFractionDigits: 0 }) : "—"} ha</p>
            <p className="text-sm text-rocio">{puntos.length} vértices</p>
          </div>
          <Button size="lg" disabled={!v.valido} onClick={() => alConfirmar(puntos)}>Confirmar polígono</Button>
        </div>
      </div>

      {importando && (
        <Ventana titulo="Importar contorno" descripcion="Elegí un archivo KML con uno o más polígonos. El archivo se lee en tu navegador y no se sube a ningún lado." alCerrar={cerrarImportar}>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Archivo KML
            <input type="file" accept=".kml,application/vnd.google-earth.kml+xml" onChange={(e) => leerArchivo(e.target.files?.[0])} className="min-h-12 rounded-lg border border-borde-control p-2 font-normal" />
          </label>
          {errorArchivo && <Mensaje tono="error">{errorArchivo}</Mensaje>}
          {opciones.length > 0 && (
            <div className="flex flex-col gap-2">
              <p>El archivo tiene {opciones.length} polígonos. Elegí cuál usar.</p>
              {opciones.map((o, i) => <Button key={i} variant="outline" onClick={() => usar(o.anillo)}>{o.nombre} · {Math.round(areaHa(o.anillo))} ha</Button>)}
            </div>
          )}
          <Button variant="outline" className="justify-self-end" onClick={cerrarImportar}>Cerrar</Button>
        </Ventana>
      )}
    </div>
  );
}
