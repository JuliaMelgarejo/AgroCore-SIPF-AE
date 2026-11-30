/** Estado simulado en memoria: reemplaza al servidor y la base de datos. Se pierde al recargar. */
import type { Campania, Planificacion, Prediccion } from "@/dominio/tipos";
import { CAMPANIAS_DEMO, PLANIFICACIONES_DEMO, PREDICCIONES_DEMO } from "./demo";

export interface DatosDemo {
  campanias: Campania[];
  planificaciones: Planificacion[];
  predicciones: Prediccion[];
}

export const DATOS_INICIALES: DatosDemo = {
  campanias: CAMPANIAS_DEMO,
  planificaciones: PLANIFICACIONES_DEMO,
  predicciones: PREDICCIONES_DEMO,
};
