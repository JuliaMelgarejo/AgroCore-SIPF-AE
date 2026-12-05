"use client";

/** CUU34 (consultar el seguimiento), CUU35 (observaciones) y CUU14 (aplicaciones). */
import { Ayuda } from "@/components/comunes/ayuda";
import { useState } from "react";
import Link from "next/link";
import { Check, CloudRain, Eye, SprayCan, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Limite, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { useSesion } from "@/components/comunes/sesion";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { ESCALA_FENOLOGICA, INSUMOS, type Especie } from "@/datos/catalogo-demo";
import { HOY_DEMO } from "@/datos/demo";
import { margenBruto, numero, precioIndiferencia, usd } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import type { Planificacion, Seguimiento } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioRegistrarAplicacion, servicioRegistrarObservacion, type FormularioAplicacion, type FormularioObservacion } from "@/servicios/seguimiento";
import { Ventana } from "./comunes";

function Observacion({ planificacion: p, especie, etapaActual, alCerrar }: { planificacion: Planificacion; especie: Especie; etapaActual: string; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const [f, setF] = useState<FormularioObservacion>({ fecha: aIso(HOY_DEMO), tipo: "Lluvia", milimetros: "", etapa: etapaActual });
  const [error, setError] = useState("");
  const cambiar = (c: Partial<FormularioObservacion>) => { setF({ ...f, ...c }); setError(""); };
  return (
    <Ventana titulo={`Observación de campo · ${lotePorId(p.loteId).nombre}`} descripcion="El dato observado reemplaza al estimado." alCerrar={alCerrar}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => {
        e.preventDefault();
        const r = servicioRegistrarObservacion.registrar(datos, p.id, especie, f);
        if (!r.ok) return setError(r.error);
        guardar(r.datos); alCerrar(); toast.success("Observación registrada.");
      }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Entrada etiqueta="Fecha" type="date" max={aIso(HOY_DEMO)} value={f.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
          <Seleccion etiqueta="Qué observaste" value={f.tipo} onChange={(e) => cambiar({ tipo: e.target.value as FormularioObservacion["tipo"] })} opciones={[{ valor: "Lluvia", texto: "Lluvia" }, { valor: "Etapa", texto: "Etapa fenológica" }]} />
          {f.tipo === "Lluvia"
            ? <Entrada etiqueta="Lluvia (mm)" type="number" min="0" inputMode="decimal" value={f.milimetros} onChange={(e) => cambiar({ milimetros: e.target.value })} />
            : <Seleccion etiqueta="Etapa observada" value={f.etapa} onChange={(e) => cambiar({ etapa: e.target.value })} opciones={[{ valor: "", texto: "Elegí una etapa" }, ...ESCALA_FENOLOGICA[especie].map((x) => ({ valor: x, texto: x }))]} />}
        </div>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button><Button type="submit">Registrar</Button></div>
      </form>
    </Ventana>
  );
}

function Aplicacion({ planificacion: p, alCerrar }: { planificacion: Planificacion; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const [f, setF] = useState<FormularioAplicacion>({ insumo: "", fecha: aIso(HOY_DEMO), dosis: "", unidad: "kg/ha", costo: "" });
  const [error, setError] = useState("");
  const cambiar = (c: Partial<FormularioAplicacion>) => { setF({ ...f, ...c }); setError(""); };
  return (
    <Ventana titulo={`Aplicación de insumos · ${lotePorId(p.loteId).nombre}`} descripcion="Se registra en la planificación del lote." alCerrar={alCerrar}>
      <form className="flex flex-col gap-4" noValidate onSubmit={(e) => {
        e.preventDefault();
        const r = servicioRegistrarAplicacion.registrar(datos, p.id, f);
        if (!r.ok) return setError(r.error);
        guardar(r.datos); alCerrar(); toast.success(`Aplicación de ${f.insumo} registrada.`);
      }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Seleccion etiqueta="Insumo" value={f.insumo} onChange={(e) => cambiar({ insumo: e.target.value })} opciones={[{ valor: "", texto: "Elegí un insumo del catálogo" }, ...INSUMOS.map((x) => ({ valor: x, texto: x }))]} />
          <Entrada etiqueta="Fecha" type="date" max={aIso(HOY_DEMO)} value={f.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
          <Entrada etiqueta="Dosis por hectárea" type="number" min="0" inputMode="decimal" value={f.dosis} onChange={(e) => cambiar({ dosis: e.target.value })} />
          <Seleccion etiqueta="Unidad" value={f.unidad} onChange={(e) => cambiar({ unidad: e.target.value as FormularioAplicacion["unidad"] })} opciones={[{ valor: "kg/ha", texto: "kg/ha" }, { valor: "l/ha", texto: "l/ha" }]} />
          <Entrada etiqueta="Costo (USD/ha)" type="number" min="0" inputMode="decimal" value={f.costo} onChange={(e) => cambiar({ costo: e.target.value })} />
        </div>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button><Button type="submit">Registrar aplicación</Button></div>
      </form>
    </Ventana>
  );
}

/** Desplaza solo la lista de etapas, sin mover la página. */
function centrarEnLista(el: HTMLLIElement | null) {
  const lista = el?.parentElement;
  if (el && lista) lista.scrollLeft = el.offsetLeft - lista.offsetLeft - (lista.clientWidth - el.clientWidth) / 2;
}

function Indicadores({ planificacion: p, seguimiento: s }: { planificacion: Planificacion; seguimiento: Seguimiento }) {
  const { datos } = useDatos();
  const supuestos = p.supuestos;
  const inicial = datos.predicciones.find((x) => x.planificacionId === p.id && x.version === p.version);
  const desvioLluvia = ((s.lluviaMm - s.lluviaNormalMm) / s.lluviaNormalMm) * 100;
  const mayor = Math.max(s.lluviaMm, s.lluviaNormalMm);
  const indiferencia = supuestos ? precioIndiferencia(s.rindeReestimadoKgHa, supuestos) : null;
  const debajo = indiferencia !== null && s.precioMercado < indiferencia;
  const margen = supuestos ? margenBruto(s.rindeReestimadoKgHa, { ...supuestos, precio: s.precioMercado }) : null;
  const porcentaje = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(Math.round(n))} %`;
  const caja = cn(tarjetaClase, "flex flex-col gap-1.5");

  return (
    <section aria-label="Indicadores del lote" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className={caja}>
        <h3 className="text-sm font-normal text-texto-secundario">Lluvia desde la siembra</h3>
        <p className="text-3xl font-bold tabular-nums">{s.lluviaMm} mm</p>
        <div aria-hidden="true" className="flex flex-col gap-1">
          <span className="h-2 rounded-full bg-info-texto" style={{ width: `${(s.lluviaMm / mayor) * 100}%` }} />
          <span className="h-2 rounded-full bg-info-fondo" style={{ width: `${(s.lluviaNormalMm / mayor) * 100}%` }} />
        </div>
        <p className={cn("text-[13px]", desvioLluvia < -30 && "font-semibold text-error-texto")}>Normal: {s.lluviaNormalMm} mm ({porcentaje(desvioLluvia)}). Barra oscura: observada; clara: normal.</p>
      </div>
      <div className={caja}>
        <h3 className="text-sm font-normal text-texto-secundario">Rinde reestimado</h3>
        <p className="text-3xl font-bold tabular-nums">{numero(s.rindeReestimadoKgHa)}</p>
        <p className="text-[13px]">kg/ha{inicial ? ` · al sembrar: P50 ${numero(inicial.p50)} (${porcentaje(((s.rindeReestimadoKgHa - inicial.p50) / inicial.p50) * 100)})` : ""}</p>
        <p className="text-xs text-texto-secundario">Se reestima al cambiar la etapa.</p>
      </div>
      <div className={cn("flex flex-col gap-1.5 rounded-3xl bg-bosque p-5 text-superficie shadow-md md:p-6")}>
        <h3 className="text-sm font-normal text-rocio">Margen bruto actualizado<Ayuda termino="margen" /></h3>
        <p className="text-3xl font-bold tabular-nums text-ambar">{margen === null ? "—" : usd(margen)}</p>
        <p className="text-[13px] text-rocio">Por ha, con {s.fuenteMercado} (USD {s.precioMercado}/t).</p>
      </div>
      <div className={cn(caja, debajo && "bg-error-fondo")}>
        <h3 className="text-sm font-normal text-texto-secundario">Precio de indiferencia<Ayuda termino="precioIndiferencia" /></h3>
        <p className="text-3xl font-bold tabular-nums">{indiferencia === null ? "—" : `USD ${numero(indiferencia)}/t`}</p>
        {indiferencia !== null && (
          <p className="text-[13px]">{debajo ? `El mercado (USD ${s.precioMercado}/t) está por debajo: el margen es negativo.` : `El mercado (USD ${s.precioMercado}/t) lo supera en USD ${numero(s.precioMercado - indiferencia)}/t.`}</p>
        )}
      </div>
    </section>
  );
}

export function PestaniaSeguimiento({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const { datos } = useDatos();
  const { capacidades, modo } = useSesion();
  const [elegida, setElegida] = useState("");
  const [ventana, setVentana] = useState<"observacion" | "aplicacion" | null>(null);
  const especie = campania.especie as Especie;

  if (!capacidades.tieneSeguimiento) {
    return (
      <Limite tipo="limite" titulo="El seguimiento diario requiere un plan pago" texto="Con Básico, Profesional o Empresarial, las campañas en curso se actualizan todos los días y recibís alertas por correo.">
        {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
      </Limite>
    );
  }
  if (!editable) {
    return <Mensaje tono="info">{campania.congelada ? "El seguimiento está detenido mientras la campaña esté congelada." : "El seguimiento se detuvo al finalizar la campaña."}</Mensaje>;
  }

  const sembradas = campania.resumen.lotes.map((l) => l.planificacion).filter((p) => p.fechaSiembra);
  if (sembradas.length === 0) {
    return (
      <Vacio Icono={CloudRain} titulo="El seguimiento empieza con la siembra" texto="Al registrar la siembra de un lote, la campaña pasa a En curso y se actualizan el clima, la etapa, el rinde reestimado y el margen.">
        <Button asChild><Link href={`/campanias/${campania.id}/planificacion`}>Registrar siembra</Link></Button>
      </Vacio>
    );
  }

  const p = sembradas.find((x) => x.id === elegida) ?? sembradas[0];
  const s = datos.seguimientos.find((x) => x.planificacionId === p.id);
  const lote = lotePorId(p.loteId);
  const alertas = campania.alertas.filter((a) => a.lote === lote.nombre);
  const registros = modo === "vacio" ? [] : [
    ...datos.observaciones.filter((o) => o.planificacionId === p.id).map((o) => ({ titulo: `Observación · ${o.tipo}`, detalle: o.valor, fecha: o.fecha, Icono: Eye })),
    ...datos.aplicaciones.filter((a) => a.planificacionId === p.id).map((a) => ({ titulo: `Aplicación · ${a.insumo}`, detalle: `${a.dosis} · USD ${a.costoUsdHa}/ha`, fecha: a.fecha, Icono: SprayCan })),
  ].sort((a, b) => aIso(b.fecha).localeCompare(aIso(a.fecha)));
  const actual = s ? s.etapas.findIndex((e) => e.nombre === s.etapa) : -1;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Lotes en seguimiento" className="flex flex-wrap gap-2">
          {sembradas.map((x) => {
            const nombre = lotePorId(x.loteId).nombre;
            const conAlerta = campania.alertas.some((a) => a.lote === nombre);
            return (
              <button key={x.id} type="button" aria-pressed={x === p} onClick={() => setElegida(x.id)} className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium", x === p ? "border-accion bg-accion text-superficie" : "border-borde-control bg-superficie")}>
                {nombre}
                {conAlerta && <TriangleAlert aria-label="con alertas" className="size-4" />}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setVentana("aplicacion")}><SprayCan aria-hidden="true" />Registrar aplicación</Button>
          <Button onClick={() => setVentana("observacion")}><Eye aria-hidden="true" />Registrar observación</Button>
        </div>
      </div>

      <div>
        <h2 className="text-2xl text-titulo">{lote.nombre} · {p.superficieHa} ha</h2>
        <p className="text-sm text-texto-secundario">{p.cultivar} · sembrado el {p.fechaSiembra}{s ? " · actualizado hoy 05:00" : ""}</p>
      </div>

      {alertas.map((a) => (
        <div key={a.id} role="status" className={cn("flex items-start gap-3 rounded-2xl p-4", a.grave ? "bg-error-fondo" : "bg-advertencia-fondo")}>
          <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full bg-superficie", a.grave ? "text-error-texto" : "text-advertencia-texto")}><TriangleAlert aria-hidden="true" className="size-5" /></span>
          <p><strong>{a.tipo}</strong><span className="block">{a.detalle}</span><span className="block text-[13px]">Detectada el {a.fecha} · enviada por correo a los usuarios de la cuenta</span></p>
        </div>
      ))}

      {!s ? (
        <Mensaje tono="info">Todavía no hay datos de seguimiento para este lote. Los genera el proceso diario, que en esta demostración no se ejecuta.</Mensaje>
      ) : (
        <>
          <section aria-labelledby="t-etapa" className={cn(tarjetaClase, "flex flex-col gap-3")}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id="t-etapa" className="text-lg text-titulo">Etapa: {s.etapa}</h3>
              <p className="text-[13px] text-texto-secundario">Desde el {s.etapaDesde} · estimada por grados día u observada</p>
            </div>
            <ol className="flex gap-2 overflow-x-auto pb-1" tabIndex={0} aria-label="Etapas fenológicas">
              {(actual >= 0 ? s.etapas : [...s.etapas, { nombre: s.etapa, fecha: "observada" }]).map((e, i) => {
                const posicion = actual >= 0 ? actual : s.etapas.length;
                return (
                  <li key={e.nombre} ref={i === posicion ? centrarEnLista : undefined} aria-current={i === posicion ? "step" : undefined} className={cn("flex min-w-28 flex-1 flex-col gap-0.5 rounded-xl border p-3 text-sm", i === posicion ? "border-bosque bg-bosque text-superficie" : i < posicion ? "border-exito-fondo bg-exito-fondo text-exito-texto" : "border-dashed border-borde-control text-texto-secundario")}>
                    <span className="flex items-center gap-1 font-semibold">{i < posicion && <Check aria-label="Cumplida" className="size-3.5" />}{e.nombre}</span>
                    <span className="text-xs">{e.fecha}</span>
                  </li>
                );
              })}
            </ol>
          </section>
          <Indicadores planificacion={p} seguimiento={s} />
        </>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-labelledby="t-registros" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h3 id="t-registros" className="text-lg text-titulo">Registros de campo</h3>
          {registros.length === 0 && <p className="text-sm text-texto-secundario">Todavía no hay observaciones ni aplicaciones en este lote.</p>}
          <ul className="divide-y divide-divisor">
            {registros.map((r, i) => (
              <li key={i} className="flex items-start gap-3 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-superficie-hundida text-accion"><r.Icono aria-hidden="true" className="size-4.5" /></span>
                <span className="min-w-0 flex-1"><strong className="block text-sm">{r.titulo}</strong><span className="text-sm">{r.detalle}</span></span>
                <span className="text-[13px] text-texto-secundario">{r.fecha}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="t-fuentes" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h3 id="t-fuentes" className="text-lg text-titulo">Último dato de cada fuente</h3>
          <ul className="divide-y divide-divisor">
            {datos.fuentes.filter((f) => f.enSeguimiento).map((f) => (
              <li key={f.nombre} className="flex justify-between gap-3 py-2.5 text-sm">
                <span>{f.nombre}</span>
                <span className={cn(f.pendiente && "font-semibold text-advertencia-texto")}>{f.ultimoDato}{f.pendiente ? " · sin respuesta" : ""}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-texto-secundario">Datos de ejemplo. La actualización real la ejecuta el temporizador diario.</p>
        </section>
      </div>

      {ventana === "observacion" && <Observacion planificacion={p} especie={especie} etapaActual={s?.etapa ?? ""} alCerrar={() => setVentana(null)} />}
      {ventana === "aplicacion" && <Aplicacion planificacion={p} alCerrar={() => setVentana(null)} />}
    </div>
  );
}
