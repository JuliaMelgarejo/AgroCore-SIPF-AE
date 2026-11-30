/** CUU16 (predicción), CUU26 (recomendación externa) y CUU27 (escenarios). El modelo es simulado. */
import { RINDE_DEMO, type Especie } from "@/datos/catalogo-demo";
import { HOY_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { etiquetaModelo, modeloHabilitado } from "@/dominio/modelos";
import { PLANES } from "@/dominio/politica-plan";
import type { Escenario, NombrePlan, Planificacion, Prediccion, RecomendacionExterna, SupuestoEconomico } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

const especieDe = (datos: DatosDemo, p: Planificacion) => datos.campanias.find((c) => c.id === p.campaniaId)!.especie as Especie;

export class ServicioGenerarPrediccion {
  /** Motivo por el que faltan entradas (CUU16 2b), o `null`. */
  faltantes(datos: DatosDemo, p: Planificacion): string | null {
    if (!p.supuestos) return "Faltan los supuestos económicos del lote.";
    if (!modeloHabilitado(datos.modelos, especieDe(datos, p))) return "No hay una versión de modelo habilitada para esta especie y ámbito.";
    return null;
  }

  /** TODO(CUU16): reemplazar por el servicio de predicción. La demostración repite la predicción vigente o usa valores fijos. */
  generar(datos: DatosDemo, plan: NombrePlan, planificacionId: string, nombre: string): Resultado {
    const p = datos.planificaciones.find((x) => x.id === planificacionId)!;
    if (plan === "Plano") return { ok: false, error: "Las predicciones guardadas requieren un plan pago (RN02)." };
    const falta = this.faltantes(datos, p);
    if (falta) return { ok: false, error: falta };
    const especie = especieDe(datos, p);
    const vigente = datos.predicciones.find((x) => x.planificacionId === p.id && x.version === p.version);
    const [p10, p50, p90] = vigente ? [vigente.p10, vigente.p50, vigente.p90] : RINDE_DEMO[especie];
    const nueva: Prediccion = {
      id: `pr${datos.predicciones.length + 1}`, planificacionId: p.id, version: p.version, nombre: nombre.trim() || `Predicción ${HOY_DEMO.slice(0, 5)}`,
      fecha: HOY_DEMO, modelo: etiquetaModelo(modeloHabilitado(datos.modelos, especie)!), p10, p50, p90,
    };
    // La más reciente queda primera: es la vigente de la versión.
    return { ok: true, datos: { ...datos, predicciones: [nueva, ...datos.predicciones] } };
  }
}

export interface FormularioRecomendacion { planificacionId: string; fuente: string; fecha: string; valor: string; unidad: RecomendacionExterna["unidad"] }

const A_KG = { "kg/ha": 1, "qq/ha": 100, "t/ha": 1000 } as const;

export class ServicioCompararRecomendacionExterna {
  /** Registra siempre; compara solo si la unidad es comparable y hay predicción (CUU26 4a y 6a). */
  registrar(datos: DatosDemo, f: FormularioRecomendacion) {
    if (!f.fuente.trim() || !f.fecha || !(Number(f.valor) > 0)) return { ok: false as const, error: "Completá la fuente, la fecha y el rendimiento esperado." };
    const nuevos: DatosDemo = { ...datos, recomendaciones: [...datos.recomendaciones, { planificacionId: f.planificacionId, fuente: f.fuente.trim(), fecha: f.fecha, valor: Number(f.valor), unidad: f.unidad }] };
    const p = datos.planificaciones.find((x) => x.id === f.planificacionId)!;
    const propia = datos.predicciones.find((x) => x.planificacionId === p.id && x.version === p.version) ?? null;
    if (f.unidad === "% zonal") return { ok: true as const, datos: nuevos, comparacion: null, motivo: "No se calcula la diferencia: un porcentaje sobre el promedio zonal no es comparable con un rendimiento en kg/ha." };
    if (!propia) return { ok: true as const, datos: nuevos, comparacion: null, motivo: "La comparación queda pendiente porque el lote no tiene una predicción vigente." };
    const externaKgHa = Number(f.valor) * A_KG[f.unidad];
    return { ok: true as const, datos: nuevos, comparacion: { externaKgHa, propia, version: p.version, diferencia: externaKgHa - propia.p50 }, motivo: null };
  }
}

export class ServicioSimularEscenarios {
  /** RN05: modificar un escenario no consume cupo; crear uno sí. */
  cupo(datos: DatosDemo, plan: NombrePlan, campaniaId: string) {
    const usados = datos.escenarios.filter((e) => e.campaniaId === campaniaId).length;
    const limite = PLANES[plan].limiteEscenariosPorCampania;
    return { usados, limite, lleno: limite !== null && usados >= limite };
  }

  crear(datos: DatosDemo, plan: NombrePlan, campaniaId: string, prediccionId: string, nombre: string): Resultado {
    if (this.cupo(datos, plan, campaniaId).lleno) return { ok: false, error: "Alcanzaste el cupo de escenarios del plan (RN05)." };
    if (!prediccionId) return { ok: false, error: "Elegí una predicción de partida." };
    const cantidad = datos.escenarios.length;
    const nuevo: Escenario = { id: `es${cantidad + 1}`, campaniaId, prediccionId, nombre: nombre.trim() || `Escenario ${this.cupo(datos, plan, campaniaId).usados + 1}`, cambios: {} };
    return { ok: true, datos: { ...datos, escenarios: [...datos.escenarios, nuevo] } };
  }

  modificar(datos: DatosDemo, id: string, cambios: Escenario["cambios"]): DatosDemo {
    return { ...datos, escenarios: datos.escenarios.map((e) => (e.id === id ? { ...e, cambios: { ...e.cambios, ...cambios } } : e)) };
  }

  supuestos(base: SupuestoEconomico, e: Escenario): SupuestoEconomico {
    const { precio, gastoProporcional, costosDirectos, costoAlquiler } = e.cambios;
    return { ...base, precio: precio ?? base.precio, gastoProporcional: gastoProporcional ?? base.gastoProporcional, costosDirectos: costosDirectos ?? base.costosDirectos, costoAlquiler: costoAlquiler ?? base.costoAlquiler };
  }
}

export const servicioGenerarPrediccion = new ServicioGenerarPrediccion();
export const servicioCompararRecomendacionExterna = new ServicioCompararRecomendacionExterna();
export const servicioSimularEscenarios = new ServicioSimularEscenarios();
