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

/** RN13: quintales de soja por hectárea a USD/ha (1 qq = 100 kg). */
export function quintalesAUsd(quintales: number, precioSojaUsdT: number): number {
  return (quintales / 10) * precioSojaUsdT;
}

export const numero = (n: number) => Math.round(n).toLocaleString("es-AR");
export const usd = (n: number) => `${n < 0 ? "−" : ""}USD ${numero(Math.abs(n))}`;
