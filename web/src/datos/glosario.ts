/** Definiciones breves para la ayuda en pantalla, tomadas de docs/sipf-ae-v2/anexos/glosario.tex. */
export const GLOSARIO = {
  percentiles: {
    titulo: "P10, P50 y P90",
    texto: "Percentiles del rendimiento estimado. P50 es el valor central: la mitad de los años queda por encima. P10 y P90 delimitan el rango probable bajo y alto: 9 de cada 10 años se supera el P10 y 1 de cada 10, el P90.",
  },
  margen: {
    titulo: "Margen bruto",
    texto: "Ingreso bruto menos gastos de comercialización, costos directos y, en un campo alquilado, el costo del alquiler. Se expresa en USD/ha.",
  },
  rindeIndiferencia: {
    titulo: "Rinde de indiferencia",
    texto: "Rendimiento con el que el margen bruto es cero: por debajo, la campaña no cubre sus costos.",
  },
  precioIndiferencia: {
    titulo: "Precio de indiferencia",
    texto: "Precio de venta con el que el margen bruto es cero para el rendimiento reestimado. Si el mercado paga menos, el lote pierde plata.",
  },
  indiceProductividad: {
    titulo: "Índice de Productividad",
    texto: "Valor de 0 a 100 que estima el rendimiento potencial de un suelo en secano; es la referencia habitual en tasaciones y alquileres. AgroCore lo calcula con las cartas de suelo del INTA y, si no hay cobertura, podés declararlo.",
  },
  incertidumbre: {
    titulo: "Incertidumbre",
    texto: "Amplitud del rango entre P10 y P90: cuanto más angosto, más confiable es la estimación.",
  },
} as const;

export type Termino = keyof typeof GLOSARIO;

/** Rótulos de la interfaz que llevan ayuda, para las listas que se arman con texto. */
const POR_ROTULO: [RegExp, Termino][] = [
  [/^(Rinde|Rendimiento) de indiferencia/i, "rindeIndiferencia"],
  [/^Precio de indiferencia/i, "precioIndiferencia"],
  [/^Índice de Productividad/i, "indiceProductividad"],
  [/^Margen bruto/i, "margen"],
  [/^Rinde P(10|50|90)/i, "percentiles"],
];

export const terminoDe = (rotulo: string): Termino | null => POR_ROTULO.find(([r]) => r.test(rotulo))?.[1] ?? null;
