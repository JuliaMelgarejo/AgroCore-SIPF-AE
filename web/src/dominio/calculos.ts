/** Fórmulas del catálogo de reglas de negocio. Rendimiento en kg/ha, precios en USD/t y montos en USD/ha. */
import type { SupuestoEconomico } from "./tipos";

/** RN14: margen bruto en USD/ha. */
export function margenBruto(rindeKgHa: number, s: SupuestoEconomico): number {
  const toneladas = rindeKgHa / 1000;
  const ingresoBruto = toneladas * s.precio;
  return ingresoBruto - (ingresoBruto * s.gastoProporcional + toneladas * s.gastoPorTonelada) - s.costosDirectos - s.costoAlquiler;
}

/** RN15: rendimiento (kg/ha) con el que el margen bruto es cero. */
export function rindeIndiferencia(s: SupuestoEconomico): number {
  return ((s.costosDirectos + s.costoAlquiler) / (s.precio * (1 - s.gastoProporcional) - s.gastoPorTonelada)) * 1000;
}

/** RN16: precio (USD/t) con el que el margen bruto es cero para ese rendimiento. */
export function precioIndiferencia(rindeKgHa: number, s: SupuestoEconomico): number {
  return ((s.costosDirectos + s.costoAlquiler) / (rindeKgHa / 1000) + s.gastoPorTonelada) / (1 - s.gastoProporcional);
}

/** RN13: quintales de soja por hectárea a USD/ha (1 qq = 100 kg). */
export function quintalesAUsd(quintales: number, precioSojaUsdT: number): number {
  return (quintales / 10) * precioSojaUsdT;
}

/** RN17: humedad base de comercialización de cada especie (%). */
export const HUMEDAD_BASE: Record<string, number> = { Soja: 13.5, "Maíz": 14.5, Trigo: 14, Girasol: 11 };

/** RN17: rendimiento expresado a la humedad base. */
export function rindeAHumedadBase(rindeKgHa: number, humedad: number, humedadBase: number): number {
  return (rindeKgHa * (100 - humedad)) / (100 - humedadBase);
}

export const numero = (n: number) => Math.round(n).toLocaleString("es-AR");
export const usd = (n: number) => `${n < 0 ? "−" : ""}USD ${numero(Math.abs(n))}`;
