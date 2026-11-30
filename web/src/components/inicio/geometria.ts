/**
 * Mapa ilustrativo en un plano de 1000 × 620. No son coordenadas reales.
 * TODO(CUU06): reemplazar por MapTiler (ProveedorMapas) con los polígonos de cada lote.
 */
export type Punto = [number, number];
export interface Caja { x: number; y: number; ancho: number; alto: number }

const ubicar = (dx: number, dy: number, escala: number, puntos: Punto[]): Punto[] =>
  puntos.map(([x, y]) => [dx + x * escala, dy + y * escala]);

const E1 = (p: Punto[]) => ubicar(400, 230, 3.2, p);
const E2 = (p: Punto[]) => ubicar(90, 380, 2.6, p);
const E3 = (p: Punto[]) => ubicar(640, 40, 2.6, p);

export const LOTES_GEO: Record<string, Punto[]> = {
  l1: E1([[6, 6], [40, 5], [41, 34], [7, 35]]),
  l2: E1([[40, 5], [92, 4], [93, 33], [41, 34]]),
  l3: E1([[7, 35], [41, 34], [42, 65], [8, 66]]),
  l4: E1([[41, 34], [60, 34], [61, 64], [42, 65]]),
  l5: E2([[10, 8], [90, 10], [89, 36], [11, 34]]),
  l6: E2([[11, 34], [89, 36], [88, 62], [12, 60]]),
  l7: E3([[8, 10], [50, 8], [52, 62], [14, 64]]),
  l8: E3([[50, 8], [85, 6], [92, 60], [52, 62]]),
};

export const ESTABLECIMIENTOS_GEO: Record<string, { contorno: Punto[]; caja: Caja }> = {
  e1: { contorno: E1([[6, 6], [92, 4], [95, 62], [8, 66]]), caja: { x: 419, y: 243, ancho: 285, alto: 198 } },
  e2: { contorno: E2([[10, 8], [90, 10], [88, 62], [12, 60]]), caja: { x: 116, y: 401, ancho: 208, alto: 140 } },
  e3: { contorno: E3([[8, 10], [85, 6], [92, 60], [14, 64]]), caja: { x: 661, y: 56, ancho: 218, alto: 150 } },
};

export const AVISOS_GEO: Record<string, { punto: Punto; rotulo: string }> = {
  a1: { punto: [250, 150], rotulo: "Chañar Ladeado" },
  a2: { punto: [850, 330], rotulo: "Arteaga" },
  a3: { punto: [880, 500], rotulo: "Bigand" },
  a4: { punto: [560, 545], rotulo: "Los Molinos" },
};

export const aTexto = (puntos: Punto[]) => puntos.map((p) => p.join(",")).join(" ");

export const centro = (puntos: Punto[]): Punto => [
  puntos.reduce((a, p) => a + p[0], 0) / puntos.length,
  puntos.reduce((a, p) => a + p[1], 0) / puntos.length,
];

/** Parcelas de fondo, generadas siempre igual (sin azar, para que servidor y cliente coincidan). */
export const PARCELAS = (() => {
  const lista: { x: number; y: number; ancho: number; alto: number; tono: number }[] = [];
  const paso = 86;
  for (let fila = -8; fila < 16; fila++) {
    for (let col = -8; col < 20; col++) {
      const n = Math.abs((fila * 31 + col * 17 + fila * col * 7) % 11);
      lista.push({ x: col * paso + (fila % 2) * 24, y: fila * paso, ancho: paso - 5 - (n % 3) * 6, alto: paso - 5, tono: n % 4 });
    }
  }
  return lista;
})();
