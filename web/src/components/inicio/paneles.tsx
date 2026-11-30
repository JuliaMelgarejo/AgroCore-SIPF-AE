"use client";

import Link from "next/link";
import { ArrowLeft, ChevronRight, Plus, Search, TriangleAlert } from "lucide-react";
import { InsigniaCampania, Insignia } from "@/components/comunes/insignias";
import { Limite, Vacio } from "@/components/comunes/estados";
import { Button } from "@/components/ui/button";
import { AVISOS_DEMO, CICLO_DEMO, PRECIO_SOJA_DEMO, SEGUIMIENTOS_DEMO } from "@/datos/demo";
import { numero, quintalesAUsd, usd } from "@/dominio/calculos";
import { cn } from "@/lib/utils";
import { campaniasDeLote, establecimientoPorId, estaOfrecido, lotePorId, plural, proximoPaso, type CampaniaVista, type Seleccion } from "./modelo";

type Elegir = (s: NonNullable<Seleccion>) => void;
const tarjeta = "rounded-2xl border border-divisor bg-superficie";

export const Punto = ({ color, className }: { color: string; className?: string }) => (
  <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full ring-1 ring-texto/25", className)} style={{ background: color }} />
);

function Volver({ texto = "Campañas", alVolver }: { texto?: string; alVolver: () => void }) {
  return (
    <button type="button" onClick={alVolver} className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start font-semibold text-accion hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" />
      {texto}
    </button>
  );
}

function Filas({ filas }: { filas: { dato: string; valor: React.ReactNode; origen?: string }[] }) {
  return (
    <dl className="flex flex-col text-sm">
      {filas.map((f) => (
        <div key={f.dato} className="flex items-baseline justify-between gap-3 border-b border-divisor py-1.5 last:border-0">
          <dt className="text-texto-secundario">
            {f.dato}
            {f.origen && <span className="block text-xs">{f.origen}</span>}
          </dt>
          <dd className="text-right font-semibold tabular-nums">{f.valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ListaCampanias({
  campanias, filtro, alFiltrar, alElegir, verAlertas, vacio,
}: {
  campanias: CampaniaVista[]; filtro: "activas" | "todas"; alFiltrar: (f: "activas" | "todas") => void; alElegir: Elegir; verAlertas: boolean; vacio: boolean;
}) {
  const alertas = verAlertas ? campanias.flatMap((c) => c.alertas.map((a) => ({ ...a, campania: c.nombre }))) : [];
  const visibles = vacio ? [] : filtrarCampanias(campanias, filtro);

  return (
    <>
      {!vacio && alertas.length > 0 && (
        <section aria-labelledby="t-alertas" className="flex flex-col gap-1 rounded-2xl bg-error-fondo p-2">
          <h2 id="t-alertas" className="flex items-center gap-2 px-2 py-1.5 text-[15px] text-error-texto">
            <TriangleAlert aria-hidden="true" className="size-4.5" />
            {plural(alertas.length, "alerta activa", "alertas activas")}
          </h2>
          <ul className="flex flex-col gap-1">
            {alertas.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => alElegir({ tipo: "campania", id: a.campaniaId })} className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl bg-superficie px-3 py-2 text-left hover:bg-superficie-hundida">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{a.tipo} · {a.lote}</span>
                    <span className="text-[13px] text-texto-secundario">{a.campania} · {a.fecha}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-texto-secundario" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="t-campanias" className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="t-campanias" className="text-lg text-titulo">Campañas {filtro === "activas" ? CICLO_DEMO : ""}</h2>
          {!vacio && <FiltroCampanias filtro={filtro} alFiltrar={alFiltrar} />}
        </div>
        {visibles.length === 0 ? (
          <Vacio titulo="Todavía no hay campañas" texto="Una campaña reúne un cultivo de una especie en un ciclo, sobre uno o más lotes.">
            <Button asChild><Link href="/campanias/nueva">Registrar la primera</Link></Button>
          </Vacio>
        ) : (
          <ul className="flex flex-col gap-2">
            {visibles.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => alElegir({ tipo: "campania", id: c.id })} className={cn(tarjeta, "flex w-full cursor-pointer items-start gap-3 p-3.5 text-left transition-[border-color,box-shadow] hover:border-borde-control hover:shadow-sm")}>
                  <Punto color={c.color} className="mt-1.5" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-heading text-[15px] font-semibold leading-snug">{c.nombre}</span>
                    <span className="text-[13px] text-texto-secundario">
                      {plural(c.lotes.length, "lote", "lotes")} · {numero(c.resumen.superficieHa)} ha · {c.establecimientos.join(" y ")}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <InsigniaCampania estado={c.estado} congelada={c.congelada} />
                      {c.alertas.length > 0 && <Insignia tono="error">{plural(c.alertas.length, "alerta", "alertas")}</Insignia>}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-right">
                    {c.resumen.margen ? (
                      <>
                        <span className={cn("font-heading text-[17px] font-semibold tabular-nums", c.resumen.margen.p50 < 0 && "text-error-texto")}>{usd(c.resumen.margen.p50)}</span>
                        <span className="text-xs text-texto-secundario">margen/ha P50{c.resumen.lotesConResultado < c.resumen.lotes.length ? " · parcial" : ""}</span>
                      </>
                    ) : (
                      <span className="text-[13px] text-texto-secundario">Sin predicción</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export const filtrarCampanias = (campanias: CampaniaVista[], filtro: "activas" | "todas") =>
  filtro === "todas" ? campanias : campanias.filter((c) => (c.activa || c.congelada) && c.cicloAgricola === CICLO_DEMO);

export function FiltroCampanias({ filtro, alFiltrar }: { filtro: "activas" | "todas"; alFiltrar: (f: "activas" | "todas") => void }) {
  return (
    <div role="group" aria-label="Filtrar campañas" className="flex rounded-lg border border-borde-control bg-superficie p-0.5">
      {(["activas", "todas"] as const).map((f) => (
        <button key={f} type="button" aria-pressed={filtro === f} onClick={() => alFiltrar(f)} className={cn("min-h-11 cursor-pointer rounded-md px-3 text-sm md:min-h-9", filtro === f ? "bg-accion font-semibold text-superficie" : "hover:bg-superficie-hundida")}>
          {f === "activas" ? "Activas" : "Todas"}
        </button>
      ))}
    </div>
  );
}

/** Margen P10 a P90 por hectárea, con USD 0 como referencia. */
function RangoMargen({ margen, color }: { margen: { p10: number; p50: number; p90: number }; color: string }) {
  const minimo = Math.min(margen.p10, 0) - 50;
  const maximo = Math.max(margen.p90, 0) + 50;
  const pos = (v: number) => ((v - minimo) / (maximo - minimo)) * 100;
  return (
    <figure className="flex flex-col gap-1.5">
      <div aria-hidden="true" className="relative h-7 rounded-md bg-superficie-hundida">
        <span className="absolute inset-y-1.5 rounded" style={{ left: `${pos(margen.p10)}%`, width: `${pos(margen.p90) - pos(margen.p10)}%`, background: color }} />
        <span className="absolute inset-y-0.5 w-[3px] -translate-x-1/2 rounded bg-texto" style={{ left: `${pos(margen.p50)}%` }} />
        <span className="absolute inset-y-0 border-l-2 border-dashed border-error-texto" style={{ left: `${pos(0)}%` }} />
      </div>
      <div className="grid grid-cols-3 text-xs tabular-nums">
        <span><span className="block text-texto-secundario">P10</span>{usd(margen.p10)}</span>
        <span className="text-center"><span className="block text-texto-secundario">P50</span><strong>{usd(margen.p50)}</strong></span>
        <span className="text-right"><span className="block text-texto-secundario">P90</span>{usd(margen.p90)}</span>
      </div>
      <figcaption className="text-xs text-texto-secundario">Margen bruto por hectárea. La línea roja punteada es USD 0.</figcaption>
    </figure>
  );
}

export function FichaCampania({ campania: c, conSeguimiento, alVolver }: { campania: CampaniaVista; conSeguimiento: boolean; alVolver: () => void }) {
  const paso = proximoPaso(c);
  const { resumen } = c;
  const unicos = (v: string[]) => [...new Set(v)].join(" · ");
  const indiferencias = resumen.lotes.flatMap((l) => (l.prediccion && l.rindeIndiferencia !== null ? [l.rindeIndiferencia] : []));
  const conSupuestos = resumen.lotes.find((l) => l.planificacion.supuestos)?.planificacion.supuestos;
  const alquilado = resumen.lotes.find((l) => l.planificacion.supuestos?.costoAlquiler);
  const seguimientos = conSeguimiento && c.estado === "En curso" && !c.congelada
    ? resumen.lotes.flatMap((l) => {
        const s = SEGUIMIENTOS_DEMO.find((x) => x.planificacionId === l.planificacion.id);
        return s ? [{ dato: lotePorId(l.planificacion.loteId).nombre, valor: `${s.etapa} · lluvia ${s.lluviaMm} de ${s.lluviaNormalMm} mm`, origen: "NASA POWER" }] : [];
      })
    : [];
  const haySiembra = resumen.lotes.some((l) => l.planificacion.fechaSiembra);

  return (
    <div className={cn(tarjeta, "flex flex-col gap-4 p-4")}>
      <Volver alVolver={alVolver} />
      <div className="flex items-start gap-2.5">
        <Punto color={c.color} className="mt-2 size-3.5" />
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <h2 className="text-xl leading-snug text-titulo">{c.nombre}</h2>
          <InsigniaCampania estado={c.estado} congelada={c.congelada} />
        </div>
      </div>

      {c.congelada && <Limite tipo="congelada" titulo="Campaña congelada" texto="Supera el cupo del plan vigente. Se consulta, pero no se edita ni se sigue (RN22)." />}

      {resumen.margen && <RangoMargen margen={resumen.margen} color={c.color} />}

      <section className="flex flex-col gap-2 rounded-xl bg-superficie-hundida p-3">
        <h3 className="text-sm">Próximo paso</h3>
        <p>{paso.texto}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild><Link href={paso.href}>{paso.boton}</Link></Button>
          <Button asChild variant="outline"><Link href={`/campanias/${c.id}/resumen`}>Abrir campaña</Link></Button>
        </div>
      </section>

      {resumen.rindeP50 !== null && (
        <section className="flex flex-col gap-1">
          <h3 className="text-sm">Resultado esperado{resumen.lotesConResultado < resumen.lotes.length ? ` (${resumen.lotesConResultado} de ${resumen.lotes.length} lotes)` : ""}</h3>
          <Filas filas={[
            { dato: "Rinde P50", valor: `${numero(resumen.rindeP50)} kg/ha`, origen: "Predicción" },
            { dato: "Rinde de indiferencia", valor: indiferencias.length ? `${unicos([Math.min(...indiferencias), Math.max(...indiferencias)].map(numero)).replace(" · ", " a ")} kg/ha` : "—", origen: "Calculado" },
          ]} />
        </section>
      )}

      <section className="flex flex-col gap-1">
        <h3 className="text-sm">Cultivo</h3>
        <Filas filas={[
          { dato: "Especie", valor: c.especie },
          { dato: "Lotes", valor: c.lotes.map((l) => lotePorId(l).nombre).join(", ") },
          { dato: "Superficie", valor: `${numero(resumen.superficieHa)} ha` },
          { dato: "Cultivar", valor: unicos(resumen.lotes.map((l) => l.planificacion.cultivar)), origen: "Ingresado" },
          { dato: haySiembra ? "Siembra" : "Siembra prevista", valor: unicos(resumen.lotes.map((l) => l.planificacion.fechaSiembra ?? l.planificacion.fechaPrevista)), origen: "Ingresado" },
        ]} />
      </section>

      {conSupuestos && (
        <section className="flex flex-col gap-1">
          <h3 className="text-sm">Supuestos</h3>
          <Filas filas={[
            { dato: "Precio de venta", valor: `USD ${conSupuestos.precio}/t`, origen: conSupuestos.fuentePrecio },
            { dato: "Costos directos", valor: `USD ${conSupuestos.costosDirectos}/ha`, origen: "Ingresado" },
            { dato: "Gastos de comercialización", valor: `${Math.round(conSupuestos.gastoProporcional * 100)} %`, origen: "Ingresado" },
            ...(alquilado ? [{ dato: "Alquiler", valor: `USD ${alquilado.planificacion.supuestos!.costoAlquiler}/ha (${lotePorId(alquilado.planificacion.loteId).nombre})`, origen: "Ingresado" }] : []),
          ]} />
        </section>
      )}

      {seguimientos.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-sm">Seguimiento</h3>
          <Filas filas={seguimientos} />
        </section>
      )}
    </div>
  );
}

export function FichaLote({ loteId, campanias, alElegir, alVolver }: { loteId: string; campanias: CampaniaVista[]; alElegir: Elegir; alVolver: () => void }) {
  const l = lotePorId(loteId);
  const propias = campaniasDeLote(campanias, loteId);
  return (
    <div className={cn(tarjeta, "flex flex-col gap-4 p-4")}>
      <Volver alVolver={alVolver} />
      <div>
        <h2 className="text-xl text-titulo">Lote {l.nombre}</h2>
        <p className="text-texto-secundario">{establecimientoPorId(l.establecimientoId).nombre} · {l.superficieHa} ha</p>
      </div>
      <Filas filas={[
        { dato: "Aptitud", valor: l.aptitud },
        { dato: "Antecesor", valor: l.antecesor },
        { dato: "Índice de Productividad", valor: l.indiceProductividad ?? "Sin cobertura", origen: l.origenIndice === "INTA" ? "Cartas de suelo INTA" : l.origenIndice === "Declarado" ? "Declarado" : undefined },
        { dato: "Ambientes", valor: l.ambientes },
        { dato: "Análisis de suelo", valor: l.analisisSuelo },
        ...(estaOfrecido(loteId) ? [{ dato: "Aviso de alquiler", valor: "Publicado" }] : []),
      ]} />
      <section className="flex flex-col gap-2">
        <h3 className="text-sm">Campañas en este lote</h3>
        {propias.length === 0 && <p className="text-sm text-texto-secundario">Ninguna en el ciclo actual.</p>}
        {propias.map((c) => (
          <button key={c.id} type="button" onClick={() => alElegir({ tipo: "campania", id: c.id })} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-divisor px-3 text-left hover:bg-superficie-hundida">
            <Punto color={c.color} />
            <span className="flex-1">{c.nombre}</span>
            <ChevronRight aria-hidden="true" className="size-4 text-texto-secundario" />
          </button>
        ))}
      </section>
      <Button asChild variant="outline" className="self-start"><Link href="/campos">Ver ficha en Campos</Link></Button>
    </div>
  );
}

const precioAviso = (precio: number, unidad: string) =>
  unidad === "USD/ha" ? `USD ${precio}/ha` : `${precio} ${unidad} (≈ USD ${numero(quintalesAUsd(precio, PRECIO_SOJA_DEMO))}/ha)`;

const EstadoConsulta = ({ consulta }: { consulta: "pendiente" | "aceptada" }) => (
  <Insignia tono={consulta === "aceptada" ? "exito" : "advertencia"}>{consulta === "aceptada" ? "Aceptada" : "Consultado"}</Insignia>
);

export function CapaAlquileres({ alElegir }: { alElegir: Elegir }) {
  return (
    <section aria-labelledby="t-alquileres" className={cn(tarjeta, "flex flex-col gap-2.5 p-4")}>
      <h2 id="t-alquileres" className="text-base text-titulo">Campos en alquiler en la zona</h2>
      <ul className="flex flex-col gap-1.5">
        {AVISOS_DEMO.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => alElegir({ tipo: "aviso", id: a.id })} className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-divisor p-2.5 text-left hover:bg-superficie-hundida">
              <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <span className="font-semibold">{a.titulo}</span>
                <span className="text-[13px] text-texto-secundario">{a.superficieUtilHa} ha · {a.precio} {a.unidad}</span>
                {a.consulta && <EstadoConsulta consulta={a.consulta} />}
              </span>
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-texto-secundario" />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button asChild><Link href="/avisos"><Plus aria-hidden="true" />Publicar mi campo</Link></Button>
        <Button asChild variant="outline"><Link href="/alquileres"><Search aria-hidden="true" />Buscar con filtros</Link></Button>
        <Button asChild variant="link"><Link href="/avisos">Mis avisos y consultas (1)</Link></Button>
      </div>
    </section>
  );
}

export function FichaAviso({ avisoId, alVolver }: { avisoId: string; alVolver: () => void }) {
  const a = AVISOS_DEMO.find((x) => x.id === avisoId)!;
  return (
    <div className={cn(tarjeta, "flex flex-col gap-4 p-4")}>
      <Volver texto="Volver" alVolver={alVolver} />
      <div className="flex flex-col items-start gap-1.5">
        <Insignia tono="info">En alquiler · ubicación aproximada</Insignia>
        <h2 className="text-xl leading-snug text-titulo">{a.titulo}</h2>
        <p className="text-texto-secundario">{a.zona} · {a.superficieUtilHa} ha agrícolas útiles</p>
      </div>
      <Filas filas={[
        { dato: "Precio", valor: precioAviso(a.precio, a.unidad) },
        { dato: "Contrato", valor: a.contrato },
        { dato: "Plazo", valor: a.plazo },
        { dato: "Disponible desde", valor: a.disponible },
        { dato: "Doble cultivo", valor: a.dobleCultivo },
        { dato: "Tu consulta", valor: a.consulta === "aceptada" ? "Aceptada: ya ves el contacto" : a.consulta === "pendiente" ? "Pendiente de respuesta" : "Sin consulta" },
      ]} />
      <div className="flex flex-wrap gap-2">
        <Button asChild><Link href="/alquileres">Ver aviso completo</Link></Button>
        <Button asChild variant="outline"><Link href="/alquileres">Evaluar viabilidad</Link></Button>
      </div>
    </div>
  );
}
