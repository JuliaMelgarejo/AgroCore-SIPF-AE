/** Datos ficticios tomados de docs/prototipo/Main.dc.html. */
import type { Alerta, AvisoAlquiler, Campania, Establecimiento, FuenteDatos, Lote, Planificacion, Prediccion, Seguimiento } from "@/dominio/tipos";

export const HOY_DEMO = "22/10/2026";
export const CICLO_DEMO = "2026/27";

export const CUENTA_DEMO = { titular: "Martina Sosa", miembro: "Diego Ferreyra" };

export const CAMPANIAS_DEMO: Campania[] = [
  { id: "c1", nombre: "Soja de primera 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación", lotes: ["l1", "l2"] },
  { id: "c2", nombre: "Maíz temprano 2026/27", especie: "Maíz", cicloAgricola: "2026/27", estado: "En curso", lotes: ["l3", "l5"] },
  { id: "c3", nombre: "Trigo 2026/27", especie: "Trigo", cicloAgricola: "2026/27", estado: "En curso", lotes: ["l6"] },
  { id: "c4", nombre: "Soja de segunda 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación", lotes: ["l6"] },
  { id: "c5", nombre: "Soja de primera 2025/26", especie: "Soja", cicloAgricola: "2025/26", estado: "Finalizada", lotes: ["l1", "l2"] },
];

/** Orden en que las campañas conservan el cupo en la demo. */
export const PRIORIDAD_CUPO_DEMO = ["c2", "c3", "c1", "c4"];

export const ALERTAS_DEMO: Alerta[] = [
  { id: "a1", tipo: "Déficit hídrico", campaniaId: "c2", lote: "Ruta 33", detalle: "Lluvia acumulada 39 % por debajo de la normal desde la siembra.", fecha: "19/10/2026", grave: true },
  { id: "a2", tipo: "Golpe de calor pronosticado", campaniaId: "c3", lote: "Sur", detalle: "Máximas de 33 °C entre el 26 y el 28/10, durante el llenado de grano.", fecha: "22/10/2026", grave: true },
  { id: "a3", tipo: "Precio bajo el de indiferencia", campaniaId: "c2", lote: "Norte", detalle: "Maíz pizarra USD 157/t; precio de indiferencia USD 160/t.", fecha: "19/10/2026", grave: false },
];

export const CONSULTA_PENDIENTE_DEMO = {
  titulo: "Consulta nueva sobre tu aviso El Tala",
  detalle: "Recibida el 20/10/2026. Aceptala para compartir los datos de contacto.",
};

export const ESTABLECIMIENTOS_DEMO: Establecimiento[] = [
  { id: "e1", nombre: "La Esperanza", localidad: "Casilda, Santa Fe", superficieHa: 368 },
  { id: "e2", nombre: "San José", localidad: "Firmat, Santa Fe", superficieHa: 236 },
  { id: "e3", nombre: "El Tala", localidad: "Arequito, Santa Fe", superficieHa: 182 },
];

export const LOTES_DEMO: Lote[] = [
  { id: "l1", establecimientoId: "e1", nombre: "El Bajo", superficieHa: 96, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 72, origenIndice: "INTA", ambientes: 2, analisisSuelo: 1 },
  { id: "l2", establecimientoId: "e1", nombre: "Molino", superficieHa: 118, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 68, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l3", establecimientoId: "e1", nombre: "Ruta 33", superficieHa: 84, aptitud: "Agrícola", antecesor: "Trigo / Soja de segunda", indiceProductividad: 61, origenIndice: "Declarado", ambientes: 0, analisisSuelo: 0 },
  { id: "l4", establecimientoId: "e1", nombre: "Monte", superficieHa: 62, aptitud: "Ganadera", antecesor: "Pastura", indiceProductividad: null, origenIndice: null, ambientes: 0, analisisSuelo: 0 },
  { id: "l5", establecimientoId: "e2", nombre: "Norte", superficieHa: 120, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 75, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l6", establecimientoId: "e2", nombre: "Sur", superficieHa: 110, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 70, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l7", establecimientoId: "e3", nombre: "Lote A", superficieHa: 92, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 77, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l8", establecimientoId: "e3", nombre: "Lote B", superficieHa: 78, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 71, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
];

export const PLANIFICACIONES_DEMO: Planificacion[] = [
  { id: "p1", campaniaId: "c1", loteId: "l1", cultivar: "Pampa 46 (GM IV corto)", fechaPrevista: "05/11/2026", fechaSiembra: null, superficieHa: 96, densidad: 320000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: null, version: 2, supuestos: { precio: 300, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 420, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p2", campaniaId: "c1", loteId: "l2", cultivar: "Pampa 52 (GM V)", fechaPrevista: "10/11/2026", fechaSiembra: null, superficieHa: 118, densidad: 300000, unidadDensidad: "pl/ha", antecesor: "Soja", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 300, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 430, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p3", campaniaId: "c2", loteId: "l3", cultivar: "Litoral 125", fechaPrevista: "18/09/2026", fechaSiembra: "18/09/2026", superficieHa: 84, densidad: 75000, unidadDensidad: "pl/ha", antecesor: "Trigo / Soja de segunda", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 175, gastoProporcional: 0.1, gastoPorTonelada: 15, costosDirectos: 690, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p4", campaniaId: "c2", loteId: "l5", cultivar: "Litoral 125", fechaPrevista: "20/09/2026", fechaSiembra: "20/09/2026", superficieHa: 120, densidad: 78000, unidadDensidad: "pl/ha", antecesor: "Soja", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 175, gastoProporcional: 0.1, gastoPorTonelada: 15, costosDirectos: 690, costoAlquiler: 380, fuentePrecio: "A3 Mercados" } },
  { id: "p5", campaniaId: "c3", loteId: "l6", cultivar: "Austral 7", fechaPrevista: "05/06/2026", fechaSiembra: "05/06/2026", superficieHa: 110, densidad: 280, unidadDensidad: "pl/m²", antecesor: "Maíz", fechaCosechaPrevista: "10/12/2026", cosecha: null, version: 1, supuestos: { precio: 205, gastoProporcional: 0.09, gastoPorTonelada: 12, costosDirectos: 360, costoAlquiler: 0, fuentePrecio: "BCR" } },
  { id: "p6", campaniaId: "c4", loteId: "l6", cultivar: "Pampa 62 STS (GM VI)", fechaPrevista: "15/12/2026", fechaSiembra: null, superficieHa: 110, densidad: 360000, unidadDensidad: "pl/ha", antecesor: "Trigo", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: null },
  { id: "p7", campaniaId: "c5", loteId: "l1", cultivar: "Pampa 46 (GM IV corto)", fechaPrevista: "02/11/2025", fechaSiembra: "02/11/2025", superficieHa: 96, densidad: 320000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: { fecha: "18/04/2026", superficieHa: 96, rindeBaseKgHa: 3420, humedad: 13.5, final: true, adversidades: [] }, version: 1, supuestos: { precio: 290, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 410, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p8", campaniaId: "c5", loteId: "l2", cultivar: "Pampa 52 (GM V)", fechaPrevista: "08/11/2025", fechaSiembra: "08/11/2025", superficieHa: 118, densidad: 300000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: { fecha: "24/04/2026", superficieHa: 118, rindeBaseKgHa: 3150, humedad: 13.5, final: true, adversidades: [] }, version: 1, supuestos: { precio: 290, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 420, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
];

export const PREDICCIONES_DEMO: Prediccion[] = [
  { nombre: "Base noviembre", fecha: "20/10/2026", planificacionId: "p1", version: 2, p10: 2900, p50: 3600, p90: 4200 },
  { nombre: "Siembra temprana", fecha: "25/09/2026", planificacionId: "p1", version: 1, p10: 3000, p50: 3700, p90: 4300 },
  { nombre: "Base", fecha: "20/10/2026", planificacionId: "p2", version: 1, p10: 2800, p50: 3450, p90: 4050 },
  { nombre: "Al sembrar", fecha: "18/09/2026", planificacionId: "p3", version: 1, p10: 7100, p50: 8400, p90: 9600 },
  { nombre: "Al sembrar", fecha: "20/09/2026", planificacionId: "p4", version: 1, p10: 7600, p50: 8900, p90: 10100 },
  { nombre: "Inicio", fecha: "05/06/2026", planificacionId: "p5", version: 1, p10: 2900, p50: 3500, p90: 4100 },
  { nombre: "Base", fecha: "30/10/2025", planificacionId: "p7", version: 1, p10: 3000, p50: 3600, p90: 4150 },
];

export const SEGUIMIENTOS_DEMO: Seguimiento[] = [
  { planificacionId: "p3", etapa: "V8", lluviaMm: 86, lluviaNormalMm: 142 },
  { planificacionId: "p4", etapa: "V9", lluviaMm: 112, lluviaNormalMm: 140 },
  { planificacionId: "p5", etapa: "Llenado de grano", lluviaMm: 168, lluviaNormalMm: 190 },
];

export const FUENTES_DEMO: FuenteDatos[] = [
  { nombre: "NASA POWER", ultimoDato: "21/10/2026", pendiente: false },
  { nombre: "OpenWeather", ultimoDato: "22/10/2026", pendiente: false },
  { nombre: "BCR", ultimoDato: "19/10/2026", pendiente: false },
  { nombre: "A3 Mercados", ultimoDato: "12/10/2026", pendiente: true },
];

/** Futuro de soja de la demo (USD/t), para el equivalente de los alquileres en quintales (RN13). */
export const PRECIO_SOJA_DEMO = 300;

export const AVISOS_DEMO: AvisoAlquiler[] = [
  { id: "a1", titulo: "Campo agrícola en Chañar Ladeado", zona: "Caseros, Santa Fe", superficieUtilHa: 172, precio: 12, unidad: "qq soja/ha", contrato: "Accidental por cosecha", plazo: "1 cosecha", dobleCultivo: "Sí", disponible: "01/05/2027", consulta: "pendiente" },
  { id: "a2", titulo: "Lotes agrícolas en Arteaga", zona: "Caseros, Santa Fe", superficieUtilHa: 95, precio: 320, unidad: "USD/ha", contrato: "Accidental por cosecha", plazo: "2 cosechas", dobleCultivo: "No", disponible: "01/11/2026", consulta: null },
  { id: "a3", titulo: "Fracción en Bigand", zona: "Caseros, Santa Fe", superficieUtilHa: 140, precio: 10, unidad: "qq soja/ha", contrato: "Accidental por cosecha", plazo: "1 cosecha", dobleCultivo: "Sí", disponible: "15/04/2027", consulta: "aceptada" },
  { id: "a4", titulo: "Campo mixto en Los Molinos", zona: "Caseros, Santa Fe", superficieUtilHa: 160, precio: 11, unidad: "qq soja/ha", contrato: "Arrendamiento", plazo: "3 cosechas", dobleCultivo: "Sí", disponible: "01/06/2027", consulta: null },
];

/** Establecimiento propio con un aviso publicado. */
export const ESTABLECIMIENTO_OFRECIDO_DEMO = "e3";
