/**
 * Única fuente de las reglas de plan (RN03 a RN09, RN12, RN22 y RN23).
 * La interfaz recibe `Capacidades` y `EstadoCupos` y solo los refleja.
 * `null` en un límite significa «sin límite».
 */
import type { Campania, NombrePlan, Rol } from "./tipos";

export type Formato = "PDF" | "CSV" | "JSON";

export interface Plan {
  nombre: NombrePlan;
  precioMensualUsd: number;
  limiteCampaniasActivas: number | null;
  limiteAltasPorCiclo: number | null;
  limiteEscenariosPorCampania: number | null;
  maxUsuarios: number;
  formatosHabilitados: Formato[];
}

export const PLANES: Record<NombrePlan, Plan> = {
  Plano: { nombre: "Plano", precioMensualUsd: 0, limiteCampaniasActivas: 0, limiteAltasPorCiclo: 0, limiteEscenariosPorCampania: 0, maxUsuarios: 1, formatosHabilitados: [] },
  "Básico": { nombre: "Básico", precioMensualUsd: 25, limiteCampaniasActivas: 2, limiteAltasPorCiclo: 4, limiteEscenariosPorCampania: 1, maxUsuarios: 1, formatosHabilitados: [] },
  Profesional: { nombre: "Profesional", precioMensualUsd: 60, limiteCampaniasActivas: null, limiteAltasPorCiclo: null, limiteEscenariosPorCampania: 5, maxUsuarios: 1, formatosHabilitados: ["PDF"] },
  Empresarial: { nombre: "Empresarial", precioMensualUsd: 150, limiteCampaniasActivas: null, limiteAltasPorCiclo: null, limiteEscenariosPorCampania: null, maxUsuarios: 5, formatosHabilitados: ["PDF", "CSV", "JSON"] },
};

export interface Capacidades {
  plan: Plan;
  rol: Rol;
  gestionaCampanias: boolean;
  comparaEscenarios: boolean;
  tieneSeguimiento: boolean;
  gestionaMiembros: boolean;
  gestionaCredencialesApi: boolean;
  gestionaSuscripcion: boolean;
  tienePrediccionRapida: boolean;
  puedeIngresar: boolean;
  esPersonalInterno: boolean;
}

export interface Cupo {
  etiqueta: string;
  usado: number;
  /** `null`: sin límite, no corresponde mostrar un medidor. */
  limite: number | null;
}

export interface CampaniaConPlan extends Campania {
  activa: boolean;
  congelada: boolean;
}

export interface BloqueoAlta {
  titulo: string;
  texto: string;
}

export class PoliticaPlan {
  /** RN03 y RN04: motivo por el que no se puede registrar una campaña en el ciclo, o `null`. */
  bloqueoAlta(nombrePlan: NombrePlan, campanias: Campania[], cicloAgricola: string, prioridad: string[]): BloqueoAlta | null {
    const plan = PLANES[nombrePlan];
    if (nombrePlan === "Plano") {
      return { titulo: "Las campañas requieren un plan pago", texto: "En el plan Plano podés hacer una predicción rápida y usar el mercado de alquileres. Para registrar campañas, contratá Básico, Profesional o Empresarial." };
    }
    const activas = this.aplicarCupo(campanias, nombrePlan, prioridad).filter((c) => c.activa).length;
    if (plan.limiteCampaniasActivas !== null && activas >= plan.limiteCampaniasActivas) {
      return { titulo: `Alcanzaste las ${plan.limiteCampaniasActivas} campañas activas del plan ${nombrePlan}`, texto: "Finalizá o eliminá una campaña activa para liberar cupo, o pasá a Profesional, que no tiene límite de campañas activas (RN03)." };
    }
    const altas = campanias.filter((c) => c.cicloAgricola === cicloAgricola).length;
    if (plan.limiteAltasPorCiclo !== null && altas >= plan.limiteAltasPorCiclo) {
      return { titulo: `Alcanzaste las ${plan.limiteAltasPorCiclo} altas del ciclo ${cicloAgricola}`, texto: `El plan ${nombrePlan} permite ${plan.limiteAltasPorCiclo} altas por ciclo agrícola. Eliminar una campaña no devuelve el alta (RN04 y RN23).` };
    }
    return null;
  }

  capacidades(nombrePlan: NombrePlan, rol: Rol): Capacidades {
    const plan = PLANES[nombrePlan];
    const pago = nombrePlan !== "Plano";
    const empresarial = nombrePlan === "Empresarial";
    const interno = rol === "datos" || rol === "modelos";
    const titular = rol === "titular";
    return {
      plan,
      rol,
      gestionaCampanias: pago,
      comparaEscenarios: nombrePlan === "Profesional" || empresarial, // RN06
      tieneSeguimiento: pago, // RN12
      gestionaMiembros: empresarial && titular, // RN08
      gestionaCredencialesApi: empresarial && titular, // RN09
      gestionaSuscripcion: titular,
      tienePrediccionRapida: !pago, // RN02
      puedeIngresar: interno || rol !== "miembro" || empresarial, // CUU01 2e
      esPersonalInterno: interno,
    };
  }

  /**
   * Marca las campañas activas que superan el cupo (RN03, RN22).
   * Las que el titular dejó afuera quedan congeladas; entre las demás, `prioridad` es el orden en que
   * se conservan activas cuando la demostración cambia de plan sin pasar por la elección (RN10).
   */
  aplicarCupo(campanias: Campania[], nombrePlan: NombrePlan, prioridad: string[]): CampaniaConPlan[] {
    const limite = PLANES[nombrePlan].limiteCampaniasActivas;
    const esActiva = (c: Campania) => c.estado === "En planificación" || c.estado === "En curso";
    const orden = (id: string) => {
      const i = prioridad.indexOf(id);
      return i < 0 ? prioridad.length : i;
    };
    const candidatas = campanias.filter((c) => esActiva(c) && !c.congeladaPorEleccion).sort((a, b) => orden(a.id) - orden(b.id));
    const habilitadas = new Set(candidatas.slice(0, limite ?? candidatas.length).map((c) => c.id));
    return campanias
      .filter((c) => c.estado !== "Eliminada")
      .map((c) => {
        const congelada = esActiva(c) && !habilitadas.has(c.id);
        return { ...c, congelada, activa: esActiva(c) && !congelada };
      });
  }

  cupos(nombrePlan: NombrePlan, campanias: Campania[], cicloAgricola: string, prioridad: string[]): Cupo[] {
    const plan = PLANES[nombrePlan];
    // RN04 y RN23: las eliminadas y finalizadas siguen contando como alta del ciclo.
    const altas = campanias.filter((c) => c.cicloAgricola === cicloAgricola).length;
    const activas = this.aplicarCupo(campanias, nombrePlan, prioridad).filter((c) => c.activa).length;
    const cupos: Cupo[] = [{ etiqueta: "Campañas activas", usado: activas, limite: plan.limiteCampaniasActivas }];
    if (plan.limiteAltasPorCiclo !== null) {
      cupos.push({ etiqueta: `Altas del ciclo ${cicloAgricola}`, usado: altas, limite: plan.limiteAltasPorCiclo });
    }
    return cupos;
  }
}

export const politicaPlan = new PoliticaPlan();
