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
  id: string;
  nombre: string;
  localidad: string;
  superficieHa: number;
}

export interface Lote {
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
  lluviaMm: number;
  lluviaNormalMm: number;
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
