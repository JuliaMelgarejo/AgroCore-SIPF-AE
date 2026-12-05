"use client";

/** CUU28: predicción rápida del plan Plano. */
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { proveedorMapas } from "@/adaptadores/proveedor-mapas";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { ControlDemo } from "@/components/comunes/demo";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Limite } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { CULTIVARES, DENSIDAD, ESPECIES, esEspecie, type Especie } from "@/datos/catalogo-demo";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import { PLANES } from "@/dominio/politica-plan";
import { indiceDelPunto, servicioPrediccionRapida, type FormularioRapida, type ResultadoRapida } from "@/servicios/prediccion-rapida";
import { cn } from "@/lib/utils";
import { ResultadoPrediccion } from "./resultado";

const MapaPunto = dynamic(() => import("./mapa-punto"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>,
});

const VACIO: FormularioRapida = { latitud: "", longitud: "", especie: "", cultivar: "", fecha: "", densidad: "", antecesor: "", precio: "", gastoPct: "", gastoPorTonelada: "", costosDirectos: "", alquiler: "0" };

/** Valores de partida editables por especie, tomados del prototipo. */
const SUPUESTOS_SUGERIDOS: Record<Especie, [string, string, string, string]> = {
  Soja: ["300", "8", "12", "420"], "Maíz": ["175", "10", "15", "690"], Trigo: ["205", "9", "12", "360"], Girasol: ["", "", "", ""],
};

const EJEMPLO: FormularioRapida = { latitud: "-33.0256", longitud: "-61.1760", especie: "Soja", cultivar: "Pampa 52 (GM V)", fecha: "20/11/2026", densidad: "320000", antecesor: "Maíz", precio: "300", gastoPct: "8", gastoPorTonelada: "12", costosDirectos: "420", alquiler: "0" };

const opciones = (valores: string[], vacio: string) => [{ valor: "", texto: vacio }, ...valores.map((v) => ({ valor: v, texto: v }))];

export function PantallaPrediccionRapida({ especieInicial, cultivarInicial }: { especieInicial?: string; cultivarInicial?: string }) {
  const { datos, guardar } = useDatos();
  const { plan, capacidades, modo, cambiar } = useSesion();
  const [f, setF] = useState<FormularioRapida>(() => {
    if (!esEspecie(especieInicial)) return VACIO;
    const [precio, gastoPct, gastoPorTonelada, costosDirectos] = SUPUESTOS_SUGERIDOS[especieInicial];
    const cultivar = cultivarInicial && CULTIVARES[especieInicial].includes(cultivarInicial) ? cultivarInicial : "";
    return { ...VACIO, especie: especieInicial, cultivar, densidad: String(DENSIDAD[especieInicial].sugerida), precio, gastoPct, gastoPorTonelada, costosDirectos };
  });
  const [faltas, setFaltas] = useState<string[]>([]);
  const [fallo, setFallo] = useState("");
  const [simularFallo, setSimularFallo] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [calculando, setCalculando] = useState(false);
  // El resultado queda solo en el estado de esta pantalla: al salir se pierde (RN02).
  const [resultado, setResultado] = useState<ResultadoRapida | null>(null);
  const [sinMapa, setSinMapa] = useState(false);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);

  const estilo = proveedorMapas.estiloSatelital();
  const poner = (cambios: Partial<FormularioRapida>) => { setF((previo) => ({ ...previo, ...cambios })); setFaltas([]); setFallo(""); };
  const texto = (k: keyof FormularioRapida) => ({ value: f[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => poner({ [k]: e.target.value }) });
  const lat = Number(f.latitud.replace(",", "."));
  const lon = Number(f.longitud.replace(",", "."));
  const punto: [number, number] | null = f.latitud && f.longitud && Math.abs(lat) <= 85 && Math.abs(lon) <= 180 ? [lon, lat] : null;

  const elegirEspecie = (especie: Especie | "") => {
    const [precio, gastoPct, gastoPorTonelada, costosDirectos] = especie ? SUPUESTOS_SUGERIDOS[especie] : ["", "", "", ""];
    poner({ especie, cultivar: "", densidad: especie ? String(DENSIDAD[especie].sugerida) : "", precio, gastoPct, gastoPorTonelada, costosDirectos });
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const pendientes = servicioPrediccionRapida.faltantes(datos, f);
    setFaltas(pendientes);
    setFallo("");
    if (pendientes.length === 0) setConfirmando(true);
  };

  const calcular = () => {
    setConfirmando(false);
    setCalculando(true);
    espera.current = setTimeout(() => {
      setCalculando(false);
      const r = servicioPrediccionRapida.calcular(datos, plan, f, simularFallo);
      if (!r.ok) return setFallo(r.error);
      guardar(r.datos);
      setResultado(r.resultado);
    }, 1400);
  };

  const basico = `Con el plan Básico (USD ${PLANES["Básico"].precioMensualUsd} por mes) guardás tus campañas, comparás predicciones y recibís alertas diarias.`;
  const verPlanes = capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>;

  let contenido: React.ReactNode;
  if (modo === "cargando") contenido = <Cargando texto="Consultando la disponibilidad…" />;
  else if (modo === "error") contenido = <ErrorEstado titulo="No pudimos consultar tu cuenta" texto="No se consumió tu predicción. Volvé a intentar en unos segundos." alReintentar={() => cambiar({ modo: "normal" })} />;
  else if (!capacidades.tienePrediccionRapida) {
    contenido = (
      <Limite tipo="limite" titulo="La predicción rápida es del plan Plano" texto={`Tu plan ${plan} guarda las predicciones dentro de cada campaña, con su historial y la comparación entre ellas.`}>
        <Button asChild><Link href="/inicio">Ir a mis campañas</Link></Button>
      </Limite>
    );
  } else if (resultado) {
    contenido = (
      <>
        <ResultadoPrediccion r={resultado} />
        <section aria-labelledby="t-seguir" className={cn(tarjetaClase, "flex flex-col items-start gap-2")}>
          <h2 id="t-seguir" className="text-xl text-titulo">¿Querés guardar esta campaña y seguirla?</h2>
          <p className="max-w-[70ch]">{basico}</p>
          {verPlanes}
        </section>
      </>
    );
  } else if (calculando) {
    contenido = <Cargando texto="Calculando con el clima, el pronóstico y el suelo de la ubicación…" filas={2} />;
  } else if (datos.prediccionRapidaUsada) {
    contenido = (
      <Limite tipo="limite" titulo="Ya usaste tu predicción rápida" texto="El plan Plano incluye una sola por cuenta, y evaluar un alquiler también la consume. Con un plan pago guardás predicciones en cada campaña, las comparás y seguís el lote durante el ciclo.">
        {verPlanes}
        <Button asChild variant="outline"><Link href="/alquileres">Ir a alquileres</Link></Button>
      </Limite>
    );
  } else {
    contenido = (
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form noValidate onSubmit={enviar} className="flex min-w-0 flex-col gap-5">
          <section aria-labelledby="t-ubicacion" className={cn(tarjetaClase, "flex flex-col gap-4")}>
            <div>
              <h2 id="t-ubicacion" className="text-xl text-titulo">1. Ubicación del lote</h2>
              <p className="text-sm text-texto-secundario">Tocá el mapa o escribí las coordenadas. Con ese punto se toman el clima y el suelo de la zona.</p>
            </div>
            {estilo && !sinMapa ? (
              <div className="relative h-80 overflow-hidden rounded-2xl bg-bosque">
                <MapaPunto estilo={estilo} punto={punto} alFallar={() => setSinMapa(true)} alElegir={([x, y]) => poner({ latitud: y.toFixed(4), longitud: x.toFixed(4) })} />
              </div>
            ) : (
              <Mensaje tono="info">El mapa satelital no está disponible. Escribí las coordenadas del lote.</Mensaje>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Entrada etiqueta="Latitud" inputMode="text" placeholder="Ej.: -33.0440" {...texto("latitud")} />
              <Entrada etiqueta="Longitud" inputMode="text" placeholder="Ej.: -61.1680" {...texto("longitud")} />
            </div>
            {punto && <p className="text-sm">Suelo en el punto: <strong>Índice de Productividad {indiceDelPunto(lat, lon)}</strong> (cartas del INTA, simulado).</p>}
          </section>

          <section aria-labelledby="t-cultivo" className={cn(tarjetaClase, "flex flex-col gap-4")}>
            <h2 id="t-cultivo" className="text-xl text-titulo">2. Cultivo y siembra</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Seleccion etiqueta="Especie" value={f.especie} onChange={(e) => elegirEspecie(e.target.value as Especie | "")} opciones={opciones(ESPECIES, "Elegí una especie")} />
              <Seleccion etiqueta="Cultivar" value={f.cultivar} disabled={!f.especie} onChange={(e) => poner({ cultivar: e.target.value })} opciones={opciones(f.especie ? CULTIVARES[f.especie] : [], "Elegí un cultivar")} />
              <Entrada etiqueta="Fecha de siembra" type="date" value={aIso(f.fecha)} onChange={(e) => poner({ fecha: aTextoFecha(e.target.value) })} />
              <Entrada etiqueta={`Densidad (${f.especie ? DENSIDAD[f.especie].unidad : "pl/ha"})`} inputMode="numeric" {...texto("densidad")} />
              <Seleccion etiqueta="Cultivo antecesor" value={f.antecesor} onChange={(e) => poner({ antecesor: e.target.value })} opciones={opciones(["Maíz", "Soja", "Trigo", "Girasol", "Pastura"], "Elegí el antecesor")} />
            </div>
          </section>

          <section aria-labelledby="t-economia" className={cn(tarjetaClase, "flex flex-col gap-4")}>
            <h2 id="t-economia" className="text-xl text-titulo">3. Supuestos económicos</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Entrada etiqueta="Precio de venta (USD/t)" inputMode="decimal" {...texto("precio")} />
              <Entrada etiqueta="Gastos de comercialización (%)" inputMode="decimal" {...texto("gastoPct")} />
              <Entrada etiqueta="Gastos por tonelada (USD/t)" inputMode="decimal" {...texto("gastoPorTonelada")} />
              <Entrada etiqueta="Costos directos (USD/ha)" inputMode="decimal" {...texto("costosDirectos")} />
              <Entrada etiqueta="Alquiler (USD/ha)" inputMode="decimal" ayuda="0 si el lote es propio." {...texto("alquiler")} />
            </div>
          </section>

          {faltas.length > 0 && (
            <div role="alert" className="rounded-2xl bg-error-fondo p-4 text-error-texto">
              <p className="font-semibold">Revisá estos datos antes de calcular. Tu predicción no se consumió.</p>
              <ul className="mt-1.5 list-disc pl-5 text-sm">{faltas.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          )}
          {fallo && <Mensaje tono="error">{fallo}</Mensaje>}
          <ControlDemo titulo="predicción rápida">
            <label className="flex min-h-11 items-center gap-2.5 text-sm"><input type="checkbox" className="size-5 accent-accion" checked={simularFallo} onChange={(e) => setSimularFallo(e.target.checked)} />Simular un cálculo sin resultado válido</label>
            <Button type="button" variant="ghost" size="sm" onClick={() => poner(EJEMPLO)}>Completar con datos de ejemplo</Button>
          </ControlDemo>
          <Button type="submit" size="lg" className="rounded-full sm:self-start sm:px-8">Calcular predicción</Button>
        </form>

        <aside aria-labelledby="t-antes" className="flex flex-col items-start gap-2.5 rounded-3xl bg-bosque p-6 text-superficie shadow-md xl:sticky xl:top-6">
          <h2 id="t-antes" className="text-lg text-ambar">Antes de calcular</h2>
          <p>Tenés <strong>una predicción rápida</strong> disponible. Si el cálculo falla o faltan datos, no se consume.</p>
          <p className="text-rocio">Evaluar un alquiler también la usa.</p>
          <p className="text-rocio">{basico}</p>
          {capacidades.gestionaSuscripcion && <Button asChild className="rounded-full bg-ambar text-texto hover:bg-ambar/90"><Link href="/cuenta">Ver planes</Link></Button>}
        </aside>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto foto="/fotos/soja.jpg" titulo="Predicción" resaltado="rápida" texto="Una sola predicción de rinde y margen bruto por cuenta, con los datos que cargás ahora. El resultado se muestra en pantalla: no se guarda ni se exporta." />
      {contenido}
      {confirmando && (
        <Ventana titulo="¿Usar tu predicción rápida?" descripcion="Es la única de tu cuenta. El resultado no se guarda ni se exporta. Si el cálculo no da un resultado válido, no se consume." alCerrar={() => setConfirmando(false)}>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={() => setConfirmando(false)}>Revisar datos</Button>
            <Button onClick={calcular}>Usar y calcular</Button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
