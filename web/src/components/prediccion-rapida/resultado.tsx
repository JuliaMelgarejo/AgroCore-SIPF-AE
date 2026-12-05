/** Resultado de CUU28. Vive solo en pantalla: no se guarda ni se exporta (RN02). */
import { Ayuda } from "@/components/comunes/ayuda";
import { HOY_DEMO } from "@/datos/demo";
import { tarjetaClase, Mensaje } from "@/components/comunes/formulario";
import { numero, usd } from "@/dominio/calculos";
import type { ResultadoRapida } from "@/servicios/prediccion-rapida";
import { cn } from "@/lib/utils";

const PERCENTILES = [
  { nombre: "P10 · año desfavorable", nota: "9 de cada 10 años se supera este valor." },
  { nombre: "P50 · valor central", nota: "La mitad de los años queda por encima." },
  { nombre: "P90 · año favorable", nota: "1 de cada 10 años se supera este valor." },
];

function interpretacion(margenes: number[]) {
  const negativos = margenes.filter((m) => m < 0).length;
  if (negativos === 0) return "Aun en un año desfavorable (P10) el margen es positivo: el rinde de indiferencia queda por debajo del rango probable.";
  if (negativos === 3) return "Con estos supuestos el margen es negativo en todo el rango: revisá costos, alquiler o precio.";
  return margenes[1] >= 0
    ? "El margen es positivo en el valor central, pero en un año desfavorable no alcanza a cubrir costos y alquiler."
    : "El margen solo es positivo en un año favorable: en el valor central no alcanza a cubrir costos y alquiler.";
}

export function ResultadoPrediccion({ r }: { r: ResultadoRapida }) {
  const [p10, p50, p90] = r.rindes;
  const conIndiferencia = Number.isFinite(r.indiferencia) && r.indiferencia > 0;
  const minimo = Math.max(0, Math.min(p10, conIndiferencia ? r.indiferencia : p10) - 700);
  const maximo = Math.max(p90, conIndiferencia ? r.indiferencia : p90) + 700;
  const posicion = (v: number) => `${((v - minimo) / (maximo - minimo)) * 100}%`;

  return (
    <div role="status" className="flex flex-col gap-5">
      <Mensaje tono="advertencia">Este resultado no se guarda. Si salís de esta pantalla no vas a poder volver a verlo.</Mensaje>
      <section aria-labelledby="t-resultado" className={cn(tarjetaClase, "flex flex-col gap-5")}>
        <div>
          <h2 id="t-resultado" className="text-2xl text-titulo">{r.especie} · {r.cultivar}</h2>
          <p className="text-sm text-texto-secundario">Siembra {r.fecha} · Índice de Productividad {r.indiceProductividad} · calculada el {HOY_DEMO}</p>
        </div>
        <ul className="grid gap-3 md:grid-cols-3">
          {PERCENTILES.map((p, i) => (
            <li key={p.nombre} className={cn("flex flex-col gap-1 rounded-2xl p-4", i === 1 ? "bg-bosque text-superficie" : "bg-superficie-hundida")}>
              <p className={cn("text-sm", i === 1 ? "text-rocio" : "text-texto-secundario")}>{p.nombre}</p>
              <p className="text-3xl font-bold tabular-nums">{numero(r.rindes[i])} <span className="text-sm font-normal">kg/ha</span></p>
              <p className={cn("tabular-nums", r.margenes[i] < 0 && "font-bold", r.margenes[i] < 0 && i !== 1 && "text-error-texto")}>Margen bruto {usd(r.margenes[i])}/ha</p>
              <p className={cn("text-[13px]", i === 1 ? "text-rocio" : "text-texto-secundario")}>{p.nota}</p>
            </li>
          ))}
        </ul>

        <figure className="flex flex-col gap-2">
          <figcaption className="text-sm font-semibold">Rango probable de rinde<Ayuda termino="percentiles" /> y rinde de indiferencia<Ayuda termino="rindeIndiferencia" /></figcaption>
          <div aria-hidden="true" className="relative h-10 rounded-lg bg-superficie-hundida">
            <span className="absolute inset-y-2 rounded-md bg-accion/70" style={{ left: posicion(p10), width: `${((p90 - p10) / (maximo - minimo)) * 100}%` }} />
            <span className="absolute inset-y-1 w-1 -translate-x-1/2 rounded bg-texto" style={{ left: posicion(p50) }} />
            {conIndiferencia && <span className="absolute inset-y-0 -translate-x-1/2 border-l-2 border-dashed border-error-texto" style={{ left: posicion(r.indiferencia) }} />}
          </div>
          <p className="text-[13px] text-texto-secundario">
            Franja: de {numero(p10)} a {numero(p90)} kg/ha. Línea llena: P50. {conIndiferencia ? `Línea punteada: rinde de indiferencia, ${numero(r.indiferencia)} kg/ha.` : "Con este precio y estos gastos no hay un rinde que cubra los costos."}
          </p>
        </figure>
        <p className="max-w-[75ch]">{interpretacion(r.margenes)}</p>

        <details className="rounded-xl border border-divisor px-4">
          <summary className="flex min-h-12 cursor-pointer items-center font-semibold">Entradas y limitaciones</summary>
          <ul className="flex list-disc flex-col gap-1.5 pb-4 pl-5 text-sm">
            <li>Supuestos: precio USD {numero(r.supuestos.precio)}/t, gastos de comercialización {(r.supuestos.gastoProporcional * 100).toLocaleString("es-AR")} % más USD {numero(r.supuestos.gastoPorTonelada)}/t, costos directos {usd(r.supuestos.costosDirectos)}/ha y alquiler {usd(r.supuestos.costoAlquiler)}/ha.</li>
            <li>Suelo: Índice de Productividad {r.indiceProductividad} de las cartas del INTA para el punto marcado.</li>
            <li>Clima: serie observada de NASA POWER y pronóstico de OpenWeather a la fecha.</li>
            <li>Modelo: {r.modelo}.</li>
            <li>No incluye ambientes ni análisis de suelo del lote: para usarlos hay que registrar el lote con un plan pago.</li>
            <li>En esta demostración, el rinde y el suelo son valores simulados.</li>
          </ul>
        </details>
      </section>
    </div>
  );
}
