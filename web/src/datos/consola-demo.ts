/** Datos ficticios de la consola interna, tomados del prototipo. */
import type { EjecucionSeguimiento, FuenteDatos, VersionModelo } from "@/dominio/tipos";

export const FUENTES_INICIALES: FuenteDatos[] = [
  { id: "nasa", nombre: "NASA POWER", datos: "Clima observado", frecuencia: "Diaria", ultimoDato: "21/10/2026", actualizado: "22/10/2026 05:10", pendiente: false, nota: "", enSeguimiento: true, desde: "15/10/2026", hasta: "21/10/2026" },
  { id: "ow", nombre: "OpenWeather", datos: "Pronóstico a 7 días", frecuencia: "Diaria", ultimoDato: "22/10/2026", actualizado: "22/10/2026 05:12", pendiente: false, nota: "", enSeguimiento: true, desde: "22/10/2026", hasta: "28/10/2026" },
  { id: "sg", nombre: "SoilGrids", datos: "Propiedades del suelo", frecuencia: "A demanda", ultimoDato: "versión 2.0", actualizado: "02/09/2026", pendiente: false, nota: "", enSeguimiento: false, desde: "01/09/2026", hasta: "22/10/2026" },
  { id: "inta", nombre: "Cartas de suelo del INTA", datos: "Índice de Productividad", frecuencia: "A demanda", ultimoDato: "hojas 1:50.000", actualizado: "02/09/2026", pendiente: false, nota: "", enSeguimiento: false, desde: "01/09/2026", hasta: "22/10/2026" },
  { id: "bcr", nombre: "BCR", datos: "Precios de referencia", frecuencia: "Semanal", ultimoDato: "19/10/2026", actualizado: "19/10/2026 18:00", pendiente: false, nota: "", enSeguimiento: true, desde: "13/10/2026", hasta: "19/10/2026" },
  { id: "a3", nombre: "A3 Mercados", datos: "Precios de futuros", frecuencia: "Semanal", ultimoDato: "12/10/2026", actualizado: "12/10/2026 18:00", pendiente: true, nota: "Sin respuesta en la ejecución del 19/10. Se usan los datos del 12/10.", enSeguimiento: true, desde: "13/10/2026", hasta: "19/10/2026" },
];

const AMBITO = "núcleo sur de Santa Fe";

export const MODELOS_INICIALES: VersionModelo[] = [
  { id: "soja-32", especie: "Soja", version: "v3.2", ambito: AMBITO, estado: "Habilitada", precision: 84.1, desde: "15/04/2026", detalle: "", evaluacion: null },
  { id: "maiz-24", especie: "Maíz", version: "v2.4", ambito: AMBITO, estado: "Habilitada", precision: 81.7, desde: "15/04/2026", detalle: "", evaluacion: null },
  { id: "trigo-18", especie: "Trigo", version: "v1.8", ambito: AMBITO, estado: "Habilitada", precision: 81.2, desde: "20/05/2026", detalle: "", evaluacion: null },
  { id: "soja-33", especie: "Soja", version: "v3.3", ambito: "", estado: "Candidata", precision: null, desde: "", detalle: "Entrenada con las campañas 2015/16 a 2023/24.", evaluacion: null },
  { id: "trigo-19", especie: "Trigo", version: "v1.9", ambito: "", estado: "Candidata", precision: null, desde: "", detalle: "Agrega la fecha de siembra como variable.", evaluacion: null },
  { id: "girasol-11", especie: "Girasol", version: "v1.1", ambito: "", estado: "Candidata", precision: null, desde: "", detalle: "Primera versión para girasol.", evaluacion: null },
];

export const AMBITOS_HABILITABLES = ["Región pampeana núcleo", "Sur de Santa Fe"];

export const CONJUNTOS_EVALUACION = [
  { id: "independiente", texto: "Independiente · campañas 2024/25 y 2025/26 · 412 lotes" },
  { id: "entrenamiento", texto: "Muestra de entrenamiento 2023/24 · 380 lotes" },
];

export const EJECUCIONES_DEMO: EjecucionSeguimiento[] = [
  { fecha: "22/10/2026 05:00", planificaciones: 1284, alertas: "37 enviadas", pendientes: "A3 Mercados", resultado: "Completa con pendientes", completa: false },
  { fecha: "21/10/2026 05:00", planificaciones: 1279, alertas: "29 enviadas, 2 reintentadas", pendientes: "A3 Mercados", resultado: "Completa con pendientes", completa: false },
  { fecha: "20/10/2026 05:00", planificaciones: 1276, alertas: "18 enviadas", pendientes: "A3 Mercados", resultado: "Completa con pendientes", completa: false },
  { fecha: "19/10/2026 05:00", planificaciones: 1270, alertas: "44 enviadas, 2 sin confirmar", pendientes: "A3 Mercados", resultado: "Correos pendientes", completa: false },
  { fecha: "18/10/2026 05:00", planificaciones: 1265, alertas: "21 enviadas", pendientes: "Ninguna", resultado: "Completa", completa: true },
];
