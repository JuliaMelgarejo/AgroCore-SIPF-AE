import type { VersionModelo } from "./tipos";

/** RN20: precisión mínima para habilitar una versión. */
export const PRECISION_MINIMA = 80;

/** TODO(CUU25): la demostración admite una sola versión habilitada por especie, sin distinguir ámbitos. */
export const modeloHabilitado = (modelos: VersionModelo[], especie: string) =>
  modelos.find((m) => m.especie === especie && m.estado === "Habilitada");

export const etiquetaModelo = (m: VersionModelo) => `${m.especie} · ${m.ambito} · ${m.version}`;

export const porcentaje = (n: number) => `${n.toLocaleString("es-AR", { maximumFractionDigits: 1 })} %`;
