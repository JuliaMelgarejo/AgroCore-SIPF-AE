/** CUU05: registrar una campaña agrícola. */
import { DENSIDAD, type Especie } from "@/datos/catalogo-demo";
import { HOY_DEMO, PRIORIDAD_CUPO_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { aTextoFecha } from "@/dominio/fechas";
import { politicaPlan } from "@/dominio/politica-plan";
import { validarSuperposicion } from "@/dominio/superposicion";
import type { Lote, NombrePlan } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

export interface LotePlanificado {
  cultivar: string;
  /** aaaa-mm-dd, como lo entrega el campo de fecha. */
  fecha: string;
  densidad: string;
  superficie: string;
  antecesor: string;
}

export interface AltaDeCampania {
  nombre: string;
  especie: Especie;
  cicloAgricola: string;
  lotes: Record<string, LotePlanificado>;
}

export class ServicioRegistrarCampania {
  bloqueo(plan: NombrePlan, datos: DatosDemo, cicloAgricola: string) {
    return politicaPlan.bloqueoAlta(plan, datos.campanias, cicloAgricola, PRIORIDAD_CUPO_DEMO);
  }

  /** Errores y advertencias de la planificación de un lote (CUU05 2b, 4a y 4b). */
  validarLote(datos: DatosDemo, lote: Lote, cicloAgricola: string, p: LotePlanificado): { error: string | null; advertencia: string | null } {
    const sinAviso = (error: string) => ({ error, advertencia: null });
    if (!p.cultivar || !p.fecha || !p.densidad || !p.superficie || !p.antecesor.trim()) return sinAviso("Completá cultivar, fecha, densidad, superficie y antecesor.");
    if (!(Number(p.densidad) > 0)) return sinAviso("La densidad debe ser mayor que cero.");
    if (!(Number(p.superficie) > 0)) return sinAviso("La superficie debe ser mayor que cero.");
    if (Number(p.superficie) > lote.superficieHa) return sinAviso(`La superficie a sembrar no puede superar las ${lote.superficieHa} ha del lote.`);
    return validarSuperposicion(datos, lote.id, cicloAgricola, p.fecha);
  }

  registrar(datos: DatosDemo, plan: NombrePlan, alta: AltaDeCampania, lotes: Lote[]): Resultado & { id?: string } {
    const bloqueo = this.bloqueo(plan, datos, alta.cicloAgricola);
    if (bloqueo) return { ok: false, error: bloqueo.titulo };
    const elegidos = lotes.filter((l) => alta.lotes[l.id]);
    if (elegidos.length === 0) return { ok: false, error: "Elegí al menos un lote." };
    if (elegidos.some((l) => this.validarLote(datos, l, alta.cicloAgricola, alta.lotes[l.id]).error)) return { ok: false, error: "Corregí los datos marcados antes de continuar." };

    const id = `c${datos.campanias.length + 1}`;
    return {
      ok: true,
      id,
      datos: {
        ...datos,
        campanias: [...datos.campanias, { id, nombre: alta.nombre, especie: alta.especie, cicloAgricola: alta.cicloAgricola, estado: "En planificación", lotes: elegidos.map((l) => l.id) }],
        planificaciones: [
          ...datos.planificaciones,
          ...elegidos.map((l, i) => {
            const p = alta.lotes[l.id];
            return {
              id: `p${datos.planificaciones.length + i + 1}`, campaniaId: id, loteId: l.id, cultivar: p.cultivar,
              fechaPrevista: aTextoFecha(p.fecha) || HOY_DEMO, fechaSiembra: null, superficieHa: Number(p.superficie),
              densidad: Number(p.densidad), unidadDensidad: DENSIDAD[alta.especie].unidad, antecesor: p.antecesor.trim(),
              fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: null,
            };
          }),
        ],
      },
    };
  }
}

export const servicioRegistrarCampania = new ServicioRegistrarCampania();
