/** CUU06: resultados de una campaña, ponderados por la superficie de cada planificación. */
import { PLANIFICACIONES_DEMO, PREDICCIONES_DEMO } from "@/datos/demo";
import { margenBruto, rindeIndiferencia } from "@/dominio/calculos";
import type { Planificacion, Prediccion } from "@/dominio/tipos";

export interface ResultadoLote {
  planificacion: Planificacion;
  prediccion: Prediccion | null;
  margen: { p10: number; p50: number; p90: number } | null;
  rindeIndiferencia: number | null;
}

export interface ResumenCampania {
  lotes: ResultadoLote[];
  superficieHa: number;
  lotesConResultado: number;
  /** `null` mientras ningún lote tenga predicción vigente y supuestos. */
  rindeP50: number | null;
  margen: { p10: number; p50: number; p90: number } | null;
}

export class ServicioConsultarResultados {
  resumen(campaniaId: string): ResumenCampania {
    const lotes = PLANIFICACIONES_DEMO.filter((p) => p.campaniaId === campaniaId).map((planificacion): ResultadoLote => {
      const prediccion = PREDICCIONES_DEMO.find((x) => x.planificacionId === planificacion.id && x.version === planificacion.version) ?? null;
      const s = planificacion.supuestos;
      return {
        planificacion,
        prediccion,
        margen: prediccion && s ? { p10: margenBruto(prediccion.p10, s), p50: margenBruto(prediccion.p50, s), p90: margenBruto(prediccion.p90, s) } : null,
        rindeIndiferencia: s ? rindeIndiferencia(s) : null,
      };
    });
    const completos = lotes.filter((l) => l.prediccion && l.margen);
    const superficie = completos.reduce((a, l) => a + l.planificacion.superficieHa, 0);
    const ponderar = (valor: (l: ResultadoLote) => number) =>
      completos.reduce((a, l) => a + valor(l) * l.planificacion.superficieHa, 0) / superficie;
    return {
      lotes,
      superficieHa: lotes.reduce((a, l) => a + l.planificacion.superficieHa, 0),
      lotesConResultado: completos.length,
      rindeP50: completos.length ? ponderar((l) => l.prediccion!.p50) : null,
      margen: completos.length
        ? { p10: ponderar((l) => l.margen!.p10), p50: ponderar((l) => l.margen!.p50), p90: ponderar((l) => l.margen!.p90) }
        : null,
    };
  }
}

export const servicioConsultarResultados = new ServicioConsultarResultados();
