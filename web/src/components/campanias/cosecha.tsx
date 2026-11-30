"use client";

/** CUU21: registro de cosecha a humedad base (RN17). CUU22: historial y contraste con la predicción. */
import { useState } from "react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { ADVERSIDADES } from "@/datos/catalogo-demo";
import { HOY_DEMO } from "@/datos/demo";
import { HUMEDAD_BASE, numero } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import type { Planificacion } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioRegistrarCosecha, type FormularioCosecha } from "@/servicios/gestionar-campania";

const porcentaje = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 1 });

function Registro({ planificacion: p, especie, esUltimo }: { planificacion: Planificacion; especie: string; esUltimo: boolean }) {
  const { datos, guardar } = useDatos();
  const vacio: FormularioCosecha = { fecha: "", superficie: String(p.superficieHa), rinde: "", humedad: "", final: true, adversidades: [] };
  const [f, setF] = useState(vacio);
  const [error, setError] = useState("");
  const cambiar = (c: Partial<FormularioCosecha>) => { setF({ ...f, ...c }); setError(""); };
  const base = servicioRegistrarCosecha.rindeBase(f, especie);

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const r = servicioRegistrarCosecha.registrar(datos, p.id, f);
        if (!r.ok) return setError(r.error);
        guardar(r.datos);
        setF(vacio);
        toast.success(`Cosecha guardada a humedad base: ${numero(base!)} kg/ha.`, esUltimo && f.final ? { description: "Era el último lote: ya podés finalizar la campaña." } : undefined);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Entrada etiqueta="Fecha" type="date" max={aIso(HOY_DEMO)} value={f.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
        <Entrada etiqueta="Superficie cosechada (ha)" type="number" min="0" value={f.superficie} onChange={(e) => cambiar({ superficie: e.target.value })} />
        <Entrada etiqueta="Rendimiento (kg/ha)" type="number" min="0" inputMode="numeric" value={f.rinde} onChange={(e) => cambiar({ rinde: e.target.value })} />
        <Entrada etiqueta="Humedad del grano (%)" type="number" min="0" inputMode="decimal" value={f.humedad} onChange={(e) => cambiar({ humedad: e.target.value })} />
        <Seleccion etiqueta="Tipo" value={f.final ? "final" : "parcial"} onChange={(e) => cambiar({ final: e.target.value === "final" })} opciones={[{ valor: "final", texto: "Final" }, { valor: "parcial", texto: "Parcial" }]} />
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm font-semibold">Adversidades observadas</legend>
        {ADVERSIDADES.map((a) => (
          <label key={a} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-borde-control px-3.5 text-sm has-checked:border-accion has-checked:bg-exito-fondo">
            <input type="checkbox" checked={f.adversidades.includes(a)} onChange={(e) => cambiar({ adversidades: e.target.checked ? [...f.adversidades, a] : f.adversidades.filter((x) => x !== a) })} className="size-4 accent-accion" />
            {a}
          </label>
        ))}
      </fieldset>
      <div aria-live="polite" className="rounded-2xl bg-superficie-hundida p-4">
        <p className="text-[13px] text-texto-secundario">Rendimiento a humedad base</p>
        <p className="text-2xl font-bold tabular-nums">{base === null ? "—" : `${numero(base)} kg/ha`}</p>
        <p className="text-[13px] text-texto-secundario">
          {base === null ? `Ingresá rendimiento y humedad. Humedad base de ${especie.toLowerCase()}: ${porcentaje(HUMEDAD_BASE[especie])} %.` : `${f.rinde} × (100 − ${f.humedad}) ÷ (100 − ${porcentaje(HUMEDAD_BASE[especie])})`}
        </p>
      </div>
      {error && <Mensaje tono="error">{error}</Mensaje>}
      <Button type="submit" className="self-end">Confirmar cosecha</Button>
    </form>
  );
}

export function PestaniaCosecha({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const { datos } = useDatos();
  const planificaciones = campania.resumen.lotes.map((l) => l.planificacion);
  const sembradas = planificaciones.filter((p) => p.fechaSiembra);
  const pendientes = sembradas.filter((p) => !p.cosecha?.final);
  const [aCosechar, setACosechar] = useState("");
  const actual = pendientes.find((p) => p.id === aCosechar) ?? pendientes[0];
  const [loteHistorial, setLoteHistorial] = useState("");
  const lote = campania.lotes.includes(loteHistorial) ? loteHistorial : campania.lotes[0];

  const historial = datos.planificaciones.filter((p) => p.loteId === lote).flatMap((p) => {
    const k = datos.campanias.find((x) => x.id === p.campaniaId);
    if (!k || k.estado === "Eliminada") return [];
    const prediccion = datos.predicciones.find((x) => x.planificacionId === p.id && x.version === p.version);
    const final = p.cosecha?.final ? p.cosecha : null;
    const desvio = prediccion && final ? ((final.rindeBaseKgHa - prediccion.p50) / prediccion.p50) * 100 : null;
    return [{ p, campania: k.nombre, prediccion, final, desvio }];
  });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <section aria-labelledby="t-cosecha" className={cn(tarjetaClase, "flex flex-col gap-4")}>
        <h2 id="t-cosecha" className="text-xl text-titulo">Registrar cosecha</h2>
        {!editable ? (
          <p className="text-texto-secundario">Esta campaña está en solo lectura.</p>
        ) : !actual ? (
          <Mensaje tono="info">{sembradas.length === 0 ? "Ningún lote tiene la siembra registrada. Registrala desde Planificación." : "Todos los lotes sembrados tienen su cosecha final. Podés finalizar la campaña."}</Mensaje>
        ) : (
          <>
            <Seleccion etiqueta="Lote" value={actual.id} onChange={(e) => setACosechar(e.target.value)} opciones={pendientes.map((p) => ({ valor: p.id, texto: `${lotePorId(p.loteId).nombre} · ${p.superficieHa} ha${p.cosecha ? " · con cosecha parcial" : ""}` }))} />
            <Registro key={actual.id} planificacion={actual} especie={campania.especie} esUltimo={planificaciones.filter((p) => p.id !== actual.id).every((p) => p.cosecha?.final)} />
          </>
        )}
      </section>

      <section aria-labelledby="t-historial" className={cn(tarjetaClase, "flex flex-col gap-3")}>
        <h2 id="t-historial" className="text-xl text-titulo">Historial y contraste</h2>
        <Seleccion etiqueta="Lote del historial" value={lote} onChange={(e) => setLoteHistorial(e.target.value)} opciones={campania.lotes.map((l) => ({ valor: l, texto: lotePorId(l).nombre }))} />
        <ul className="divide-y divide-divisor">
          {historial.map(({ p, campania: nombre, prediccion, final, desvio }) => (
            <li key={p.id} className="flex flex-col gap-2 py-3.5">
              <p><strong>{nombre}</strong><span className="block text-[13px] text-texto-secundario">{p.cultivar}</span></p>
              <dl className="grid grid-cols-3 gap-2 text-sm">
                <div><dt className="text-xs text-texto-secundario">Predicción P50</dt><dd className="font-semibold">{prediccion ? `${numero(prediccion.p50)} kg/ha` : "Sin predicción"}</dd></div>
                <div><dt className="text-xs text-texto-secundario">Cosecha final</dt><dd className="font-semibold">{final ? `${numero(final.rindeBaseKgHa)} kg/ha` : "Pendiente"}</dd></div>
                <div><dt className="text-xs text-texto-secundario">Desvío</dt><dd className="font-semibold">{desvio === null ? "—" : `${desvio > 0 ? "+" : desvio < 0 ? "−" : ""}${porcentaje(Math.abs(desvio))} %`}</dd></div>
              </dl>
              <p className="text-[13px] text-texto-secundario">{desvio === null ? "No se calcula el desvío: falta la cosecha final o una predicción comparable." : `Contra la predicción «${prediccion!.nombre}», ambos a humedad base.`}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
