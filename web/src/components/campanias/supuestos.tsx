"use client";

/** CUU15: supuestos económicos por planificación, con margen en vivo (RN13 a RN15). */
import { useState } from "react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { REFERENCIAS_PRECIO, type Especie } from "@/datos/catalogo-demo";
import { PRECIO_SOJA_DEMO } from "@/datos/demo";
import { margenBruto, numero, rindeIndiferencia, usd } from "@/dominio/calculos";
import type { Planificacion, Prediccion } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioDefinirSupuestos, type FormularioSupuestos } from "@/servicios/gestionar-campania";

const aFormulario = (p: Planificacion): FormularioSupuestos => {
  const s = p.supuestos;
  return {
    precio: s ? String(s.precio) : "", gastoPorcentaje: s ? String(Math.round(s.gastoProporcional * 1000) / 10) : "",
    gastoPorTonelada: s ? String(s.gastoPorTonelada) : "", costosDirectos: s ? String(s.costosDirectos) : "",
    alquiler: s ? String(s.costoAlquiler) : "0", unidadAlquiler: "usd",
  };
};

function Formulario({ planificacion: p, prediccion, especie, editable }: { planificacion: Planificacion; prediccion: Prediccion | null; especie: Especie; editable: boolean }) {
  const { datos, guardar } = useDatos();
  const [f, setF] = useState(() => aFormulario(p));
  const [error, setError] = useState("");
  const cambiar = (cambios: Partial<FormularioSupuestos>) => { setF({ ...f, ...cambios }); setError(""); };

  const interpretado = servicioDefinirSupuestos.interpretar(f);
  const valido = servicioDefinirSupuestos.validar(f) === null;
  const hayIndiferencia = valido && interpretado.precio * (1 - interpretado.gastoProporcional) > interpretado.gastoPorTonelada;
  const alquiler = Number(f.alquiler || 0);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_1fr]">
      <form
        className={cn(tarjetaClase, "flex flex-col gap-4")}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const r = servicioDefinirSupuestos.definir(datos, p.id, f);
          if (!r.ok) return setError(r.error);
          guardar(r.datos);
          toast.success(`Supuestos guardados: se usarán en las próximas predicciones de ${lotePorId(p.loteId).nombre}.`);
        }}
      >
        {!p.supuestos && <Mensaje tono="advertencia">Esta planificación todavía no tiene supuestos: sin ellos no se pueden generar predicciones.</Mensaje>}
        <fieldset disabled={!editable} className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Precio y costos</legend>
          <Entrada etiqueta="Precio de venta (USD/t)" type="number" min="0" inputMode="decimal" value={f.precio} onChange={(e) => cambiar({ precio: e.target.value })} />
          <Entrada etiqueta="Gastos de comercialización (%)" type="number" min="0" inputMode="decimal" value={f.gastoPorcentaje} onChange={(e) => cambiar({ gastoPorcentaje: e.target.value })} />
          <Entrada etiqueta="Gastos por tonelada (USD/t)" type="number" min="0" inputMode="decimal" value={f.gastoPorTonelada} onChange={(e) => cambiar({ gastoPorTonelada: e.target.value })} />
          <Entrada etiqueta="Costos directos (USD/ha)" type="number" min="0" inputMode="decimal" value={f.costosDirectos} onChange={(e) => cambiar({ costosDirectos: e.target.value })} />
          <Entrada etiqueta="Alquiler" type="number" min="0" inputMode="decimal" value={f.alquiler} onChange={(e) => cambiar({ alquiler: e.target.value })} />
          <Seleccion etiqueta="Unidad del alquiler" value={f.unidadAlquiler} onChange={(e) => cambiar({ unidadAlquiler: e.target.value as "usd" | "qq" })} opciones={[{ valor: "usd", texto: "USD/ha" }, { valor: "qq", texto: "qq de soja/ha" }]} />
        </fieldset>
        <p className="text-[13px] text-texto-secundario">
          {f.unidadAlquiler === "qq"
            ? `${numero(alquiler)} qq/ha × 100 kg × USD ${PRECIO_SOJA_DEMO}/t (futuro de soja, A3 Mercados) = USD ${numero(interpretado.costoAlquiler)}/ha (RN13).`
            : alquiler === 0 ? "Lote propio: sin costo de alquiler." : "El alquiler se usa en USD/ha."}
        </p>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        {editable && <Button type="submit" className="self-end">Guardar supuestos</Button>}
      </form>

      <div className="flex flex-col gap-4">
        <section aria-live="polite" className="flex flex-col gap-1 rounded-3xl bg-bosque p-6 text-superficie shadow-md">
          <h3 className="text-sm font-normal text-rocio">Margen bruto con el rinde P50 vigente</h3>
          <p className="text-4xl font-bold tabular-nums text-ambar">{prediccion && valido ? usd(margenBruto(prediccion.p50, interpretado)) : "—"}</p>
          <p className="text-[13px] text-rocio">
            {!prediccion ? "Esta planificación todavía no tiene predicción vigente."
              : !valido ? "Completá los supuestos para ver el margen."
              : `Por hectárea, con ${numero(prediccion.p50)} kg/ha. Rinde de indiferencia: ${hayIndiferencia ? `${numero(rindeIndiferencia(interpretado))} kg/ha` : "no existe, los gastos superan el precio"}.`}
          </p>
        </section>
        <section className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h3 className="text-base text-titulo">Referencias de precio · {especie.toLowerCase()}</h3>
          {REFERENCIAS_PRECIO[especie].length === 0 && <p className="text-sm text-texto-secundario">No hay referencias para esta especie.</p>}
          <ul className="flex flex-col divide-y divide-divisor">
            {REFERENCIAS_PRECIO[especie].map((r) => (
              <li key={r.texto} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex flex-col"><span className="font-semibold">{r.texto} · USD {r.precio}/t</span><span className="text-[13px] text-texto-secundario">{r.fuente}</span></span>
                {editable && <Button variant="outline" size="sm" onClick={() => cambiar({ precio: String(r.precio) })} aria-label={`Usar ${r.texto}`}>Usar</Button>}
              </li>
            ))}
          </ul>
          <p className="text-xs text-texto-secundario">A3 Mercados no respondió en la última actualización: se muestra el último dato válido.</p>
        </section>
      </div>
    </div>
  );
}

export function PestaniaSupuestos({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const [elegida, setElegida] = useState("");
  const lotes = campania.resumen.lotes;
  const actual = lotes.find((l) => l.planificacion.id === elegida) ?? lotes[0];

  return (
    <section aria-labelledby="t-supuestos" className="flex flex-col gap-4">
      <h2 id="t-supuestos" className="text-2xl text-titulo">Supuestos económicos</h2>
      <div role="group" aria-label="Elegí el lote" className="flex flex-wrap gap-2">
        {lotes.map((l) => (
          <button key={l.planificacion.id} type="button" aria-pressed={l === actual} onClick={() => setElegida(l.planificacion.id)} className={cn("min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium", l === actual ? "border-accion bg-accion text-superficie" : "border-borde-control bg-superficie")}>
            {lotePorId(l.planificacion.loteId).nombre}{l.planificacion.supuestos ? "" : " · pendiente"}
          </button>
        ))}
      </div>
      {actual && <Formulario key={actual.planificacion.id} planificacion={actual.planificacion} prediccion={actual.prediccion} especie={campania.especie as Especie} editable={editable} />}
    </section>
  );
}
