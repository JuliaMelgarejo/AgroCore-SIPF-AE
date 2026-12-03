"use client";

import { botonDestacado } from "@/components/comunes/estilos";
import { PreguntaPerfil } from "@/components/comunes/perfil-uso";
import { tiene } from "@/dominio/perfil-uso";
import { AccesosAlquiler } from "./accesos-alquiler";
import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChartNoAxesColumn, List, Map as IconoMapa, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Vacio } from "@/components/comunes/estados";
import { useDatos } from "@/components/comunes/datos";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { AVISOS_DEMO, CICLO_DEMO } from "@/datos/demo";
import { numero } from "@/dominio/calculos";
import { cn } from "@/lib/utils";
import { GraficoRindes } from "./grafico-rindes";
import { Mapa } from "./mapa";
import { TarjetasCampania } from "./tarjetas-campania";
import { armarCampanias, loteDeAlerta, lotePorId, type Seleccion } from "./modelo";
import { CapaAlquileres, FichaAviso, FichaCampania, FichaLote, FiltroCampanias, filtrarCampanias, ListaAlertas } from "./paneles";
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
  const zonaMapa = useRef<HTMLDivElement>(null);

  const { datos } = useDatos();
  const campanias = useMemo(() => armarCampanias(capacidades, datos), [capacidades, datos]);
  const consultado = modo !== "cargando" && modo !== "error";
  const vacio = modo === "vacio" || (consultado && datos.establecimientos.length === 0);
  const verAlquiler = alquilerElegido ?? (esPlano || tiene(datos.perfilUso, "buscaAlquilar"));
  const cantidadAlertas = campanias.reduce((a, c) => a + c.alertas.length, 0);
  const totalHa = repositorioBaseProductiva.establecimientos().reduce((a, e) => a + e.superficieHa, 0);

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

  const verEstablecimiento = (id: string) => {
    setEstablecimiento(id);
    setSeleccion(null);
  };

  const elegida = seleccion?.tipo === "campania" ? campanias.find((c) => c.id === seleccion.id) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto
        foto="/fotos/soja.jpg"
        titulo="Mis"
        resaltado="campos"
        texto={vacio ? "Registrá tu primer campo para empezar" : `${datos.cuenta.titular} · ciclo ${CICLO_DEMO}`}
        acciones={
          <>
            <div role="group" aria-label="Cómo ver las campañas" className="flex rounded-full bg-superficie p-1 text-texto">
              {([["mapa", IconoMapa, "Mapa"], ["lista", List, "Lista"]] as const).map(([v, Icono, texto]) => (
                <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className={cn("flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-medium", vista === v ? "bg-bosque text-superficie" : "hover:bg-superficie-hundida")}>
                  <Icono aria-hidden="true" className="size-4.5" />
                  {texto}
                </button>
              ))}
            </div>
            <Button asChild size="lg" className={botonDestacado}>
              <Link href="/campanias/nueva"><Plus aria-hidden="true" />Nueva campaña</Link>
            </Button>
          </>
        }
      >
        {!vacio && (
          <dl className="grid grid-cols-3 gap-x-6 md:gap-x-10">
            {([
              [numero(totalHa), "hectáreas"],
              [String(campanias.filter((c) => c.activa).length), "campañas activas"],
              [String(cantidadAlertas), "alertas hoy"],
            ] as const).map(([valor, etiqueta]) => (
              <div key={etiqueta} className="flex flex-col-reverse">
                <dt className="text-xs text-rocio md:text-sm">{etiqueta}</dt>
                <dd className="text-3xl font-bold tabular-nums text-superficie md:text-4xl">{valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </EncabezadoFoto>

      <PreguntaPerfil />
      <AccesosAlquiler />

      {esPlano && (
        <section className="sobre-oscuro flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-bosque px-5 py-4 text-superficie">
          <div className="max-w-[65ch]">
            <h2 className="text-lg">Estás en el plan {plan}</h2>
            <p className="text-rocio">{datos.campanias.length > 0 && "Tus campañas quedan en solo lectura. "}Usá tu predicción rápida o activá la capa de campos en alquiler en el mapa.</p>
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
          <div ref={zonaMapa} className="flex scroll-mt-4 flex-col gap-4">
            {!vacio && (
              <nav aria-label="Establecimientos" className="-mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
                <ul className="flex min-w-max gap-2">
                  {[{ id: "todos", nombre: "Todos los campos" }, ...repositorioBaseProductiva.establecimientos()].map((e) => (
                    <li key={e.id}>
                      <button type="button" aria-current={establecimiento === e.id ? "true" : undefined} onClick={() => verEstablecimiento(e.id)} className={cn("min-h-11 cursor-pointer whitespace-nowrap rounded-full px-5 text-sm font-medium shadow-sm", establecimiento === e.id ? "bg-bosque text-superficie" : "bg-superficie hover:bg-superficie-hundida")}>
                        {e.nombre}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
              <section aria-label="Mapa de campos y campañas" className="relative h-[70dvh] min-h-[460px] overflow-hidden rounded-3xl bg-bosque shadow-md xl:h-[640px]">
                <Mapa campanias={campanias} establecimiento={establecimiento} seleccion={seleccion} verAlertas={verAlertas} verAlquiler={verAlquiler} vacio={vacio} alElegir={elegir} alElegirEstablecimiento={verEstablecimiento} />
                {!vacio && (
                  <>
                    <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="pointer-events-auto">
                        {establecimiento !== "todos" && (
                          <Button variant="outline" className="rounded-full shadow-lg" onClick={() => verEstablecimiento("todos")}>
                            <ArrowLeft aria-hidden="true" />Todos los campos
                          </Button>
                        )}
                      </div>
                      <div role="group" aria-label="Capas del mapa" className="pointer-events-auto ml-auto flex flex-wrap justify-end gap-2">
                        <BotonCapa activa={verAlertas} alCambiar={() => setVerAlertas(!verAlertas)} color="bg-error-texto">Alertas ({cantidadAlertas})</BotonCapa>
                        <BotonCapa activa={verAlquiler} alCambiar={() => { setAlquiler(!verAlquiler); if (!verAlquiler) setEstablecimiento("todos"); if (seleccion?.tipo === "aviso") setSeleccion(null); }} color="bg-ambar">En alquiler ({AVISOS_DEMO.length})</BotonCapa>
                      </div>
                    </div>
                    <button type="button" onClick={() => setGrafico(true)} className="absolute bottom-10 left-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-superficie px-4 text-sm font-semibold shadow-lg hover:bg-superficie-hundida">
                      <ChartNoAxesColumn aria-hidden="true" className="size-4.5" />
                      Rinde P10–P90
                    </button>
                  </>
                )}
                {vacio && (
                  <div className="absolute inset-0 flex items-center justify-center bg-bosque/45 p-4">
                    <Vacio Icono={MapPin} titulo="Todavía no registraste campos" texto="Dibujá tu primer establecimiento con sus lotes para planificar campañas y verlas en este mapa.">
                      <Button asChild><Link href="/campos">Registrar un campo</Link></Button>
                      <Button variant="outline" onClick={() => setAlquiler(true)}>Ver campos en alquiler</Button>
                    </Vacio>
                  </div>
                )}
              </section>

              <aside aria-label="Detalle" aria-live="polite" className="flex min-w-0 flex-col gap-4 xl:max-h-[640px] xl:overflow-y-auto">
                {elegida ? (
                  <FichaCampania campania={elegida} conSeguimiento={capacidades.tieneSeguimiento} alVolver={() => setSeleccion(null)} />
                ) : seleccion?.tipo === "lote" ? (
                  <FichaLote loteId={seleccion.id} campanias={campanias} alElegir={elegir} alVolver={() => setSeleccion(null)} />
                ) : seleccion?.tipo === "aviso" ? (
                  <FichaAviso avisoId={seleccion.id} alVolver={() => setSeleccion(null)} />
                ) : verAlquiler ? (
                  <CapaAlquileres alElegir={elegir} />
                ) : (
                  <ListaAlertas campanias={vacio || !verAlertas ? [] : campanias} alElegir={elegir} />
                )}
              </aside>
            </div>
            {!vacio && <p className="text-xs text-texto-secundario">Ubicaciones y límites de ejemplo: no corresponden a parcelas reales.</p>}
          </div>

          <section aria-labelledby="t-campanias" className="flex flex-col gap-4 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="t-campanias" className="text-3xl font-medium text-titulo">
                Tus <strong className="font-bold">campañas</strong>
              </h2>
              {!vacio && <FiltroCampanias filtro={filtro} alFiltrar={setFiltro} />}
            </div>
            {vacio ? (
              <Vacio titulo="Todavía no hay campañas" texto="Una campaña reúne un cultivo de una especie en un ciclo, sobre uno o más lotes.">
                <Button asChild><Link href="/campanias/nueva">Registrar la primera</Link></Button>
              </Vacio>
            ) : (
              <TarjetasCampania
                campanias={filtrarCampanias(campanias, filtro)}
                elegida={elegida?.id}
                alElegir={(id) => {
                  elegir({ tipo: "campania", id });
                  zonaMapa.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
                }}
              />
            )}
          </section>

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
        Datos actualizados: {datos.fuentes.filter((f) => f.enSeguimiento).map((f) => `${f.nombre} ${f.ultimoDato.slice(0, 5)}${f.pendiente ? " (pendiente)" : ""}`).join(" · ")}.
        {datos.fuentes.some((f) => f.enSeguimiento && f.pendiente) && " Las fuentes pendientes usan su último dato válido."}
      </p>

      <GraficoRindes abierto={grafico} alCerrar={() => setGrafico(false)} campanias={campanias} inicial={elegida?.id} />
    </div>
  );
}
