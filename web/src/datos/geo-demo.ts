/**
 * Ubicaciones y límites FICTICIOS cerca de Casilda, Firmat y Arequito. No siguen parcelas reales.
 * Con la API, los polígonos salen de PostGIS (CUU38).
 */
export type LngLat = [number, number];

const METROS_POR_GRADO_LAT = 110_900;
const METROS_POR_GRADO_LNG = 93_300; // a 33° de latitud sur

/** Convierte vértices en metros (x al este, y al sur) desde un origen. */
function poligono(origen: LngLat, metrosPorUnidad: number, vertices: [number, number][]): LngLat[] {
  const anillo = vertices.map(([x, y]): LngLat => [
    origen[0] + (x * metrosPorUnidad) / METROS_POR_GRADO_LNG,
    origen[1] - (y * metrosPorUnidad) / METROS_POR_GRADO_LAT,
  ]);
  return [...anillo, anillo[0]];
}

const E1 = (v: [number, number][]) => poligono([-61.2345, -33.0905], 30, v);
const E2 = (v: [number, number][]) => poligono([-61.534, -33.4215], 24, v);
const E3 = (v: [number, number][]) => poligono([-61.4285, -33.1085], 20, v);

export const POLIGONOS_LOTES: Record<string, LngLat[]> = {
  l1: E1([[6, 6], [40, 5], [41, 34], [7, 35]]),
  l2: E1([[40, 5], [92, 4], [93, 33], [41, 34]]),
  l3: E1([[7, 35], [41, 34], [42, 65], [8, 66]]),
  l4: E1([[41, 34], [60, 34], [61, 64], [42, 65]]),
  l5: E2([[10, 8], [90, 10], [89, 36], [11, 34]]),
  l6: E2([[11, 34], [89, 36], [88, 62], [12, 60]]),
  l7: E3([[8, 10], [50, 8], [52, 62], [14, 64]]),
  l8: E3([[50, 8], [85, 6], [92, 60], [52, 62]]),
};

/** Anillos sin repetir el primer vértice. */
export const CONTORNOS_ESTABLECIMIENTOS: Record<string, LngLat[]> = {
  e1: E1([[6, 6], [92, 4], [95, 62], [8, 66]]).slice(0, -1),
  e2: E2([[10, 8], [90, 10], [88, 62], [12, 60]]).slice(0, -1),
  e3: E3([[8, 10], [85, 6], [92, 60], [14, 64]]).slice(0, -1),
};

export const CONTORNOS_AMBIENTES: Record<string, LngLat[]> = {
  loma: E1([[6, 6], [23, 5.5], [23.5, 20], [6.5, 20]]).slice(0, -1),
  bajo: E1([[23, 5.5], [40, 5], [40.5, 20], [23.5, 20]]).slice(0, -1),
};

/** Dibujos de ejemplo del editor, solo para la demostración (en las unidades de cada establecimiento). */
export const DIBUJOS_DEMO: Record<string, { valido: LngLat[]; invalido: LngLat[] }> = {
  "lote:e1": { valido: E1([[62, 36], [91, 35], [93, 60], [63, 62]]).slice(0, -1), invalido: E1([[55, 38], [90, 36], [70, 66], [99, 60]]).slice(0, -1) },
  "ambiente:l1": { valido: E1([[8, 22], [38, 22], [39, 33], [9, 33]]).slice(0, -1), invalido: E1([[10, 10], [35, 25], [12, 32], [38, 12]]).slice(0, -1) },
  establecimiento: {
    valido: ([[-61.255, -33.12], [-61.238, -33.12], [-61.238, -33.134], [-61.255, -33.134]] as LngLat[]),
    invalido: E1([[30, 10], [110, 8], [112, 60], [35, 62]]).slice(0, -1),
  },
};

export const UBICACION_AVISOS: Record<string, { punto: LngLat; rotulo: string }> = {
  a1: { punto: [-62.038, -33.325], rotulo: "Chañar Ladeado" },
  a2: { punto: [-61.79, -33.092], rotulo: "Arteaga" },
  a3: { punto: [-61.185, -33.377], rotulo: "Bigand" },
  a4: { punto: [-61.28, -33.235], rotulo: "Los Molinos" },
};

/**
 * Contorno ficticio de cada aviso: un rectángulo de la superficie publicada alrededor de su punto.
 * Solo lo usa el sistema para estimar lotes; al interesado no se le muestra antes de aceptar la consulta (RN18).
 */
export function contornoAviso(id: string, superficieHa: number): LngLat[] {
  const [lng, lat] = UBICACION_AVISOS[id].punto;
  const alto = Math.sqrt((superficieHa * 10_000) / 1.6);
  const ancho = alto * 1.6;
  const dx = ancho / 2 / METROS_POR_GRADO_LNG;
  const dy = alto / 2 / METROS_POR_GRADO_LAT;
  return [[lng - dx, lat + dy], [lng + dx, lat + dy], [lng + dx, lat - dy], [lng - dx, lat - dy]];
}

export function limites(puntos: LngLat[]): [LngLat, LngLat] {
  const x = puntos.map((p) => p[0]);
  const y = puntos.map((p) => p[1]);
  return [[Math.min(...x), Math.min(...y)], [Math.max(...x), Math.max(...y)]];
}

export const centroide = (anillo: LngLat[]): LngLat => {
  const v = anillo.slice(0, -1);
  return [v.reduce((a, p) => a + p[0], 0) / v.length, v.reduce((a, p) => a + p[1], 0) / v.length];
};
