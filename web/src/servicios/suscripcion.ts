/** CUU03 (cambiar de plan), CUU04 (cancelar) y CUU07 (contratar). El cobro pasa por PasarelaPago. */
import { HOY_DEMO, PRIORIDAD_CUPO_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import { PLANES, politicaPlan } from "@/dominio/politica-plan";
import type { NombrePlan, Suscripcion } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

export type TipoCambio = "contratar" | "subir" | "bajar" | "cancelar";

const DIA = 86_400_000;
const instante = (f: string) => Date.parse(aIso(f));

/** Campañas activas y congeladas que tiene la cuenta con un plan. */
export function campaniasSegunPlan(datos: DatosDemo, plan: NombrePlan) {
  const todas = politicaPlan.aplicarCupo(datos.campanias, plan, PRIORIDAD_CUPO_DEMO);
  return { activas: todas.filter((c) => c.activa), congeladas: todas.filter((c) => c.congelada) };
}

export class ServicioCambiarPlan {
  /** `null`: es el plan vigente (CUU03 3a). */
  tipo(actual: NombrePlan, destino: NombrePlan): TipoCambio | null {
    if (actual === destino) return null;
    if (destino === "Plano") return "cancelar";
    if (actual === "Plano") return "contratar";
    return PLANES[destino].precioMensualUsd > PLANES[actual].precioMensualUsd ? "subir" : "bajar";
  }

  /** RN10: diferencia de precio proporcional a los días que faltan del período, contando hoy. */
  ajuste(s: Suscripcion, actual: NombrePlan, destino: NombrePlan) {
    const total = Math.round((instante(s.hasta) - instante(s.desde)) / DIA) + 1;
    // La fecha de la demostración está fija: al simular el fin de un período, nunca se cobra más de un período.
    const restantes = Math.min(total, Math.max(0, Math.round((instante(s.hasta) - instante(HOY_DEMO)) / DIA) + 1));
    const diferencia = PLANES[destino].precioMensualUsd - PLANES[actual].precioMensualUsd;
    return { diferencia, restantes, total, importe: Math.round(((diferencia * restantes) / total) * 100) / 100 };
  }

  /** CUU03 3b: el plan menor rige al terminar el período, sin ajuste. */
  programarBaja(datos: DatosDemo, destino: NombrePlan, activas: string[]): Resultado {
    const cupo = PLANES[destino].limiteCampaniasActivas;
    if (cupo !== null && activas.length > cupo) return { ok: false, error: `Elegí como máximo ${cupo} campañas.` };
    return { ok: true, datos: { ...datos, suscripcion: { ...datos.suscripcion, cambioProgramado: { plan: destino, activas } } } };
  }

  /** TODO(CUU03): anular un cambio programado figura en el prototipo y no en los casos de uso. */
  anularProgramado(datos: DatosDemo): DatosDemo {
    return { ...datos, suscripcion: { ...datos.suscripcion, cambioProgramado: null } };
  }

  /** Lo que en el producto real hace el servidor al llegar la fecha efectiva. */
  aplicarFinDePeriodo(datos: DatosDemo, actual: NombrePlan): DatosDemo {
    const cambio = datos.suscripcion.cambioProgramado;
    if (!cambio) return datos;
    const suscripcion = { ...datos.suscripcion, cambioProgramado: null, desde: "01/11/2026", hasta: "30/11/2026" };
    // En Plano no hay cupo: todas quedan congeladas sin necesidad de marcarlas (RN11).
    if (cambio.plan === "Plano") return { ...datos, suscripcion };
    const habiaQueElegir = campaniasSegunPlan(datos, actual).activas.length > (PLANES[cambio.plan].limiteCampaniasActivas ?? Infinity);
    if (!habiaQueElegir) return { ...datos, suscripcion };
    const activas = new Set(campaniasSegunPlan(datos, actual).activas.map((c) => c.id));
    return { ...datos, suscripcion, campanias: datos.campanias.map((c) => (activas.has(c.id) && !cambio.activas.includes(c.id) ? { ...c, congeladaPorEleccion: true } : c)) };
  }
}

export class ServicioContratarSuscripcion {
  /** CUU03 6b y CUU07 4b: queda pendiente de conciliación y no se inicia otro cobro. */
  registrarPendiente(datos: DatosDemo, pago: NonNullable<Suscripcion["pagoPendiente"]>): DatosDemo {
    return { ...datos, suscripcion: { ...datos.suscripcion, pagoPendiente: pago } };
  }

  /**
   * Aplica el plan con el pago confirmado. Las campañas que estaban congeladas siguen así
   * hasta que el titular elija cuáles reactivar (CUU07 4d).
   */
  activar(datos: DatosDemo, anterior: NombrePlan): DatosDemo {
    const congeladas = new Set(campaniasSegunPlan(datos, anterior).congeladas.map((c) => c.id));
    const periodo = anterior === "Plano"
      ? { desde: HOY_DEMO, hasta: aTextoFecha(new Date(instante(HOY_DEMO) + 30 * DIA).toISOString().slice(0, 10)) }
      : { desde: datos.suscripcion.desde, hasta: datos.suscripcion.hasta };
    return {
      ...datos,
      suscripcion: { ...periodo, cambioProgramado: null, pagoPendiente: null },
      campanias: datos.campanias.map((c) => (congeladas.has(c.id) ? { ...c, congeladaPorEleccion: true } : c)),
    };
  }

  /** Cuántas campañas más admite el plan; `null` es sin límite. */
  lugares(datos: DatosDemo, plan: NombrePlan): number | null {
    const cupo = PLANES[plan].limiteCampaniasActivas;
    return cupo === null ? null : Math.max(0, cupo - campaniasSegunPlan(datos, plan).activas.length);
  }

  reactivar(datos: DatosDemo, plan: NombrePlan, ids: string[]): Resultado {
    const lugares = this.lugares(datos, plan);
    if (lugares !== null && ids.length > lugares) return { ok: false, error: `Elegí como máximo ${lugares} campañas.` };
    return { ok: true, datos: { ...datos, campanias: datos.campanias.map((c) => (ids.includes(c.id) ? { ...c, congeladaPorEleccion: false } : c)) } };
  }
}

export class ServicioCancelarSuscripcion {
  /** RN11: rige al terminar el período abonado. */
  confirmar(datos: DatosDemo): DatosDemo {
    return { ...datos, suscripcion: { ...datos.suscripcion, cambioProgramado: { plan: "Plano", activas: [] } } };
  }
}

export const servicioCambiarPlan = new ServicioCambiarPlan();
export const servicioContratarSuscripcion = new ServicioContratarSuscripcion();
export const servicioCancelarSuscripcion = new ServicioCancelarSuscripcion();
