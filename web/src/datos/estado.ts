/** Estado simulado en memoria: reemplaza al servidor y la base de datos. Se pierde al recargar. */
import type { Ambiente, AnalisisSuelo, Establecimiento, Lote, Aplicacion, Campania, Escenario, Observacion, Planificacion, Prediccion, RecomendacionExterna, Seguimiento } from "@/dominio/tipos";
import { AMBIENTES_DEMO, ANALISIS_DEMO, ESTABLECIMIENTOS_DEMO, LOTES_DEMO, APLICACIONES_DEMO, CAMPANIAS_DEMO, ESCENARIOS_DEMO, OBSERVACIONES_DEMO, PLANIFICACIONES_DEMO, PREDICCIONES_DEMO, SEGUIMIENTOS_DEMO } from "./demo";

export interface DatosDemo {
  establecimientos: Establecimiento[];
  lotes: Lote[];
  ambientes: Ambiente[];
  analisis: AnalisisSuelo[];
  campanias: Campania[];
  planificaciones: Planificacion[];
  predicciones: Prediccion[];
  escenarios: Escenario[];
  seguimientos: Seguimiento[];
  observaciones: Observacion[];
  aplicaciones: Aplicacion[];
  recomendaciones: RecomendacionExterna[];
}

export const DATOS_INICIALES: DatosDemo = {
  establecimientos: ESTABLECIMIENTOS_DEMO,
  lotes: LOTES_DEMO,
  ambientes: AMBIENTES_DEMO,
  analisis: ANALISIS_DEMO,
  campanias: CAMPANIAS_DEMO,
  planificaciones: PLANIFICACIONES_DEMO,
  predicciones: PREDICCIONES_DEMO,
  escenarios: ESCENARIOS_DEMO,
  seguimientos: SEGUIMIENTOS_DEMO,
  observaciones: OBSERVACIONES_DEMO,
  aplicaciones: APLICACIONES_DEMO,
  recomendaciones: [],
};
