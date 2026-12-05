"use client";

/** CUU16 (generar), CUU17 (comparar) y CUU26 (recomendación externa). */
import { Ayuda } from "@/components/comunes/ayuda";
import { useState } from "react";
import Link from "next/link";
import { Check, CircleAlert, GitCompareArrows, LoaderCircle, MessageSquareQuote, Plus, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Limite, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { etiquetaModelo, modeloHabilitado, porcentaje } from "@/dominio/modelos";
import { HOY_DEMO } from "@/datos/demo";
import { margenBruto, numero, rindeIndiferencia, usd } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import type { Planificacion, Prediccion } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioCompararRecomendacionExterna, servicioGenerarPrediccion, type FormularioRecomendacion } from "@/servicios/predicciones";
import { TablaComparacion, Ventana } from "./comunes";

const kg = (n: number) => `${numero(n)} kg/ha`;
const ESCALA: Record<string, number> = { Soja: 5000, "Maíz": 12000, Trigo: 5000, Girasol: 4000 };
const opcionesLote = (planes: Planificacion[]) => planes.map((p) => ({ valor: p.id, texto: `${lotePorId(p.loteId).nombre} · ${p.cultivar}` }));

function TarjetaPrediccion({ prediccion: x, planificacion: p, escala, marcada, alMarcar, alVer }: { prediccion: Prediccion; planificacion: Planificacion; escala: number; marcada: boolean; alMarcar: () => void; alVer: () => void }) {
  const s = p.supuestos;
  const indiferencia = s ? rindeIndiferencia(s) : null;
  const pos = (v: number) => Math.max(0, Math.min(100, (v / escala) * 100));
  const historica = x.version < p.version;
  return (
    <li className={cn("flex flex-col gap-3 rounded-2xl border p-4", marcada ? "border-accion ring-2 ring-accion" : "border-divisor", historica && "bg-superficie-hundida")}>
      <div className="flex items-start gap-2">
        <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
          <input type="checkbox" checked={marcada} onChange={alMarcar} aria-label={`Seleccionar «${x.nombre}» de ${lotePorId(p.loteId).nombre} para comparar`} className="size-5 accent-accion" />
        </label>
        <div className="min-w-0 flex-1 pt-1">
          <p className="flex flex-wrap items-center gap-2"><strong>{x.nombre}</strong>{historica && <Insignia>Histórica · planificación v{x.version}</Insignia>}</p>
          <p className="text-[13px] text-texto-secundario">{x.fecha} · {x.modelo}</p>
        </div>
        <Button variant="outline" size="sm" onClick={alVer} aria-label={`Ver detalle de «${x.nombre}»`}>Detalle</Button>
      </div>
      <div aria-hidden="true" className="relative h-8 rounded-md bg-superficie-hundida ring-1 ring-divisor">
        <span className="absolute inset-y-2 rounded bg-trigo" style={{ left: `${pos(x.p10)}%`, width: `${pos(x.p90) - pos(x.p10)}%` }} />
        <span className="absolute inset-y-1 w-1 -translate-x-1/2 rounded bg-bosque" style={{ left: `${pos(x.p50)}%` }} />
        {indiferencia !== null && <span className="absolute inset-y-0 border-l-2 border-dashed border-error-texto" style={{ left: `${pos(indiferencia)}%` }} />}
      </div>
      <p className="grid grid-cols-3 text-sm tabular-nums">
        <span><span className="block text-xs text-texto-secundario">P10</span>{numero(x.p10)}</span>
        <span className="text-center"><span className="block text-xs text-texto-secundario">P50 (kg/ha)</span><strong className="text-lg">{numero(x.p50)}</strong></span>
        <span className="text-right"><span className="block text-xs text-texto-secundario">P90</span>{numero(x.p90)}</span>
      </p>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span>Margen bruto P50: <strong>{s ? `${usd(margenBruto(x.p50, s))}/ha` : "—"}</strong></span>
        <span className="text-texto-secundario">Indiferencia<Ayuda termino="rindeIndiferencia" />: {indiferencia === null ? "—" : kg(indiferencia)}</span>
        {indiferencia !== null && x.p10 < indiferencia && <Insignia tono="error"><TriangleAlert aria-hidden="true" className="size-3" />P10 bajo la indiferencia</Insignia>}
      </p>
    </li>
  );
}

function Detalle({ prediccion: x, planificacion: p, especie, alCerrar }: { prediccion: Prediccion; planificacion: Planificacion; especie: string; alCerrar: () => void }) {
  const s = p.supuestos;
  const lote = lotePorId(p.loteId);
  const entradas = [
    ["Cultivar", p.cultivar, "Declarado"],
    ["Siembra", `${p.fechaSiembra ?? p.fechaPrevista} · ${numero(p.densidad)} ${p.unidadDensidad}`, "Declarado"],
    ["Antecesor", p.antecesor, "Declarado"],
    ["Suelo", "Índice de Productividad y propiedades del lote", lote.origenIndice === "Declarado" ? "Declarado" : "INTA · SoilGrids"],
    ["Clima", "Serie histórica y pronóstico de la ubicación", "NASA POWER · OpenWeather"],
    ["Precio de venta", s ? `USD ${s.precio}/t` : "—", s?.fuentePrecio ?? "—"],
    ["Costos", s ? `Directos USD ${s.costosDirectos}/ha · alquiler USD ${numero(s.costoAlquiler)}/ha` : "—", "Declarado"],
    ["Versión de modelo", x.modelo, "AgroCore"],
  ];
  return (
    <Ventana titulo={x.nombre} descripcion={`${lote.nombre} · ${x.fecha}`} alCerrar={alCerrar} ancha>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["P10", x.p10], ["P50", x.p50], ["P90", x.p90]] as const).map(([nombre, valor]) => (
          <div key={nombre} className={cn("rounded-xl p-3", nombre === "P50" ? "bg-bosque text-superficie" : "bg-superficie-hundida")}>
            <p className="text-xs">{nombre}</p>
            <p className="text-xl font-bold">{kg(valor)}</p>
            {s && <p className="text-[13px]">Margen bruto {usd(margenBruto(valor, s))}/ha</p>}
          </div>
        ))}
      </div>
      <p>
        Con estas entradas, se estima un 80 % de probabilidad de que el rinde quede entre {kg(x.p10)} y {kg(x.p90)}, con valor central de {kg(x.p50)}.
        {s ? ` Con menos de ${kg(rindeIndiferencia(s))} el margen bruto sería negativo.` : ""}
      </p>
      <h3 className="text-base">Entradas usadas</h3>
      {/* TODO(CUU16): guardar la foto de las entradas de cada predicción. */}
      {x.version < p.version && <Mensaje tono="advertencia">Es una predicción histórica. La demostración no guarda las entradas con las que se calculó; abajo figuran las actuales.</Mensaje>}
      <dl className="divide-y divide-divisor text-sm">
        {entradas.map(([dato, valor, origen]) => (
          <div key={dato} className="grid gap-1 py-2 sm:grid-cols-[9rem_1fr_auto] sm:items-center sm:gap-3">
            <dt className="text-texto-secundario">{dato}</dt>
            <dd>{valor}</dd>
            <dd><Insignia tono={origen === "Declarado" || origen === "Informado" ? "advertencia" : "info"}>{origen}</Insignia></dd>
          </div>
        ))}
      </dl>
      <h3 className="text-base">Limitaciones del modelo</h3>
      <p className="text-sm">Una versión se habilita para {especie.toLowerCase()} solo con una precisión mínima del 80 %. No contempla granizo, plagas ni manejo distinto del declarado.</p>
    </Ventana>
  );
}

function Nueva({ campania, alCerrar }: { campania: CampaniaVista; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const { plan } = useSesion();
  const planes = campania.resumen.lotes.map((l) => l.planificacion);
  const [elegida, setElegida] = useState((planes.find((p) => p.supuestos) ?? planes[0]).id);
  const [nombre, setNombre] = useState("");
  const [paso, setPaso] = useState<"datos" | "calculando" | "listo">("datos");
  const [error, setError] = useState("");
  const p = planes.find((x) => x.id === elegida)!;
  const modelo = modeloHabilitado(datos.modelos, campania.especie);
  const falta = servicioGenerarPrediccion.faltantes(datos, p);
  const chequeo: [string, string, boolean][] = [
    ["Ubicación y suelo del lote", lotePorId(p.loteId).nombre, true],
    ["Cultivar", p.cultivar, true],
    ["Fecha y densidad de siembra", `${p.fechaSiembra ?? p.fechaPrevista} · ${numero(p.densidad)} ${p.unidadDensidad}`, true],
    ["Antecesor", p.antecesor, true],
    ["Supuestos económicos", p.supuestos ? `USD ${p.supuestos.precio}/t · costos USD ${p.supuestos.costosDirectos}/ha` : "Sin definir", !!p.supuestos],
    ["Versión de modelo habilitada", modelo ? `${etiquetaModelo(modelo)} (precisión ${porcentaje(modelo.precision!)})` : "Sin versión para el ámbito", !!modelo],
  ];

  const calcular = () => {
    setPaso("calculando");
    // Demora que simula el servicio de predicción. Cerrar la ventana cancela el pedido.
    window.setTimeout(() => {
      if (!document.getElementById("calculando-prediccion")) return;
      const r = servicioGenerarPrediccion.generar(datos, plan, p.id, nombre);
      if (!r.ok) { setError(r.error); setPaso("datos"); return; }
      guardar(r.datos);
      setPaso("listo");
      toast.success(`Predicción guardada para ${lotePorId(p.loteId).nombre}.`);
    }, 1300);
  };

  return (
    <Ventana titulo="Nueva predicción" descripcion="Rendimiento y margen en P10, P50 y P90 para un lote." alCerrar={alCerrar}>
      {paso === "datos" && (
        <>
          <Seleccion etiqueta="Planificación" value={elegida} onChange={(e) => { setElegida(e.target.value); setError(""); }} opciones={opcionesLote(planes)} />
          <Entrada etiqueta="Nombre de la predicción" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Por ejemplo: Base octubre" />
          <h3 className="text-base">Verificación de entradas</h3>
          <ul className="flex flex-col gap-2">
            {chequeo.map(([dato, valor, listo]) => (
              <li key={dato} className="flex items-start gap-2.5 text-sm">
                <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-superficie", listo ? "bg-accion" : "bg-error-texto")}>
                  {listo ? <Check aria-label="Disponible" className="size-3.5" /> : <CircleAlert aria-label="Falta" className="size-3.5" />}
                </span>
                <span><strong>{dato}</strong><span className="block text-texto-secundario">{valor}</span></span>
              </li>
            ))}
          </ul>
          {falta && <Mensaje tono="error">{falta}</Mensaje>}
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={alCerrar}>Cancelar</Button>
            {!p.supuestos && <Button asChild variant="outline"><Link href={`/campanias/${campania.id}/supuestos`}>Definir supuestos</Link></Button>}
            <Button disabled={!!falta} onClick={calcular}>Confirmar y calcular</Button>
          </div>
        </>
      )}
      {paso === "calculando" && (
        <p id="calculando-prediccion" role="status" className="flex items-center gap-3 py-6">
          <LoaderCircle aria-hidden="true" className="size-6 animate-spin text-accion" />Calculando P10, P50 y P90…
        </p>
      )}
      {paso === "listo" && (
        <>
          <Mensaje tono="exito">Predicción guardada con su versión de modelo. Los valores son de demostración: todavía no se ejecuta un modelo real.</Mensaje>
          <Button className="self-end justify-self-end" onClick={alCerrar}>Ver resultados</Button>
        </>
      )}
    </Ventana>
  );
}

function Externa({ campania, alCerrar }: { campania: CampaniaVista; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const planes = campania.resumen.lotes.map((l) => l.planificacion);
  const [f, setF] = useState<FormularioRecomendacion>({ planificacionId: planes[0].id, fuente: "", fecha: "", valor: "", unidad: "qq/ha" });
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<ReturnType<typeof servicioCompararRecomendacionExterna.registrar> | null>(null);
  const cambiar = (c: Partial<FormularioRecomendacion>) => { setF({ ...f, ...c }); setError(""); setResultado(null); };
  const comparacion = resultado?.ok ? resultado.comparacion : null;
  const signo = (n: number) => (n >= 0 ? "+" : "−");

  return (
    <Ventana titulo="Comparar una recomendación externa" descripcion="Registrá el informe de un asesor o de un semillero y contrastalo con tu predicción vigente." alCerrar={alCerrar}>
      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const r = servicioCompararRecomendacionExterna.registrar(datos, f);
          if (!r.ok) return setError(r.error);
          guardar(r.datos);
          setResultado(r);
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Seleccion etiqueta="Lote" value={f.planificacionId} onChange={(e) => cambiar({ planificacionId: e.target.value })} opciones={opcionesLote(planes)} />
          <Entrada etiqueta="Fuente" value={f.fuente} onChange={(e) => cambiar({ fuente: e.target.value })} placeholder="Asesor, semillero, informe" />
          <Entrada etiqueta="Fecha del informe" type="date" max={aIso(HOY_DEMO)} value={f.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
          <Entrada etiqueta="Rendimiento esperado" type="number" min="0" value={f.valor} onChange={(e) => cambiar({ valor: e.target.value })} />
          <Seleccion etiqueta="Unidad" value={f.unidad} onChange={(e) => cambiar({ unidad: e.target.value as FormularioRecomendacion["unidad"] })} opciones={[{ valor: "kg/ha", texto: "kg/ha" }, { valor: "qq/ha", texto: "qq/ha" }, { valor: "t/ha", texto: "t/ha" }, { valor: "% zonal", texto: "% sobre el promedio zonal" }]} />
        </div>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        {resultado?.ok && resultado.motivo && <Mensaje tono="info">La recomendación quedó registrada. {resultado.motivo}</Mensaje>}
        {comparacion && (
          <div aria-live="polite" className="flex flex-col gap-2">
            <dl className="grid gap-2 sm:grid-cols-3">
              {[
                ["Recomendación externa", kg(comparacion.externaKgHa)],
                ["Tu predicción (P50)", kg(comparacion.propia.p50)],
                ["Diferencia", `${signo(comparacion.diferencia)}${kg(Math.abs(comparacion.diferencia))} (${signo(comparacion.diferencia)}${Math.abs((comparacion.diferencia / comparacion.propia.p50) * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 })} %)`],
              ].map(([dato, valor]) => (
                <div key={dato} className="rounded-xl bg-superficie-hundida p-3"><dt className="text-xs text-texto-secundario">{dato}</dt><dd className="font-bold">{valor}</dd></div>
              ))}
            </dl>
            <p className="text-[13px] text-texto-secundario">Externa: {f.fuente}, {f.valor} {f.unidad}. Propia: «{comparacion.propia.nombre}», {comparacion.propia.modelo}, planificación v{comparacion.version}.</p>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={alCerrar}>Cerrar</Button>
          <Button type="submit" disabled={!!resultado}>Registrar y comparar</Button>
        </div>
      </form>
    </Ventana>
  );
}

export function PestaniaPredicciones({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const { datos } = useDatos();
  const { plan, capacidades, modo } = useSesion();
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const [ventana, setVentana] = useState<"nueva" | "comparar" | "externa" | null>(null);
  const [detalle, setDetalle] = useState<string | null>(null);
  const [avisoComparar, setAviso] = useState(false);

  const planes = campania.resumen.lotes.map((l) => l.planificacion);
  const planDe = (id: string) => planes.find((p) => p.id === id)!;
  const propias = modo === "vacio" ? [] : datos.predicciones.filter((x) => planes.some((p) => p.id === x.planificacionId));
  const elegidas = propias.filter((x) => marcadas.includes(x.id));
  const puedeGenerar = editable && capacidades.gestionaCampanias;
  const enDetalle = propias.find((x) => x.id === detalle);

  const superficies = [...new Set(elegidas.map((x) => planDe(x.planificacionId).superficieHa))];
  const diferencias = [
    superficies.length > 1 && `superficies distintas (${superficies.join(" y ")} ha): compará también el margen total`,
    new Set(elegidas.map((x) => x.modelo)).size > 1 && "versiones de modelo distintas",
    elegidas.some((x) => x.version < planDe(x.planificacionId).version) && "incluye una predicción histórica de una planificación anterior",
  ].filter(Boolean);

  const fila = (dato: string, valor: (x: Prediccion, p: Planificacion) => string, riesgo?: (x: Prediccion, p: Planificacion) => boolean) => ({
    dato, valores: elegidas.map((x) => ({ texto: valor(x, planDe(x.planificacionId)), riesgo: riesgo?.(x, planDe(x.planificacionId)) })),
  });

  return (
    <section aria-labelledby="t-predicciones" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="t-predicciones" className="text-2xl text-titulo">Predicciones</h2>
        <div className="flex flex-wrap gap-2">
          {puedeGenerar && <Button variant="outline" onClick={() => setVentana("externa")}><MessageSquareQuote aria-hidden="true" />Recomendación externa</Button>}
          {propias.length > 0 && (
            <Button variant="outline" onClick={() => { if (elegidas.length < 2) setAviso(true); else setVentana("comparar"); }}>
              <GitCompareArrows aria-hidden="true" />Comparar ({elegidas.length})
            </Button>
          )}
          {puedeGenerar && <Button onClick={() => setVentana("nueva")}><Plus aria-hidden="true" />Nueva predicción</Button>}
        </div>
      </div>
      <p className="max-w-[75ch] text-sm text-texto-secundario"><Ayuda termino="percentiles" className="ml-0 mr-1" />P50 es el valor central; P10 y P90, el rango probable bajo y alto. La línea roja punteada es el rinde de indiferencia (margen bruto cero).</p>

      {!capacidades.gestionaCampanias && (
        <Limite tipo="limite" titulo="Las predicciones guardadas requieren un plan pago" texto={`En el plan ${plan} tenés una predicción rápida que se muestra en pantalla y no se guarda.`}>
          <Button asChild><Link href="/prediccion-rapida">Hacer predicción rápida</Link></Button>
          {capacidades.gestionaSuscripcion && <Button asChild variant="outline"><Link href="/cuenta">Ver planes</Link></Button>}
        </Limite>
      )}
      {avisoComparar && elegidas.length < 2 && <Mensaje tono="error">Elegí al menos dos predicciones para comparar.</Mensaje>}

      {propias.length === 0 ? (
        <Vacio titulo="Esta campaña no tiene resultados" texto="Generá una predicción para cada lote a partir de su planificación y sus supuestos económicos.">
          {puedeGenerar && <Button onClick={() => setVentana("nueva")}>Generar predicción</Button>}
        </Vacio>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          {planes.map((p) => {
            const lista = propias.filter((x) => x.planificacionId === p.id).sort((a, b) => b.version - a.version);
            return (
              <section key={p.id} aria-label={lotePorId(p.loteId).nombre} className={cn(tarjetaClase, "flex flex-col gap-3")}>
                <div>
                  <h3 className="text-lg">{lotePorId(p.loteId).nombre} · {p.superficieHa} ha</h3>
                  <p className="text-[13px] text-texto-secundario">{p.cultivar} · planificación v{p.version}</p>
                </div>
                {lista.length === 0 && <p className="text-sm text-texto-secundario">{p.supuestos ? "Sin predicciones para este lote." : "Sin predicciones: faltan los supuestos económicos de este lote."}</p>}
                <ul className="flex flex-col gap-3">
                  {lista.map((x) => (
                    <TarjetaPrediccion key={x.id} prediccion={x} planificacion={p} escala={ESCALA[campania.especie]} marcada={marcadas.includes(x.id)} alVer={() => setDetalle(x.id)} alMarcar={() => setMarcadas((m) => (m.includes(x.id) ? m.filter((i) => i !== x.id) : [...m, x.id]))} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
      <p className="text-[13px] text-texto-secundario">Datos de demostración: todavía no se ejecuta un modelo predictivo real.</p>

      {enDetalle && <Detalle prediccion={enDetalle} planificacion={planDe(enDetalle.planificacionId)} especie={campania.especie} alCerrar={() => setDetalle(null)} />}
      {ventana === "nueva" && <Nueva campania={campania} alCerrar={() => setVentana(null)} />}
      {ventana === "externa" && <Externa campania={campania} alCerrar={() => setVentana(null)} />}
      {ventana === "comparar" && (
        <Ventana titulo="Comparar predicciones" descripcion="En rojo, los casos en que el P10 no alcanza el rinde de indiferencia." alCerrar={() => setVentana(null)} ancha>
          {diferencias.length > 0 && <Mensaje tono="advertencia">Atención: {diferencias.join("; ")}.</Mensaje>}
          <TablaComparacion
            etiqueta="Comparación de predicciones"
            columnas={elegidas.map((x) => `${lotePorId(planDe(x.planificacionId).loteId).nombre} · ${x.nombre}`)}
            filas={[
              fila("Superficie", (_, p) => `${p.superficieHa} ha`),
              fila("Versión de modelo", (x) => x.modelo.split(" · ").pop()!),
              fila("Precio de venta", (_, p) => (p.supuestos ? `USD ${p.supuestos.precio}/t` : "—")),
              fila("P10", (x) => kg(x.p10), (x, p) => !!p.supuestos && x.p10 < rindeIndiferencia(p.supuestos)),
              fila("P50", (x) => kg(x.p50)),
              fila("P90", (x) => kg(x.p90)),
              fila("Margen P50 por ha", (x, p) => (p.supuestos ? usd(margenBruto(x.p50, p.supuestos)) : "—")),
              fila("Margen P50 total", (x, p) => (p.supuestos ? usd(margenBruto(x.p50, p.supuestos) * p.superficieHa) : "—")),
              fila("Rinde de indiferencia", (_, p) => (p.supuestos ? kg(rindeIndiferencia(p.supuestos)) : "—")),
            ]}
          />
        </Ventana>
      )}
    </section>
  );
}
