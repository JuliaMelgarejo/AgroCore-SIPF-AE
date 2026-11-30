export type NombrePlan = "Plano" | "Básico" | "Profesional" | "Empresarial";
export type Rol = "titular" | "miembro" | "datos" | "modelos";
export type EstadoCampania = "En planificación" | "En curso" | "Finalizada" | "Eliminada";
export type ModoDatos = "normal" | "cargando" | "vacio" | "error";

export interface Campania {
  id: string;
  nombre: string;
  especie: string;
  cicloAgricola: string;
  estado: EstadoCampania;
  lotes: string[];
  /** RN10 y RN22: el titular no la eligió para seguir activa al cambiar de plan. */
  congeladaPorEleccion?: boolean;
}

export interface TitularCuenta {
  titular: string;
  correo: string;
  telefono: string;
  /** Se muestra enmascarado. */
  cuit: string;
}

export interface UsuarioCuenta {
  id: string;
  nombre: string;
  correo: string;
  rol: "Titular" | "Miembro";
  estado: "Activo" | "Invitación enviada" | "Inhabilitado";
}

export interface CredencialApi {
  id: string;
  nombre: string;
  /** Lo único que se conserva visible; de la clave completa solo se guarda el resumen (RN09). */
  prefijo: string;
  alta: string;
  ultimoUso: string;
  estado: "Activa" | "Revocada";
}

export interface Suscripcion {
  /** Período abonado, dd/mm/aaaa. */
  desde: string;
  hasta: string;
  /** Cambio que rige al terminar el período (RN10 y RN11). `activas`: campañas que siguen activas. */
  cambioProgramado: { plan: NombrePlan; activas: string[] } | null;
  /** CUU03 6b y CUU07 4b: cobro sin confirmación de la pasarela. No se inicia otro. */
  pagoPendiente: { plan: NombrePlan; importe: number; tipo: "contratar" | "subir" } | null;
}

export interface Establecimiento {
  contorno: [number, number][] | null;
  id: string;
  nombre: string;
  localidad: string;
  superficieHa: number;
}

export interface Ambiente {
  id: string;
  loteId: string;
  nombre: string;
  superficieHa: number;
  contorno: [number, number][];
}

export interface Horizonte {
  profundidad: string;
  /** `null`: no informado. */
  ph: number | null;
  materiaOrganica: number | null;
  fosforo: number | null;
}

export interface AnalisisSuelo {
  loteId: string;
  fecha: string;
  laboratorio: string;
  horizontes: Horizonte[];
}

export interface Lote {
  contorno: [number, number][] | null;
  id: string;
  establecimientoId: string;
  nombre: string;
  superficieHa: number;
  aptitud: string;
  antecesor: string;
  indiceProductividad: number | null;
  origenIndice: "INTA" | "Declarado" | null;
  ambientes: number;
  analisisSuelo: number;
}

export interface SupuestoEconomico {
  /** Precio de venta, USD/t. */
  precio: number;
  /** Gastos de comercialización proporcionales (fracción). */
  gastoProporcional: number;
  /** Gastos de comercialización, USD/t. */
  gastoPorTonelada: number;
  costosDirectos: number;
  costoAlquiler: number;
  fuentePrecio: "A3 Mercados" | "BCR" | "Informado";
}

export interface Planificacion {
  id: string;
  campaniaId: string;
  loteId: string;
  cultivar: string;
  fechaPrevista: string;
  fechaSiembra: string | null;
  superficieHa: number;
  densidad: number;
  unidadDensidad: "pl/ha" | "pl/m²";
  antecesor: string;
  fechaCosechaPrevista: string | null;
  cosecha: Cosecha | null;
  version: number;
  supuestos: SupuestoEconomico | null;
}

export interface Cosecha {
  fecha: string;
  superficieHa: number;
  /** kg/ha expresados a la humedad base de la especie (RN17). */
  rindeBaseKgHa: number;
  humedad: number;
  final: boolean;
  adversidades: string[];
}

export interface Prediccion {
  id: string;
  modelo: string;
  nombre: string;
  fecha: string;
  planificacionId: string;
  version: number;
  /** Rendimientos en kg/ha (RN13: no mezclar unidades). */
  p10: number;
  p50: number;
  p90: number;
}

export interface Seguimiento {
  planificacionId: string;
  etapa: string;
  etapaDesde: string;
  etapas: { nombre: string; fecha: string }[];
  lluviaMm: number;
  lluviaNormalMm: number;
  rindeReestimadoKgHa: number;
  precioMercado: number;
  fuenteMercado: string;
}

export interface Escenario {
  id: string;
  campaniaId: string;
  prediccionId: string;
  nombre: string;
  /** Parámetros que difieren de los supuestos y la planificación de la predicción base. */
  cambios: Partial<Pick<SupuestoEconomico, "precio" | "gastoProporcional" | "costosDirectos" | "costoAlquiler">> & { densidad?: number; fechaSiembra?: string };
}

export interface Observacion {
  planificacionId: string;
  fecha: string;
  tipo: "Lluvia" | "Etapa";
  valor: string;
}

export interface Aplicacion {
  planificacionId: string;
  insumo: string;
  fecha: string;
  dosis: string;
  costoUsdHa: number;
}

export interface RecomendacionExterna {
  planificacionId: string;
  fuente: string;
  fecha: string;
  valor: number;
  unidad: "kg/ha" | "qq/ha" | "t/ha" | "% zonal";
}

export interface FuenteDatos {
  id: string;
  nombre: string;
  datos: string;
  frecuencia: string;
  /** Fecha dd/mm/aaaa o, en las fuentes versionadas, la versión. */
  ultimoDato: string;
  actualizado: string;
  pendiente: boolean;
  nota: string;
  /** La usa el seguimiento diario de las campañas. */
  enSeguimiento: boolean;
  /** Último período pedido. */
  desde: string;
  hasta: string;
}

export interface EvaluacionModelo {
  fecha: string;
  /** RN20: 100 % menos el error porcentual absoluto medio del P50. */
  precision: number;
  errorMedio: string;
  /** Porcentaje de rindes reales entre P10 y P90. */
  cobertura: string;
  poblacion: string;
  periodo: string;
}

export interface VersionModelo {
  id: string;
  especie: string;
  version: string;
  ambito: string;
  estado: "Habilitada" | "Anterior" | "Candidata" | "Evaluada sin habilitar" | "Datos incompatibles";
  precision: number | null;
  desde: string;
  detalle: string;
  evaluacion: EvaluacionModelo | null;
}

export interface EjecucionSeguimiento {
  fecha: string;
  planificaciones: number;
  alertas: string;
  pendientes: string;
  resultado: string;
  completa: boolean;
}

export interface LoteAviso {
  nombre: string;
  superficieHa: number;
  aptitud: string;
  antecesor: string;
  indiceProductividad: number;
}

export interface MiAviso {
  id: string;
  establecimientoId: string | null;
  titulo: string;
  estado: "Publicado" | "Pausado" | "Borrador" | "Dado de baja";
  publicado: string | null;
  condiciones: CondicionesAviso;
}

export interface CondicionesAviso {
  precio: string;
  unidad: "qq soja/ha" | "USD/ha";
  formaPago: string;
  contrato: string;
  plazoCosechas: string;
  disponible: string;
  acceso: string;
  kmAsfalto: string;
  infraestructura: string;
  dobleCultivo: boolean;
  restricciones: string;
}

export interface ConsultaRecibida {
  id: string;
  avisoId: string;
  fecha: string;
  mensaje: string;
  estado: "pendiente" | "aceptada" | "rechazada";
  interesado: string;
}

export interface CandidatoAlquiler {
  campaniaId: string;
  avisoId: string;
  nombre: string;
  margenTotal: number;
  margenHa: number;
  lotesEnRiesgo: number;
  lotes: number;
  fecha: string;
}

export interface AvisoAlquiler {
  publicado: string;
  /** RN18: lo único que se muestra antes de aceptar la consulta. */
  zonaAproximada: string;
  ubicacionExacta: string;
  acceso: string;
  infraestructura: string;
  lotes: LoteAviso[];
  consultaEnviada: string | null;
  contacto: string | null;
  id: string;
  titulo: string;
  zona: string;
  superficieUtilHa: number;
  precio: number;
  unidad: "qq soja/ha" | "USD/ha";
  contrato: string;
  plazo: string;
  dobleCultivo: "Sí" | "No";
  disponible: string;
  consulta: "pendiente" | "aceptada" | null;
}

export interface Alerta {
  id: string;
  tipo: string;
  campaniaId: string;
  lote: string;
  detalle: string;
  fecha: string;
  grave: boolean;
}
