/** CUU28: una predicción sin guardar para el plan Plano (RN02). El modelo y el suelo son simulados. */
import type { Especie } from "@/datos/catalogo-demo";
import type { DatosDemo } from "@/datos/estado";
import { margenBruto, rindeIndiferencia } from "@/dominio/calculos";
import { etiquetaModelo, modeloHabilitado } from "@/dominio/modelos";
import type { NombrePlan, SupuestoEconomico } from "@/dominio/tipos";

/** Los campos numéricos llegan como texto del formulario. */
export interface FormularioRapida {
  latitud: string; longitud: string;
  especie: Especie | ""; cultivar: string; fecha: string; densidad: string; antecesor: string;
  precio: string; gastoPct: string; gastoPorTonelada: string; costosDirectos: string; alquiler: string;
}

export interface ResultadoRapida {
  especie: Especie; cultivar: string; fecha: string; indiceProductividad: number; modelo: string;
  rindes: [number, number, number];
  margenes: [number, number, number];
  indiferencia: number;
  supuestos: SupuestoEconomico;
}

const numero = (t: string) => (t.trim() === "" ? NaN : Number(t.replace(",", ".")));
const a50 = (v: number) => Math.round(v / 50) * 50;

/** TODO(CUU28): el índice sale de las cartas del INTA para el punto; la demostración lo deriva de las coordenadas. */
export function indiceDelPunto(latitud: number, longitud: number) {
  const x = (longitud + 61.26) / 0.2;
  const y = (-32.98 - latitud) / 0.12;
  return Math.round(Math.min(95, Math.max(40, 62 + (1 - y) * 10 + x * 4)));
}

function rindesDemo(especie: Especie, ip: number): [number, number, number] {
  if (especie === "Maíz") { const p = a50(4000 + 60 * ip); return [p - 1300, p, p + 1200]; }
  if (especie === "Trigo") { const p = a50(1200 + 32 * ip); return [p - 600, p, p + 600]; }
  const p = a50(1550 + 27.5 * ip);
  return [p - 700, p, p + 600];
}

export class ServicioPrediccionRapida {
  puedeUsar(datos: DatosDemo, plan: NombrePlan) {
    return plan === "Plano" && !datos.prediccionRapidaUsada;
  }

  /** CUU28 2b: carencias que impiden calcular, sin consumir la predicción. */
  faltantes(datos: DatosDemo, f: FormularioRapida): string[] {
    const out: string[] = [];
    const lat = numero(f.latitud);
    const lon = numero(f.longitud);
    if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) out.push("Marcá la ubicación del lote en el mapa o escribí sus coordenadas.");
    if (!f.especie) out.push("Elegí la especie.");
    else if (!modeloHabilitado(datos.modelos, f.especie)) out.push(`No hay una versión de modelo habilitada para ${f.especie.toLowerCase()}. Elegí otra especie.`);
    else if (!f.cultivar) out.push("Elegí el cultivar.");
    if (!f.fecha) out.push("Ingresá la fecha de siembra.");
    if (!(numero(f.densidad) > 0)) out.push("Ingresá una densidad mayor a cero.");
    if (!f.antecesor) out.push("Elegí el cultivo antecesor.");
    if (!(numero(f.precio) > 0)) out.push("Ingresá el precio de venta.");
    const pct = numero(f.gastoPct);
    if (!(pct >= 0 && pct < 100)) out.push("Los gastos de comercialización van de 0 a 100 %.");
    if (!(numero(f.gastoPorTonelada) >= 0)) out.push("Ingresá los gastos por tonelada (0 si no tenés).");
    if (!(numero(f.costosDirectos) > 0)) out.push("Ingresá los costos directos.");
    if (!(numero(f.alquiler) >= 0)) out.push("Ingresá el alquiler (0 si el lote es propio).");
    return out;
  }

  /** Solo un resultado válido consume la predicción (CUU28 2c). El resultado no se guarda en `datos`. */
  calcular(datos: DatosDemo, plan: NombrePlan, f: FormularioRapida, simularFallo: boolean): { ok: true; datos: DatosDemo; resultado: ResultadoRapida } | { ok: false; error: string } {
    if (!this.puedeUsar(datos, plan)) return { ok: false, error: "La predicción rápida no está disponible para esta cuenta." };
    if (this.faltantes(datos, f).length > 0) return { ok: false, error: "Faltan datos para calcular." };
    if (simularFallo) return { ok: false, error: "No obtuvimos un resultado válido: faltan datos climáticos de la zona para el período. Tu predicción rápida sigue disponible." };
    const especie = f.especie as Especie;
    const ip = indiceDelPunto(numero(f.latitud), numero(f.longitud));
    const supuestos: SupuestoEconomico = {
      precio: numero(f.precio), gastoProporcional: numero(f.gastoPct) / 100, gastoPorTonelada: numero(f.gastoPorTonelada),
      costosDirectos: numero(f.costosDirectos), costoAlquiler: numero(f.alquiler), fuentePrecio: "Informado",
    };
    const rindes = rindesDemo(especie, ip);
    return {
      ok: true,
      datos: { ...datos, prediccionRapidaUsada: true },
      resultado: {
        especie, cultivar: f.cultivar, fecha: f.fecha, indiceProductividad: ip, rindes,
        modelo: etiquetaModelo(modeloHabilitado(datos.modelos, especie)!),
        margenes: rindes.map((r) => margenBruto(r, supuestos)) as [number, number, number],
        indiferencia: rindeIndiferencia(supuestos),
        supuestos,
      },
    };
  }
}

export const servicioPrediccionRapida = new ServicioPrediccionRapida();
