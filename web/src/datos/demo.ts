/** Datos ficticios tomados de docs/prototipo/Main.dc.html. */
import type { Alerta, Campania } from "@/dominio/tipos";

export const HOY_DEMO = "22/10/2026";
export const CICLO_DEMO = "2026/27";

export const CUENTA_DEMO = { titular: "Martina Sosa", miembro: "Diego Ferreyra" };

export const CAMPANIAS_DEMO: Campania[] = [
  { id: "c1", nombre: "Soja de primera 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación" },
  { id: "c2", nombre: "Maíz temprano 2026/27", especie: "Maíz", cicloAgricola: "2026/27", estado: "En curso" },
  { id: "c3", nombre: "Trigo 2026/27", especie: "Trigo", cicloAgricola: "2026/27", estado: "En curso" },
  { id: "c4", nombre: "Soja de segunda 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación" },
  { id: "c5", nombre: "Soja de primera 2025/26", especie: "Soja", cicloAgricola: "2025/26", estado: "Finalizada" },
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
