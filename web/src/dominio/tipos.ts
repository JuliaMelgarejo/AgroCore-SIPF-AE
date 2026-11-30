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
  nombre: string;
  ultimoDato: string;
  pendiente: boolean;
}

export interface AvisoAlquiler {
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
