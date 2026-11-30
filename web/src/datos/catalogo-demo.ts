/** Catálogo y referencias ficticias tomadas del prototipo. */
export type Especie = "Soja" | "Maíz" | "Trigo" | "Girasol";

export const ESPECIES: Especie[] = ["Soja", "Maíz", "Trigo", "Girasol"];

export const CULTIVARES: Record<Especie, string[]> = {
  Soja: ["Pampa 46 (GM IV corto)", "Pampa 52 (GM V)", "Pampa 62 STS (GM VI)"],
  "Maíz": ["Litoral 125", "Litoral 118"],
  Trigo: ["Austral 7", "Austral 9"],
  Girasol: ["Sol 220"],
};

export const DENSIDAD: Record<Especie, { unidad: "pl/ha" | "pl/m²"; sugerida: number }> = {
  Soja: { unidad: "pl/ha", sugerida: 320000 },
  "Maíz": { unidad: "pl/ha", sugerida: 75000 },
  Trigo: { unidad: "pl/m²", sugerida: 280 },
  Girasol: { unidad: "pl/ha", sugerida: 50000 },
};

export const CICLOS = [
  { valor: "2026/27", texto: "2026/27 (1/7/2026 al 30/6/2027)" },
  { valor: "2027/28", texto: "2027/28 (1/7/2027 al 30/6/2028)" },
];

export interface ReferenciaPrecio { texto: string; fuente: string; precio: number }

export const REFERENCIAS_PRECIO: Record<Especie, ReferenciaPrecio[]> = {
  Soja: [
    { texto: "Futuro soja mayo 2027", fuente: "A3 Mercados · 12/10/2026 (último dato válido)", precio: 300 },
    { texto: "Pizarra soja", fuente: "Bolsa de Comercio de Rosario · 19/10/2026", precio: 298 },
  ],
  "Maíz": [
    { texto: "Futuro maíz abril 2027", fuente: "A3 Mercados · 12/10/2026 (último dato válido)", precio: 175 },
    { texto: "Pizarra maíz", fuente: "Bolsa de Comercio de Rosario · 19/10/2026", precio: 157 },
  ],
  Trigo: [
    { texto: "Futuro trigo diciembre 2026", fuente: "A3 Mercados · 12/10/2026 (último dato válido)", precio: 210 },
    { texto: "Pizarra trigo", fuente: "Bolsa de Comercio de Rosario · 19/10/2026", precio: 205 },
  ],
  Girasol: [],
};

export const ADVERSIDADES = ["Sequía", "Golpe de calor", "Helada", "Granizo", "Plagas o enfermedades"];

export const CANDIDATOS_DEMO = [
  { campaniaId: "c1", avisoId: "a1", nombre: "Campo agrícola en Chañar Ladeado", margenTotal: 27698, margenHa: 161, lotesEnRiesgo: 2, lotes: 3, fecha: "21/10/2026" },
];

/** Versiones de modelo habilitadas (RN20). Ficticias; `null` si no hay una para el ámbito. */
export const MODELOS: Record<Especie, { version: string; precision: string } | null> = {
  Soja: { version: "Soja · núcleo sur de Santa Fe · v3.2", precision: "84,1 %" },
  "Maíz": { version: "Maíz · núcleo sur de Santa Fe · v2.4", precision: "81,7 %" },
  Trigo: { version: "Trigo · núcleo sur de Santa Fe · v1.8", precision: "81,2 %" },
  Girasol: null,
};

/** Valores P10, P50 y P90 de demostración cuando el lote no tiene una predicción previa. */
export const RINDE_DEMO: Record<Especie, [number, number, number]> = {
  Soja: [2900, 3550, 4150],
  "Maíz": [7300, 8600, 9800],
  Trigo: [2900, 3500, 4100],
  Girasol: [1900, 2400, 2900],
};

export const ESCALA_FENOLOGICA: Record<Especie, string[]> = {
  Soja: ["VE", "V3", "R1", "R3", "R5", "R7", "R8"],
  "Maíz": ["VE", "V4", "V8", "V9", "V12", "VT", "R1", "R3", "R6"],
  Trigo: ["Macollaje", "Encañazón", "Espigazón", "Antesis", "Llenado de grano", "Madurez", "Cosecha"],
  Girasol: ["VE", "V6", "R1", "R5", "R9"],
};

export const INSUMOS = ["Glifosato 62 %", "Atrazina 90 %", "Urea", "Fosfato monoamónico", "Fosfato diamónico", "Fungicida triazol + estrobilurina"];
