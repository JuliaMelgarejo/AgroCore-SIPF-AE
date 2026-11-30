/** CUU13, CUU15, CUU21, CUU36 y CUU37. */
import { HOY_DEMO, PRECIO_SOJA_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { HUMEDAD_BASE, quintalesAUsd, rindeAHumedadBase } from "@/dominio/calculos";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import { validarSuperposicion } from "@/dominio/superposicion";
import type { Planificacion, SupuestoEconomico } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

const error = (texto: string): Resultado => ({ ok: false, error: texto });
const buscar = (datos: DatosDemo, id: string) => datos.planificaciones.find((p) => p.id === id)!;
const campaniaDe = (datos: DatosDemo, id: string) => datos.campanias.find((c) => c.id === id)!;

const reemplazar = (datos: DatosDemo, nueva: Planificacion): DatosDemo => ({
  ...datos,
  planificaciones: datos.planificaciones.map((p) => (p.id === nueva.id ? nueva : p)),
});

export interface CambioPlanificacion { cultivar: string; fecha: string; densidad: string; superficie: string }

export class ServicioModificarPlanificacion {
  validar(datos: DatosDemo, id: string, c: CambioPlanificacion, superficieLote: number, esSiembra: boolean): { error: string | null; advertencia: string | null } {
    const falla = (texto: string) => ({ error: texto, advertencia: null });
    if (!c.fecha) return falla("Indicá la fecha.");
    if (esSiembra && c.fecha > aIso(HOY_DEMO)) return falla("La fecha de siembra no puede ser futura.");
    if (!(Number(c.densidad) > 0)) return falla("La densidad debe ser mayor que cero.");
    if (!(Number(c.superficie) > 0)) return falla("La superficie debe ser mayor que cero.");
    if (Number(c.superficie) > superficieLote) return falla(`La superficie no puede superar las ${superficieLote} ha del lote.`);
    const p = buscar(datos, id);
    return validarSuperposicion(datos, p.loteId, campaniaDe(datos, p.campaniaId).cicloAgricola, c.fecha, id);
  }

  cambia(p: Planificacion, c: CambioPlanificacion) {
    return c.cultivar !== p.cultivar || c.fecha !== aIso(p.fechaPrevista) || Number(c.densidad) !== p.densidad || Number(c.superficie) !== p.superficieHa;
  }

  /** Cada cambio guarda una versión nueva; las predicciones anteriores quedan como históricas. */
  modificar(datos: DatosDemo, id: string, c: CambioPlanificacion, superficieLote: number): Resultado {
    const v = this.validar(datos, id, c, superficieLote, false);
    if (v.error) return error(v.error);
    const p = buscar(datos, id);
    if (!this.cambia(p, c)) return { ok: true, datos };
    return { ok: true, datos: reemplazar(datos, { ...p, cultivar: c.cultivar, fechaPrevista: aTextoFecha(c.fecha), densidad: Number(c.densidad), superficieHa: Number(c.superficie), version: p.version + 1 }) };
  }

  /** CUU13 3a: la primera siembra pasa la campaña a En curso. */
  registrarSiembra(datos: DatosDemo, id: string, c: CambioPlanificacion, superficieLote: number): Resultado {
    const v = this.validar(datos, id, c, superficieLote, true);
    if (v.error) return error(v.error);
    const p = buscar(datos, id);
    const nuevos = reemplazar(datos, { ...p, fechaSiembra: aTextoFecha(c.fecha), densidad: Number(c.densidad), superficieHa: Number(c.superficie) });
    return { ok: true, datos: { ...nuevos, campanias: nuevos.campanias.map((k) => (k.id === p.campaniaId && k.estado === "En planificación" ? { ...k, estado: "En curso" } : k)) } };
  }
}

export interface FormularioSupuestos { precio: string; gastoPorcentaje: string; gastoPorTonelada: string; costosDirectos: string; alquiler: string; unidadAlquiler: "usd" | "qq" }

export class ServicioDefinirSupuestos {
  /** Convierte el formulario; el alquiler en quintales de soja pasa a USD/ha (RN13). */
  interpretar(f: FormularioSupuestos): SupuestoEconomico {
    const alquiler = Number(f.alquiler || 0);
    return {
      precio: Number(f.precio), gastoProporcional: Number(f.gastoPorcentaje) / 100, gastoPorTonelada: Number(f.gastoPorTonelada || 0),
      costosDirectos: Number(f.costosDirectos), costoAlquiler: f.unidadAlquiler === "qq" ? quintalesAUsd(alquiler, PRECIO_SOJA_DEMO) : alquiler,
      fuentePrecio: "Informado",
    };
  }

  /** CUU15 4a. */
  validar(f: FormularioSupuestos): string | null {
    if (!(Number(f.precio) > 0)) return "El precio de venta debe ser mayor que cero.";
    if (f.gastoPorcentaje === "" || Number(f.gastoPorcentaje) < 0 || Number(f.gastoPorcentaje) >= 100) return "Los gastos de comercialización deben estar entre 0 y 100 %.";
    if (f.costosDirectos === "" || Number(f.costosDirectos) < 0) return "Indicá los costos directos en USD/ha.";
    if (Number(f.gastoPorTonelada) < 0 || Number(f.alquiler) < 0) return "Los montos no pueden ser negativos.";
    return null;
  }

  definir(datos: DatosDemo, id: string, f: FormularioSupuestos): Resultado {
    const falla = this.validar(f);
    if (falla) return error(falla);
    return { ok: true, datos: reemplazar(datos, { ...buscar(datos, id), supuestos: this.interpretar(f) }) };
  }
}

export interface FormularioCosecha { fecha: string; superficie: string; rinde: string; humedad: string; final: boolean; adversidades: string[] }

export class ServicioRegistrarCosecha {
  rindeBase(f: FormularioCosecha, especie: string): number | null {
    if (f.rinde === "" || f.humedad === "") return null;
    return rindeAHumedadBase(Number(f.rinde), Number(f.humedad), HUMEDAD_BASE[especie]);
  }

  /** CUU21 2a. */
  registrar(datos: DatosDemo, id: string, f: FormularioCosecha): Resultado {
    const p = buscar(datos, id);
    if (!p.fechaSiembra) return error("El lote no tiene la siembra registrada.");
    if (!f.fecha || f.rinde === "" || f.humedad === "") return error("Completá fecha, rendimiento y humedad.");
    if (f.fecha > aIso(HOY_DEMO)) return error("La fecha de cosecha no puede ser futura.");
    if (f.fecha < aIso(p.fechaSiembra)) return error(`La cosecha no puede ser anterior a la siembra (${p.fechaSiembra}).`);
    if (!(Number(f.superficie) > 0) || Number(f.superficie) > p.superficieHa) return error(`La superficie cosechada debe ser mayor que cero y no superar la sembrada (${p.superficieHa} ha).`);
    if (Number(f.rinde) < 0 || Number(f.humedad) < 0 || Number(f.humedad) >= 100) return error("Revisá el rendimiento y la humedad.");
    const rinde = this.rindeBase(f, campaniaDe(datos, p.campaniaId).especie)!;
    return { ok: true, datos: reemplazar(datos, { ...p, cosecha: { fecha: aTextoFecha(f.fecha), superficieHa: Number(f.superficie), rindeBaseKgHa: Math.round(rinde), humedad: Number(f.humedad), final: f.final, adversidades: f.adversidades } }) };
  }
}

const cambiarEstado = (datos: DatosDemo, id: string, estado: "Finalizada" | "Eliminada"): DatosDemo => ({
  ...datos,
  campanias: datos.campanias.map((c) => (c.id === id ? { ...c, estado } : c)),
});

export class ServicioFinalizarCampania {
  /** CUU36 2a: cada lote sin cosecha final necesita un motivo. */
  finalizar(datos: DatosDemo, id: string, motivos: Record<string, string>): Resultado {
    const faltan = datos.planificaciones.some((p) => p.campaniaId === id && !p.cosecha?.final && !motivos[p.id]);
    if (faltan) return error("Indicá el motivo de los lotes sin cosecha final.");
    return { ok: true, datos: cambiarEstado(datos, id, "Finalizada") };
  }
}

export class ServicioEliminarCampania {
  /** CUU37: la campaña se oculta y se conserva; el alta del ciclo no se repone (RN23). */
  eliminar(datos: DatosDemo, id: string): Resultado {
    return { ok: true, datos: cambiarEstado(datos, id, "Eliminada") };
  }
}

export const servicioModificarPlanificacion = new ServicioModificarPlanificacion();
export const servicioDefinirSupuestos = new ServicioDefinirSupuestos();
export const servicioRegistrarCosecha = new ServicioRegistrarCosecha();
export const servicioFinalizarCampania = new ServicioFinalizarCampania();
export const servicioEliminarCampania = new ServicioEliminarCampania();
