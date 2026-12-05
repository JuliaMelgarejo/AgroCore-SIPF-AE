"use client";

/** CUU27 (simular escenarios) y CUU17 (compararlos). Cupo según RN05; comparación según RN06. */
import { Ayuda } from "@/components/comunes/ayuda";
import { useState } from "react";
import Link from "next/link";
import { GitCompareArrows, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Limite, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, tarjetaClase } from "@/components/comunes/formulario";
import { useSesion } from "@/components/comunes/sesion";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { margenBruto, numero, rindeIndiferencia, usd } from "@/dominio/calculos";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import type { Escenario, Planificacion, Prediccion, SupuestoEconomico } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioSimularEscenarios } from "@/servicios/predicciones";
import { TablaComparacion, Ventana } from "./comunes";

interface EscenarioCalculado {
  escenario: Escenario;
  base: Prediccion;
  planificacion: Planificacion & { supuestos: SupuestoEconomico };
  supuestos: SupuestoEconomico;
}

function Deslizador({ etiqueta, texto, valor, minimo, maximo, paso, bloqueado, alCambiar }: { etiqueta: string; texto: string; valor: number; minimo: number; maximo: number; paso: number; bloqueado: boolean; alCambiar: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="flex justify-between gap-2"><span className="font-semibold">{etiqueta}</span><span className="tabular-nums">{texto}</span></span>
      <input type="range" min={minimo} max={maximo} step={paso} value={valor} disabled={bloqueado} onChange={(e) => alCambiar(Number(e.target.value))} aria-valuetext={texto} className="h-11 w-full accent-accion" />
    </label>
  );
}

function Tarjeta({ calculado: c, editable }: { calculado: EscenarioCalculado; editable: boolean }) {
  const { datos, guardar } = useDatos();
  const { escenario: e, base, planificacion: p, supuestos: s } = c;
  const cambiar = (cambios: Escenario["cambios"]) => guardar(servicioSimularEscenarios.modificar(datos, e.id, cambios));
  const margen = margenBruto(base.p50, s);
  const delta = margen - margenBruto(base.p50, p.supuestos);
  const densidad = e.cambios.densidad ?? p.densidad;
  const fecha = e.cambios.fechaSiembra ?? p.fechaPrevista;
  const cambiaRinde = densidad !== p.densidad || fecha !== p.fechaPrevista;

  return (
    <li className={cn(tarjetaClase, "flex flex-col gap-4 overflow-hidden")}>
      <div>
        <p className="text-[13px] text-texto-secundario">{lotePorId(p.loteId).nombre}</p>
        <h3 className="text-xl text-titulo">{e.nombre}</h3>
        <p className="text-[13px] text-texto-secundario">Desde la predicción «{base.nombre}» · P50 {numero(base.p50)} kg/ha</p>
      </div>

      <div aria-live="polite" className="flex flex-col gap-1 rounded-2xl bg-bosque p-4 text-superficie">
        <p className="text-sm text-rocio">Margen bruto P50 por hectárea</p>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-3xl font-bold tabular-nums text-ambar">{usd(margen)}</span>
          <span className="text-sm">{Math.round(delta) === 0 ? "igual a la predicción" : `${delta > 0 ? "+" : "−"}${usd(Math.abs(delta))} vs. predicción`}</span>
        </p>
        <p className="text-[13px] text-rocio">P10 {usd(margenBruto(base.p10, s))} · P90 {usd(margenBruto(base.p90, s))} · total {usd(margen * p.superficieHa)}</p>
        <p className="text-[13px] text-rocio">Rinde de indiferencia<Ayuda termino="rindeIndiferencia" />: {s.precio * (1 - s.gastoProporcional) > s.gastoPorTonelada ? `${numero(rindeIndiferencia(s))} kg/ha` : "no existe"}</p>
      </div>

      <Deslizador etiqueta="Precio de venta" texto={`USD ${s.precio}/t`} valor={s.precio} minimo={Math.round(p.supuestos.precio * 0.6)} maximo={Math.round(p.supuestos.precio * 1.4)} paso={1} bloqueado={!editable} alCambiar={(v) => cambiar({ precio: v })} />
      <Deslizador etiqueta="Costos directos" texto={`USD ${s.costosDirectos}/ha`} valor={s.costosDirectos} minimo={Math.round(p.supuestos.costosDirectos * 0.6)} maximo={Math.round(p.supuestos.costosDirectos * 1.5)} paso={5} bloqueado={!editable} alCambiar={(v) => cambiar({ costosDirectos: v })} />
      <fieldset disabled={!editable} className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Otros parámetros</legend>
        <Entrada etiqueta="Gastos de comerc. (%)" type="number" min="0" max="99" value={Math.round(s.gastoProporcional * 1000) / 10} onChange={(ev) => cambiar({ gastoProporcional: Math.min(99, Math.max(0, Number(ev.target.value))) / 100 })} />
        <Entrada etiqueta="Alquiler (USD/ha)" type="number" min="0" value={Math.round(s.costoAlquiler)} onChange={(ev) => cambiar({ costoAlquiler: Math.max(0, Number(ev.target.value)) })} />
        <Entrada etiqueta={`Densidad (${p.unidadDensidad})`} type="number" min="0" value={densidad} onChange={(ev) => cambiar({ densidad: Math.max(0, Number(ev.target.value)) })} />
        <Entrada etiqueta="Fecha de siembra" type="date" value={aIso(fecha)} onChange={(ev) => ev.target.value && cambiar({ fechaSiembra: aTextoFecha(ev.target.value) })} />
      </fieldset>
      {cambiaRinde && <Mensaje tono="info">Cambiaste la fecha o la densidad: con el modelo real se recalcula el rendimiento. En la demostración se mantiene el de la predicción base.</Mensaje>}
    </li>
  );
}

export function PestaniaEscenarios({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const { datos, guardar } = useDatos();
  const { plan, capacidades, modo } = useSesion();
  const [ventana, setVentana] = useState<"nuevo" | "comparar" | null>(null);
  const [aviso, setAviso] = useState<"tope" | "comparar" | "faltan" | null>(null);
  const [baseElegida, setBase] = useState("");
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");

  const planes = campania.resumen.lotes.map((l) => l.planificacion);
  const calcular = (e: Escenario): EscenarioCalculado[] => {
    const base = datos.predicciones.find((x) => x.id === e.prediccionId);
    const p = planes.find((x) => x.id === base?.planificacionId);
    if (!base || !p?.supuestos) return [];
    return [{ escenario: e, base, planificacion: { ...p, supuestos: p.supuestos }, supuestos: servicioSimularEscenarios.supuestos(p.supuestos, e) }];
  };
  const calculados = modo === "vacio" ? [] : datos.escenarios.filter((e) => e.campaniaId === campania.id).flatMap(calcular);
  const cupo = servicioSimularEscenarios.cupo(datos, plan, campania.id);
  const puedeSimular = editable && capacidades.gestionaCampanias;
  // Una predicción de partida por cada una vigente de un lote con supuestos.
  const partidas = datos.predicciones.filter((x) => planes.some((p) => p.id === x.planificacionId && p.version === x.version && p.supuestos));
  const base = partidas.find((x) => x.id === baseElegida)?.id ?? partidas[0]?.id ?? "";

  const nuevo = () => {
    if (cupo.lleno) return setAviso("tope");
    setAviso(null); setBase(""); setNombre(""); setError(""); setVentana("nuevo");
  };
  const comparar = () => {
    if (!capacidades.comparaEscenarios) return setAviso("comparar");
    if (calculados.length < 2) return setAviso("faltan");
    setAviso(null); setVentana("comparar");
  };
  const fila = (dato: string, valor: (c: EscenarioCalculado) => string) => ({ dato, valores: calculados.map((c) => ({ texto: valor(c) })) });
  const verPlanes = capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>;

  return (
    <section aria-labelledby="t-escenarios" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="t-escenarios" className="text-2xl text-titulo">Escenarios</h2>
          {capacidades.gestionaCampanias && (
            <p className={cn("text-sm", cupo.lleno ? "font-semibold text-advertencia-texto" : "text-texto-secundario")}>
              {cupo.limite === null ? `${cupo.usados} en esta campaña · sin límite en tu plan` : `${cupo.usados} de ${cupo.limite} en esta campaña · plan ${plan}`}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {calculados.length > 0 && <Button variant="outline" onClick={comparar}><GitCompareArrows aria-hidden="true" />Comparar escenarios</Button>}
          {puedeSimular && <Button onClick={nuevo}><Plus aria-hidden="true" />Nuevo escenario</Button>}
        </div>
      </div>

      {!capacidades.gestionaCampanias && (
        <Limite tipo="limite" titulo="La simulación de escenarios requiere un plan pago" texto="Básico incluye 1 escenario por campaña; Profesional, 5; Empresarial, sin límite.">{verPlanes}</Limite>
      )}
      {/* Los avisos desaparecen si el plan deja de imponer el límite. */}
      {aviso === "tope" && cupo.lleno && (
        <Limite tipo="limite" titulo={`Alcanzaste el cupo de escenarios del plan ${plan} en esta campaña`} texto="Podés seguir modificando los existentes: cambiar sus parámetros no consume cupo.">
          {verPlanes}<Button variant="outline" onClick={() => setAviso(null)}>Seguir con los existentes</Button>
        </Limite>
      )}
      {aviso === "comparar" && !capacidades.comparaEscenarios && (
        <Limite tipo="limite" titulo="Comparar escenarios requiere Profesional o Empresarial" texto="Desde Básico podés comparar predicciones entre sí; la comparación de escenarios está en Profesional y Empresarial.">
          {verPlanes}<Button variant="outline" onClick={() => setAviso(null)}>Cerrar</Button>
        </Limite>
      )}
      {aviso === "faltan" && calculados.length < 2 && <Mensaje tono="error">Necesitás al menos dos escenarios para comparar.</Mensaje>}
      {!editable && calculados.length > 0 && <Mensaje tono="info">Los escenarios de esta campaña se presentan en solo lectura.</Mensaje>}

      {calculados.length === 0 ? (
        capacidades.gestionaCampanias && (
          <Vacio titulo="Todavía no simulaste escenarios" texto={partidas.length === 0 ? "Primero necesitás una predicción vigente: los escenarios parten de ella." : "Partí de una predicción guardada y variá el precio, los costos, la fecha o la densidad para ver cómo cambia el margen."}>
            {puedeSimular && partidas.length > 0 && <Button onClick={nuevo}>Crear escenario</Button>}
            {puedeSimular && partidas.length === 0 && <Button asChild><Link href={`/campanias/${campania.id}/predicciones`}>Ir a Predicciones</Link></Button>}
          </Vacio>
        )
      ) : (
        <ul className="grid items-start gap-4 lg:grid-cols-2">
          {calculados.map((c) => <Tarjeta key={c.escenario.id} calculado={c} editable={puedeSimular} />)}
        </ul>
      )}

      {ventana === "nuevo" && (
        <Ventana titulo="Nuevo escenario" descripcion="Copia los parámetros de la predicción de partida para que puedas variarlos." alCerrar={() => setVentana(null)}>
          {partidas.length === 0 ? (
            <Mensaje tono="advertencia">No hay predicciones vigentes en esta campaña.</Mensaje>
          ) : (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold">Predicción de partida</legend>
              {partidas.map((x) => (
                <label key={x.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-divisor px-3 py-2 has-checked:border-accion">
                  <input type="radio" name="base" checked={base === x.id} onChange={() => setBase(x.id)} className="size-4.5 accent-accion" />
                  <span>{lotePorId(planes.find((p) => p.id === x.planificacionId)!.loteId).nombre} · {x.nombre} <span className="text-texto-secundario">(P50 {numero(x.p50)} kg/ha)</span></span>
                </label>
              ))}
            </fieldset>
          )}
          <Entrada etiqueta="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Por ejemplo: Costos con suba" />
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setVentana(null)}>Cancelar</Button>
            <Button
              disabled={!base}
              onClick={() => {
                const r = servicioSimularEscenarios.crear(datos, plan, campania.id, base, nombre);
                if (!r.ok) return setError(r.error);
                guardar(r.datos);
                setVentana(null);
                toast.success("Escenario creado.");
              }}
            >
              Crear escenario
            </Button>
          </div>
        </Ventana>
      )}
      {ventana === "comparar" && (
        <Ventana titulo="Comparar escenarios" descripcion="Margen bruto con el rendimiento de la predicción base de cada uno." alCerrar={() => setVentana(null)} ancha>
          <TablaComparacion
            etiqueta="Comparación de escenarios"
            columnas={calculados.map((c) => c.escenario.nombre)}
            filas={[
              fila("Lote", (c) => lotePorId(c.planificacion.loteId).nombre),
              fila("Precio de venta", (c) => `USD ${c.supuestos.precio}/t`),
              fila("Costos directos", (c) => `USD ${c.supuestos.costosDirectos}/ha`),
              fila("Alquiler", (c) => `USD ${numero(c.supuestos.costoAlquiler)}/ha`),
              fila("Margen P10", (c) => usd(margenBruto(c.base.p10, c.supuestos))),
              fila("Margen P50", (c) => usd(margenBruto(c.base.p50, c.supuestos))),
              fila("Margen P50 total", (c) => usd(margenBruto(c.base.p50, c.supuestos) * c.planificacion.superficieHa)),
              fila("Rinde de indiferencia", (c) => `${numero(rindeIndiferencia(c.supuestos))} kg/ha`),
            ]}
          />
        </Ventana>
      )}
    </section>
  );
}
