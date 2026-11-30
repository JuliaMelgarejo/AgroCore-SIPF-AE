/** Estado simulado en memoria: reemplaza al servidor y la base de datos. Se pierde al recargar. */
import type { AvisoAlquiler, CandidatoAlquiler, ConsultaRecibida, MiAviso, Ambiente, AnalisisSuelo, Establecimiento, Lote, Aplicacion, Campania, Escenario, Observacion, Planificacion, Prediccion, RecomendacionExterna, Seguimiento, CredencialApi, Suscripcion, TitularCuenta, UsuarioCuenta } from "@/dominio/tipos";
import { AVISOS_DEMO, CANDIDATOS_DEMO, CONSULTAS_DEMO, MIS_AVISOS_DEMO, AMBIENTES_DEMO, ANALISIS_DEMO, ESTABLECIMIENTOS_DEMO, LOTES_DEMO, APLICACIONES_DEMO, CAMPANIAS_DEMO, ESCENARIOS_DEMO, OBSERVACIONES_DEMO, PLANIFICACIONES_DEMO, PREDICCIONES_DEMO, SEGUIMIENTOS_DEMO, CUENTA_DEMO, USUARIOS_DEMO, CREDENCIALES_DEMO, SUSCRIPCION_DEMO } from "./demo";

export interface DatosDemo {
  cuenta: TitularCuenta;
  usuarios: UsuarioCuenta[];
  credenciales: CredencialApi[];
  suscripcion: Suscripcion;
  avisos: AvisoAlquiler[];
  misAvisos: MiAviso[];
  consultas: ConsultaRecibida[];
  candidatos: CandidatoAlquiler[];
  /** RN02: el plan Plano tiene una sola predicción rápida. */
  prediccionRapidaUsada: boolean;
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
  cuenta: CUENTA_DEMO,
  usuarios: USUARIOS_DEMO,
  credenciales: CREDENCIALES_DEMO,
  suscripcion: SUSCRIPCION_DEMO,
  avisos: AVISOS_DEMO,
  misAvisos: MIS_AVISOS_DEMO,
  consultas: CONSULTAS_DEMO,
  candidatos: CANDIDATOS_DEMO,
  prediccionRapidaUsada: false,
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
