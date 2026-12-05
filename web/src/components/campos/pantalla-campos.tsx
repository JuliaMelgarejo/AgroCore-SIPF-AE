"use client";

import { ConAyuda } from "@/components/comunes/ayuda";
import { proveedorCartasSuelo } from "@/adaptadores/proveedor-cartas-suelo";
import { botonDestacado, botonSobreFoto } from "@/components/comunes/estilos";
import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { FlaskConical, MapPin, Plus, Shapes } from "lucide-react";
import { toast } from "sonner";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Limite, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { estaOfrecido, plural } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { HOY_DEMO } from "@/datos/demo";
import { DIBUJOS_DEMO } from "@/datos/geo-demo";
import { numero } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import { areaHa, type LngLat } from "@/dominio/poligono";
import type { Lote } from "@/dominio/tipos";
import { tiene } from "@/dominio/perfil-uso";
import { cn } from "@/lib/utils";
import { servicioDefinirAmbientes, servicioRegistrarAnalisisSuelo, servicioRegistrarEstablecimiento, servicioRegistrarLote, type DatosLote, type FormularioHorizonte } from "@/servicios/base-productiva";
import { EditorPoligono } from "./editor-poligono";

const Mapa = dynamic(() => import("@/components/inicio/mapa").then((m) => m.Mapa), { ssr: false });

/** Valores de suelo de demostración. TODO(CUU09): vienen de ProveedorSuelo (SoilGrids). */
const SUELO: Record<string, [string, string, string]> = {
  l1: ["24 %", "3,1 %", "6,2"], l2: ["26 %", "2,8 %", "6,0"], l3: ["22 %", "2,4 %", "5,8"], l4: ["19 %", "2,0 %", "6,4"],
  l5: ["25 %", "3,0 %", "6,1"], l6: ["23 %", "2,9 %", "6,0"], l7: ["27 %", "3,2 %", "6,3"], l8: ["24 %", "2,9 %", "6,1"],
};

type Alta =
  | { tipo: "establecimiento"; nombre: string; localidad: string }
  | ({ tipo: "lote" } & DatosLote)
  | { tipo: "ambiente"; loteId: string; nombre: string };

type Paso = { fase: "lista" } | { fase: "formulario"; alta: Alta } | { fase: "dibujo"; alta: Alta } | { fase: "revision"; alta: Alta; contorno: LngLat[] };

function FormularioAlta({ inicial, alContinuar, alCerrar }: { inicial: Alta; alContinuar: (a: Alta) => void; alCerrar: () => void }) {
  const { datos } = useDatos();
  const [a, setA] = useState(inicial);
  const [error, setError] = useState("");
  const titulo = a.tipo === "establecimiento" ? "Registrar establecimiento" : a.tipo === "lote" ? "Registrar lote" : "Definir un ambiente";
  return (
    <Ventana titulo={titulo} descripcion="Después delimitás el contorno en el mapa." alCerrar={alCerrar}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => {
        e.preventDefault();
        if (!a.nombre.trim()) return setError("Indicá el nombre.");
        if (a.tipo === "establecimiento" && !a.localidad.trim()) return setError("Indicá la localidad.");
        if (a.tipo === "lote" && !datos.establecimientos.find((x) => x.id === a.establecimientoId)?.contorno) return setError("El establecimiento no tiene contorno.");
        alContinuar(a);
      }}>
        {a.tipo === "lote" && <Seleccion etiqueta="Establecimiento" value={a.establecimientoId} onChange={(e) => setA({ ...a, establecimientoId: e.target.value })} opciones={datos.establecimientos.map((x) => ({ valor: x.id, texto: x.nombre }))} />}
        <Entrada etiqueta="Nombre" value={a.nombre} onChange={(e) => { setA({ ...a, nombre: e.target.value }); setError(""); }} />
        {a.tipo === "establecimiento" && <Entrada etiqueta="Localidad" value={a.localidad} placeholder="Por ejemplo: Casilda, Santa Fe" onChange={(e) => { setA({ ...a, localidad: e.target.value }); setError(""); }} />}
        {a.tipo === "lote" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Seleccion etiqueta="Aptitud" value={a.aptitud} onChange={(e) => setA({ ...a, aptitud: e.target.value })} opciones={["Agrícola", "Mixta", "Ganadera", "No apta"].map((x) => ({ valor: x, texto: x }))} />
            <Entrada etiqueta="Antecesor" value={a.antecesor} onChange={(e) => setA({ ...a, antecesor: e.target.value })} />
          </div>
        )}
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button><Button type="submit">Delimitar en el mapa</Button></div>
      </form>
    </Ventana>
  );
}

function Analisis({ lote, alCerrar }: { lote: Lote; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const nuevo: FormularioHorizonte = { profundidad: "", ph: "", materiaOrganica: "", fosforo: "" };
  const [fecha, setFecha] = useState("");
  const [laboratorio, setLaboratorio] = useState("");
  const [horizontes, setHorizontes] = useState<FormularioHorizonte[]>([{ ...nuevo, profundidad: "0-20" }]);
  const [error, setError] = useState("");
  const cambiar = (i: number, c: Partial<FormularioHorizonte>) => { setHorizontes((h) => h.map((x, j) => (j === i ? { ...x, ...c } : x))); setError(""); };
  return (
    <Ventana titulo={`Análisis de suelo · ${lote.nombre}`} descripcion="Lo que dejes vacío se registra como no informado, nunca como cero." alCerrar={alCerrar}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => {
        e.preventDefault();
        const r = servicioRegistrarAnalisisSuelo.registrar(datos, lote.id, fecha, laboratorio, horizontes);
        if (!r.ok) return setError(r.error);
        guardar(r.datos); alCerrar(); toast.success("Análisis de suelo registrado.");
      }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Entrada etiqueta="Fecha del análisis" type="date" max={aIso(HOY_DEMO)} value={fecha} onChange={(e) => { setFecha(e.target.value); setError(""); }} />
          <Entrada etiqueta="Laboratorio" value={laboratorio} onChange={(e) => setLaboratorio(e.target.value)} />
        </div>
        {horizontes.map((h, i) => (
          <fieldset key={i} className="grid grid-cols-2 gap-3 rounded-xl border border-divisor p-3">
            <legend className="px-1 text-sm font-semibold">Horizonte {i + 1}</legend>
            <Entrada etiqueta="Profundidad (cm)" value={h.profundidad} onChange={(e) => cambiar(i, { profundidad: e.target.value })} />
            <Entrada etiqueta="pH" inputMode="decimal" value={h.ph} onChange={(e) => cambiar(i, { ph: e.target.value })} />
            <Entrada etiqueta="Materia orgánica (%)" inputMode="decimal" value={h.materiaOrganica} onChange={(e) => cambiar(i, { materiaOrganica: e.target.value })} />
            <Entrada etiqueta="Fósforo (ppm)" inputMode="decimal" value={h.fosforo} onChange={(e) => cambiar(i, { fosforo: e.target.value })} />
          </fieldset>
        ))}
        <Button type="button" variant="outline" className="self-start" onClick={() => setHorizontes([...horizontes, nuevo])}><Plus aria-hidden="true" />Agregar horizonte</Button>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button><Button type="submit">Confirmar análisis</Button></div>
      </form>
    </Ventana>
  );
}

export function PantallaCampos() {
  const { datos, guardar } = useDatos();
  const { modo, capacidades, cambiar } = useSesion();
  const [estId, setEst] = useState(datos.establecimientos[0]?.id ?? "");
  const [loteId, setLote] = useState("");
  const [paso, setPaso] = useState<Paso>({ fase: "lista" });
  const [analisis, setAnalisis] = useState(false);
  const [bloqueo, setBloqueo] = useState(false);
  const [cobertura, setCobertura] = useState(true);
  const [declarado, setDeclarado] = useState("");
  const [error, setError] = useState("");

  const est = datos.establecimientos.find((e) => e.id === estId) ?? datos.establecimientos[0];
  const sinCampos = datos.establecimientos.length === 0;
  const lotes = datos.lotes.filter((l) => l.establecimientoId === est?.id);
  const lote = lotes.find((l) => l.id === loteId) ?? lotes[0];
  const loteada = (id: string) => datos.lotes.filter((l) => l.establecimientoId === id).reduce((a, l) => a + l.superficieHa, 0);
  const sau = (id: string) => datos.lotes.filter((l) => l.establecimientoId === id && l.aptitud === "Agrícola").reduce((a, l) => a + l.superficieHa, 0);
  const volver = () => { setPaso({ fase: "lista" }); setError(""); setCobertura(true); setDeclarado(""); };

  if (paso.fase === "dibujo") {
    const a = paso.alta;
    const comun = { alVolver: volver, alConfirmar: (contorno: LngLat[]) => setPaso({ fase: "revision", alta: a, contorno }) };
    if (a.tipo === "establecimiento") {
      const vecinos = servicioRegistrarEstablecimiento.vecinos(datos);
      return <EditorPoligono {...comun} titulo={`Contorno de «${a.nombre}»`} instruccion="Marcá el contorno sin superponerte con otros establecimientos de tu cuenta." nombreContenedor={null} contenedor={null} vecinos={vecinos} encuadre={[...(vecinos[0] ?? []), ...DIBUJOS_DEMO.establecimiento.valido]} ejemplos={DIBUJOS_DEMO.establecimiento} />;
    }
    if (a.tipo === "lote") {
      const { contenedor, vecinos } = servicioRegistrarLote.contexto(datos, a.establecimientoId);
      const nombre = datos.establecimientos.find((e) => e.id === a.establecimientoId)!.nombre;
      return <EditorPoligono {...comun} titulo={`Delimitar el lote «${a.nombre}»`} instruccion={`Tocá el mapa para marcar los vértices dentro de ${nombre}, en una zona sin lotear.`} nombreContenedor={nombre} contenedor={contenedor} vecinos={vecinos} encuadre={contenedor!} ejemplos={DIBUJOS_DEMO[`lote:${a.establecimientoId}`]} />;
    }
    const { contenedor, vecinos } = servicioDefinirAmbientes.contexto(datos, a.loteId);
    const nombre = datos.lotes.find((l) => l.id === a.loteId)!.nombre;
    return <EditorPoligono {...comun} titulo={`Ambiente «${a.nombre}» en ${nombre}`} instruccion="Marcá el ambiente dentro del lote, en la superficie que todavía no está asignada." nombreContenedor={`el lote ${nombre}`} contenedor={contenedor} vecinos={vecinos} encuadre={contenedor!} ejemplos={DIBUJOS_DEMO[`ambiente:${a.loteId}`]} />;
  }

  const confirmar = () => {
    if (paso.fase !== "revision") return;
    const { alta, contorno } = paso;
    const r = alta.tipo === "establecimiento" ? servicioRegistrarEstablecimiento.registrar(datos, alta.nombre, alta.localidad, contorno)
      : alta.tipo === "lote" ? servicioRegistrarLote.registrar(datos, alta, contorno, { conCobertura: cobertura, declarado })
      : servicioDefinirAmbientes.registrar(datos, alta.loteId, alta.nombre, contorno);
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    const id = "id" in r ? (r.id as string) : undefined;
    if (alta.tipo === "establecimiento" && id) { setEst(id); setLote(""); }
    if (alta.tipo === "lote" && id) { setEst(alta.establecimientoId); setLote(id); }
    volver();
    toast.success(alta.tipo === "establecimiento" ? "Establecimiento registrado. Ahora delimitá sus lotes." : alta.tipo === "lote" ? "Lote registrado." : "Ambiente registrado.");
  };

  const nuevoEstablecimiento = () => setPaso({ fase: "formulario", alta: { tipo: "establecimiento", nombre: "", localidad: "" } });
  const nuevoLote = () => setPaso({ fase: "formulario", alta: { tipo: "lote", establecimientoId: est.id, nombre: "", aptitud: "Agrícola", antecesor: "Soja" } });
  const exigirPlan = (accion: () => void) => (capacidades.gestionaCampanias ? accion() : setBloqueo(true));

  const filasLote = lote ? [
    ["Índice de Productividad", lote.indiceProductividad ?? "Sin informar", lote.origenIndice === "INTA" ? "Cartas de suelo INTA" : (lote.origenIndice ?? "Sin cobertura")],
    ["Arcilla (0–30 cm)", SUELO[lote.id]?.[0] ?? "23 %", "SoilGrids"],
    ["Materia orgánica", SUELO[lote.id]?.[1] ?? "2,9 %", "SoilGrids"],
    ["pH", SUELO[lote.id]?.[2] ?? "6,1", "SoilGrids"],
  ] : [];
  const ambientes = lote ? datos.ambientes.filter((a) => a.loteId === lote.id) : [];
  const analisisDelLote = lote ? datos.analisis.filter((a) => a.loteId === lote.id) : [];
  const medido = (v: number | null) => (v === null ? "no informado" : v.toLocaleString("es-AR"));

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto
        foto="/fotos/cosecha.jpg"
        titulo="Tus"
        resaltado="campos"
        texto={sinCampos ? "Registrá tu primer establecimiento y delimitá sus lotes." : `${datos.establecimientos.length === 1 ? "1 establecimiento" : `${datos.establecimientos.length} establecimientos`} · ${numero(datos.establecimientos.reduce((a, e) => a + e.superficieHa, 0))} ha`}
        acciones={
          <>
            {!sinCampos && <Button variant="outline" className={botonSobreFoto} onClick={nuevoLote}><Plus aria-hidden="true" />Registrar lote</Button>}
            <Button size="lg" className={botonDestacado} onClick={nuevoEstablecimiento}><Plus aria-hidden="true" />Registrar establecimiento</Button>
          </>
        }
      />

      {tiene(datos.perfilUso, "alquilaFuera") && paso.fase === "lista" && (
        <section aria-label="Campos alquilados por fuera de AgroCore" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-info-fondo px-4 py-3 text-info-texto">
          <p className="min-w-0 flex-1 basis-64 text-sm">¿Te ofrecieron un campo por fuera de AgroCore? Delimitalo y evaluá si te conviene; si lo alquilás, pasa a tu cuenta.</p>
          <Button asChild variant="outline"><Link href="/alquileres/evaluar">Evaluar un campo ofrecido</Link></Button>
        </section>
      )}
      {!capacidades.gestionaCampanias && <Mensaje tono="info">En el plan Plano, los establecimientos y lotes se registran para publicar avisos de alquiler. Ambientes y análisis de suelo están en los planes pagos.</Mensaje>}

      {paso.fase === "revision" && (
        <section aria-labelledby="t-revision" className={cn(tarjetaClase, "flex flex-col gap-3 ring-4 ring-ambar")}>
          <h2 id="t-revision" className="text-xl text-titulo">Revisá antes de confirmar: {paso.alta.nombre}</h2>
          <p><strong>{numero(areaHa(paso.contorno))} ha</strong> según el polígono dibujado.</p>
          {paso.alta.tipo === "lote" && (
            <>
              <p className="text-sm">{paso.alta.aptitud} · antecesor {paso.alta.antecesor || "sin informar"} (declarado)</p>
              {cobertura
                ? <p className="text-sm">Índice de Productividad <strong>{proveedorCartasSuelo.indiceDelPoligono(paso.contorno)}</strong> <Insignia tono="exito">Cartas de suelo INTA (simulado)</Insignia></p>
                : <Entrada etiqueta="Sin cobertura de cartas de suelo. Índice de Productividad declarado (0 a 100, opcional)" type="number" min="0" max="100" value={declarado} onChange={(e) => { setDeclarado(e.target.value); setError(""); }} />}
              <Button variant="ghost" className="self-start border border-dashed border-borde-control" onClick={() => setCobertura(!cobertura)}>Demo: {cobertura ? "sin cobertura de cartas" : "con cobertura de cartas"}</Button>
            </>
          )}
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex flex-wrap gap-2"><Button onClick={confirmar}>Confirmar</Button><Button variant="outline" onClick={() => setPaso({ fase: "dibujo", alta: paso.alta })}>Volver a dibujar</Button><Button variant="outline" onClick={volver}>Descartar</Button></div>
        </section>
      )}

      {modo === "cargando" && <Cargando texto="Cargando establecimientos…" />}
      {modo === "error" && <ErrorEstado titulo="No pudimos cargar tus campos" texto="Los datos confirmados no se modificaron." alReintentar={() => cambiar({ modo: "normal" })} />}
      {(modo === "vacio" || (modo === "normal" && sinCampos)) && paso.fase !== "revision" && (
        <Vacio Icono={MapPin} titulo="Todavía no registraste establecimientos" texto="Registrá el establecimiento con su nombre y localidad, y dibujá su contorno en el mapa o importalo desde un KML.">
          <Button onClick={nuevoEstablecimiento}>Registrar establecimiento</Button>
        </Vacio>
      )}

      {modo === "normal" && !sinCampos && (
        <>
          <ul aria-label="Establecimientos" className="grid gap-3 md:grid-cols-3">
            {datos.establecimientos.map((e) => {
              const cantidad = datos.lotes.filter((l) => l.establecimientoId === e.id).length;
              const ofrecido = datos.lotes.some((l) => l.establecimientoId === e.id && estaOfrecido(l.id));
              return (
                <li key={e.id}>
                  <button type="button" aria-pressed={e.id === est.id} onClick={() => { setEst(e.id); setLote(""); setBloqueo(false); }} className={cn("flex size-full cursor-pointer flex-col items-start gap-1.5 rounded-3xl bg-superficie p-5 text-left shadow-md", e.id === est.id && "ring-4 ring-accion")}>
                    <span className="flex w-full items-baseline justify-between gap-2"><span className="text-lg font-semibold text-titulo">{e.nombre}</span><span className="text-2xl font-bold tabular-nums">{e.superficieHa} ha</span></span>
                    <span className="text-[13px] text-texto-secundario">{e.localidad} · {plural(cantidad, "lote", "lotes")} en {loteada(e.id)} de {e.superficieHa} ha · {sau(e.id)} ha agrícolas útiles</span>
                    <Insignia tono={ofrecido ? "advertencia" : "exito"}>{ofrecido ? "Ofrecido en alquiler" : cantidad ? "Producción propia" : "Sin lotes"}</Insignia>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <section aria-label={`Mapa de ${est.nombre}`} className="flex flex-col gap-3">
              <div className="relative h-[420px] overflow-hidden rounded-3xl bg-bosque shadow-md">
                <Mapa campanias={[]} establecimiento={est.id} seleccion={lote ? { tipo: "lote", id: lote.id } : null} verAlertas={false} verAlquiler={false} vacio={false} alElegir={(s) => s.tipo === "lote" && setLote(s.id)} alElegirEstablecimiento={setEst} />
              </div>
              <div role="group" aria-label="Lotes del establecimiento" className="flex flex-wrap gap-2">
                {lotes.map((l) => (
                  <button key={l.id} type="button" aria-pressed={l.id === lote?.id} onClick={() => { setLote(l.id); setBloqueo(false); }} className={cn("min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium", l.id === lote?.id ? "border-accion bg-accion text-superficie" : "border-borde-control bg-superficie")}>
                    {l.nombre} · {l.superficieHa} ha
                  </button>
                ))}
              </div>
              <p className="text-xs text-texto-secundario">Ubicaciones y límites de ejemplo: no corresponden a parcelas reales.</p>
            </section>

            {!lote ? (
              <Vacio titulo="Este establecimiento no tiene lotes" texto="Delimitá el primer lote para poder planificarlo.">
                <Button onClick={nuevoLote}>Registrar lote</Button>
              </Vacio>
            ) : (
              <section aria-labelledby="t-lote" className={cn(tarjetaClase, "flex flex-col gap-4")}>
                <div>
                  <h2 id="t-lote" className="text-2xl text-titulo">Lote {lote.nombre}</h2>
                  <p className="text-texto-secundario">{lote.superficieHa} ha · {lote.aptitud} · antecesor {lote.antecesor}</p>
                </div>
                <dl className="grid grid-cols-2 gap-2.5">
                  {filasLote.map(([dato, valor, origen]) => (
                    <div key={String(dato)} className="rounded-2xl bg-superficie-hundida p-3">
                      <dt className="text-xs text-texto-secundario"><ConAyuda rotulo={String(dato)} /></dt>
                      <dd className="text-xl font-bold">{valor}</dd>
                      <dd><Insignia tono={origen === "Declarado" || origen === "Sin cobertura" ? "advertencia" : "info"}>{origen}</Insignia></dd>
                    </div>
                  ))}
                </dl>

                <div className="flex flex-col items-start gap-2 border-t border-divisor pt-3">
                  <h3 className="text-base">Ambientes</h3>
                  {ambientes.length === 0 ? <p className="text-sm text-texto-secundario">Sin ambientes. Distinguí zonas con distinto potencial dentro del lote.</p>
                    : <ul className="flex flex-wrap gap-2">{ambientes.map((a) => <li key={a.id}><Insignia tono="exito">{a.nombre} · {a.superficieHa} ha</Insignia></li>)}</ul>}
                  <Button variant="outline" disabled={!lote.contorno} onClick={() => exigirPlan(() => setPaso({ fase: "formulario", alta: { tipo: "ambiente", loteId: lote.id, nombre: "" } }))}><Shapes aria-hidden="true" />Definir ambientes</Button>
                </div>

                <div className="flex flex-col items-start gap-2 border-t border-divisor pt-3">
                  <h3 className="text-base">Análisis de suelo</h3>
                  {analisisDelLote.length === 0 && <p className="text-sm text-texto-secundario">Sin análisis registrados.</p>}
                  {analisisDelLote.map((a, i) => (
                    <details key={i} className="w-full rounded-xl border border-divisor px-3">
                      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">{a.fecha}{a.laboratorio && ` · ${a.laboratorio}`}</summary>
                      <ul className="flex flex-col gap-1 pb-3 text-sm">{a.horizontes.map((h, j) => <li key={j}>{h.profundidad} cm: pH {medido(h.ph)} · MO {medido(h.materiaOrganica)} % · fósforo {medido(h.fosforo)} ppm</li>)}</ul>
                    </details>
                  ))}
                  <Button variant="outline" onClick={() => exigirPlan(() => setAnalisis(true))}><FlaskConical aria-hidden="true" />Registrar análisis</Button>
                </div>
                <p className="text-xs text-texto-secundario">Hoy los ambientes y análisis son registro agronómico: no modifican la predicción.</p>

                {bloqueo && !capacidades.gestionaCampanias && (
                  <Limite tipo="limite" titulo="Ambientes y análisis requieren un plan pago" texto="Están disponibles en Básico, Profesional y Empresarial.">
                    {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
                    <Button variant="outline" onClick={() => setBloqueo(false)}>Cerrar</Button>
                  </Limite>
                )}
              </section>
            )}
          </div>
        </>
      )}

      {paso.fase === "formulario" && <FormularioAlta inicial={paso.alta} alCerrar={volver} alContinuar={(alta) => { setPaso({ fase: "dibujo", alta }); window.scrollTo({ top: 0 }); }} />}
      {analisis && lote && <Analisis lote={lote} alCerrar={() => setAnalisis(false)} />}
    </div>
  );
}
