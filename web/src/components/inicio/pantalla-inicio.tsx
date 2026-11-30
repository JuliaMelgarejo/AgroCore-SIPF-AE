"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChartNoAxesColumn, List, Map as IconoMapa, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import { Cargando, ErrorEstado, Vacio } from "@/components/comunes/estados";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { AVISOS_DEMO, CICLO_DEMO, CUENTA_DEMO, ESTABLECIMIENTOS_DEMO, FUENTES_DEMO } from "@/datos/demo";
import { numero } from "@/dominio/calculos";
import { cn } from "@/lib/utils";
import { GraficoRindes } from "./grafico-rindes";
import { MapaCampos } from "./mapa-campos";
import { armarCampanias, loteDeAlerta, lotePorId, plural, type Seleccion } from "./modelo";
import { CapaAlquileres, FichaAviso, FichaCampania, FichaLote, FiltroCampanias, filtrarCampanias, ListaCampanias } from "./paneles";
import { TablaCampanias, TablaLotes } from "./tablas";

function BotonCapa({ activa, alCambiar, color, children }: { activa: boolean; alCambiar: () => void; color: string; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={activa} onClick={alCambiar} className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 bg-superficie px-3.5 text-sm font-semibold shadow-md", activa ? "border-bosque" : "border-transparent text-texto-secundario")}>
      <span aria-hidden="true" className={cn("size-2.5 rounded-full", color, !activa && "opacity-40")} />
      {children}
    </button>
  );
}

export function PantallaInicio() {
  const { plan, modo, capacidades, cambiar } = useSesion();
  const esPlano = capacidades.tienePrediccionRapida;
  const [vista, setVista] = useState<"mapa" | "lista">("mapa");
  const [establecimiento, setEstablecimiento] = useState("todos");
  const [seleccion, setSeleccion] = useState<Seleccion>(null);
  const [filtro, setFiltro] = useState<"activas" | "todas">("activas");
  const [verAlertas, setVerAlertas] = useState(true);
  const [alquilerElegido, setAlquiler] = useState<boolean | null>(null);
  const [grafico, setGrafico] = useState(false);

  const campanias = useMemo(() => armarCampanias(capacidades), [capacidades]);
  const vacio = modo === "vacio";
  const verAlquiler = alquilerElegido ?? esPlano;
  const cantidadAlertas = campanias.reduce((a, c) => a + c.alertas.length, 0);
  const totalHa = ESTABLECIMIENTOS_DEMO.reduce((a, e) => a + e.superficieHa, 0);

  const elegir = (s: NonNullable<Seleccion>) => {
    setSeleccion(s);
    setVista("mapa");
    if (s.tipo === "lote") setEstablecimiento(lotePorId(s.id).establecimientoId);
    if (s.tipo === "aviso") {
      setEstablecimiento("todos");
      setAlquiler(true);
    }
    if (s.tipo === "campania") {
      const campania = campanias.find((c) => c.id === s.id)!;
      const conAlerta = campania.alertas.length === 1 ? loteDeAlerta(campania.alertas[0]) : undefined;
      const propios = [...new Set(campania.lotes.map((l) => lotePorId(l).establecimientoId))];
      setEstablecimiento(conAlerta ? lotePorId(conAlerta).establecimientoId : propios.length === 1 ? propios[0] : "todos");
    }
  };

  const elegida = seleccion?.tipo === "campania" ? campanias.find((c) => c.id === seleccion.id) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3 md:pr-16">
        <div>
          <h1 className="text-[28px] leading-tight text-titulo">Mis campos</h1>
          <p className="text-texto-secundario">
            {vacio ? "Registrá tu primer campo para empezar" : `${CUENTA_DEMO.titular} · ${plural(ESTABLECIMIENTOS_DEMO.length, "establecimiento", "establecimientos")} · ${numero(totalHa)} ha · ciclo ${CICLO_DEMO}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Cómo ver las campañas" className="flex rounded-lg border border-borde-control bg-superficie p-0.5">
            {([["mapa", IconoMapa, "Mapa"], ["lista", List, "Lista"]] as const).map(([v, Icono, texto]) => (
              <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className={cn("flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm", vista === v ? "bg-ambar font-semibold" : "hover:bg-superficie-hundida")}>
                <Icono aria-hidden="true" className="size-4.5" />
                {texto}
              </button>
            ))}
          </div>
          <Button asChild><Link href="/campanias/nueva"><Plus aria-hidden="true" />Nueva campaña</Link></Button>
        </div>
      </header>

      {esPlano && (
        <section className="sobre-oscuro flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bosque px-5 py-4 text-superficie">
          <div className="max-w-[65ch]">
            <h2 className="text-lg">Estás en el plan {plan}</h2>
            <p className="text-rocio">Tus campañas quedan en solo lectura. Usá tu predicción rápida o activá la capa de campos en alquiler en el mapa.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild className="bg-ambar text-texto hover:bg-ambar/90"><Link href="/prediccion-rapida">Predicción rápida</Link></Button>
            <Button asChild variant="outline" className="border-bosque-borde bg-transparent text-superficie hover:bg-bosque-suave hover:text-superficie"><Link href="/cuenta">Ver planes</Link></Button>
          </div>
        </section>
      )}

      {modo === "cargando" && <Cargando texto="Cargando tus campos y campañas…" />}
      {modo === "error" && (
        <ErrorEstado titulo="No pudimos cargar tus campos" texto="Revisá tu conexión y volvé a intentar. No se perdió ningún dato confirmado." alReintentar={() => toast.info("Reintentando… (simulado)", { action: { label: "Ver datos", onClick: () => cambiar({ modo: "normal" }) } })} />
      )}

      {(modo === "normal" || vacio) && vista === "mapa" && (
        <>
          {!vacio && (
            <nav aria-label="Establecimientos" className="-mb-2 overflow-x-auto border-b border-divisor [scrollbar-width:none]">
              <ul className="flex min-w-max gap-1">
                {[{ id: "todos", nombre: "Todos los campos" }, ...ESTABLECIMIENTOS_DEMO].map((e) => (
                  <li key={e.id}>
                    <button type="button" aria-current={establecimiento === e.id ? "true" : undefined} onClick={() => { setEstablecimiento(e.id); setSeleccion(null); }} className={cn("min-h-11 cursor-pointer whitespace-nowrap border-b-[3px] px-3.5 font-heading text-sm", establecimiento === e.id ? "border-ambar font-semibold" : "border-transparent font-medium text-texto-secundario hover:text-texto")}>
                      {e.nombre}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
            <section aria-label="Mapa de campos y campañas" className="flex flex-col gap-2 xl:sticky xl:top-4">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-divisor sm:aspect-[1000/660]">
                <MapaCampos campanias={campanias} establecimiento={establecimiento} seleccion={seleccion} verAlertas={verAlertas} verAlquiler={verAlquiler} vacio={vacio} alElegir={elegir} />
                {!vacio && (
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
                    <div className="pointer-events-auto">
                      {establecimiento !== "todos" && (
                        <Button variant="outline" className="shadow-md" onClick={() => { setEstablecimiento("todos"); setSeleccion(null); }}>
                          <ArrowLeft aria-hidden="true" />Todos los campos
                        </Button>
                      )}
                    </div>
                    <div role="group" aria-label="Capas del mapa" className="pointer-events-auto ml-auto flex flex-wrap justify-end gap-2">
                      <BotonCapa activa={verAlertas} alCambiar={() => setVerAlertas(!verAlertas)} color="bg-error-texto">Alertas ({cantidadAlertas})</BotonCapa>
                      <BotonCapa activa={verAlquiler} alCambiar={() => { setAlquiler(!verAlquiler); if (!verAlquiler) setEstablecimiento("todos"); if (seleccion?.tipo === "aviso") setSeleccion(null); }} color="bg-ambar">En alquiler ({AVISOS_DEMO.length})</BotonCapa>
                    </div>
                  </div>
                )}
                {!vacio && (
                  <button type="button" onClick={() => setGrafico(true)} className="absolute bottom-3 left-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-bosque px-3.5 text-sm font-semibold text-superficie shadow-md hover:bg-bosque-suave">
                    <ChartNoAxesColumn aria-hidden="true" className="size-4.5" />
                    Rinde P10–P90
                  </button>
                )}
                {vacio && (
                  <div className="absolute inset-0 flex items-center justify-center bg-bosque/35 p-4">
                    <Vacio Icono={MapPin} titulo="Todavía no registraste campos" texto="Dibujá tu primer establecimiento con sus lotes para planificar campañas y verlas en este mapa.">
                      <Button asChild><Link href="/campos">Registrar un campo</Link></Button>
                      <Button variant="outline" onClick={() => setAlquiler(true)}>Ver campos en alquiler</Button>
                    </Vacio>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                {!vacio && campanias.filter((c) => (c.activa || c.congelada) && c.cicloAgricola === CICLO_DEMO).map((c) => (
                  <span key={c.id} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="size-3 rounded-sm ring-1 ring-texto/25" style={{ background: c.color }} />
                    {c.nombre.replace(` ${CICLO_DEMO}`, "")}
                  </span>
                ))}
                {!vacio && <span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-3 rounded-sm border-2 border-dashed border-trigo" />Tu campo en alquiler</span>}
                <span className="ml-auto text-texto-secundario">Mapa ilustrativo · datos de ejemplo</span>
              </div>
              {verAlquiler && establecimiento !== "todos" && <p className="text-[13px] text-texto-secundario">Volvé a «Todos los campos» para ver los avisos de la zona.</p>}
            </section>

            <aside aria-label="Detalle" className="flex min-w-0 flex-col gap-4" aria-live="polite">
              {elegida ? (
                <FichaCampania campania={elegida} conSeguimiento={capacidades.tieneSeguimiento} alVolver={() => setSeleccion(null)} />
              ) : seleccion?.tipo === "lote" ? (
                <FichaLote loteId={seleccion.id} campanias={campanias} alElegir={elegir} alVolver={() => setSeleccion(null)} />
              ) : seleccion?.tipo === "aviso" ? (
                <FichaAviso avisoId={seleccion.id} alVolver={() => setSeleccion(null)} />
              ) : (
                <>
                  {verAlquiler && <CapaAlquileres alElegir={elegir} />}
                  <ListaCampanias campanias={campanias} filtro={filtro} alFiltrar={setFiltro} alElegir={elegir} verAlertas={verAlertas} vacio={vacio} />
                </>
              )}
            </aside>
          </div>

          <TablaLotes campanias={campanias} seleccion={seleccion} establecimiento={establecimiento} vacio={vacio} alElegir={elegir} />
        </>
      )}

      {(modo === "normal" || vacio) && vista === "lista" && (
        <div className="flex flex-col gap-3">
          {vacio ? (
            <Vacio titulo="Todavía no hay campañas" texto="Registrá la primera para planificar, predecir y simular.">
              <Button asChild><Link href="/campanias/nueva">Registrar campaña</Link></Button>
            </Vacio>
          ) : (
            <>
              <div className="self-start"><FiltroCampanias filtro={filtro} alFiltrar={setFiltro} /></div>
              <TablaCampanias campanias={filtrarCampanias(campanias, filtro)} />
              {filtrarCampanias(campanias, filtro).length === 0 && <p className="text-texto-secundario">No hay campañas con este filtro.</p>}
            </>
          )}
        </div>
      )}

      <p className="text-[13px] text-texto-secundario">
        Datos actualizados: {FUENTES_DEMO.map((f) => `${f.nombre} ${f.ultimoDato.slice(0, 5)}${f.pendiente ? " (pendiente)" : ""}`).join(" · ")}.
        {FUENTES_DEMO.some((f) => f.pendiente) && " Las fuentes pendientes usan su último dato válido."}
      </p>

      <GraficoRindes abierto={grafico} alCerrar={() => setGrafico(false)} campanias={campanias} inicial={elegida?.id} />
    </div>
  );
}
