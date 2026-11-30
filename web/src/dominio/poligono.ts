/**
 * RN21: un contorno es un polígono cerrado, sin autointersecciones, contenido en su contenedor
 * y sin superposición con los vecinos del mismo nivel. Los anillos van sin repetir el primer vértice.
 * Con la API, la validación definitiva la hace PostGIS.
 */
export type LngLat = [number, number];
type Punto = [number, number];

/** Margen en metros para considerar que dos límites se tocan sin superponerse. */
const TOLERANCIA_M = 3;

/** Proyección local a metros, suficiente para polígonos de pocos kilómetros. */
function aMetros(anillo: LngLat[], origen: LngLat): Punto[] {
  const kx = 111_320 * Math.cos((origen[1] * Math.PI) / 180);
  return anillo.map(([lng, lat]) => [(lng - origen[0]) * kx, (lat - origen[1]) * 110_900]);
}

const lados = (p: Punto[]) => p.map((a, i): [Punto, Punto] => [a, p[(i + 1) % p.length]]);
const orientacion = (a: Punto, b: Punto, c: Punto) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

function distanciaASegmento(p: Punto, [a, b]: [Punto, Punto]) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

const enElBorde = (p: Punto, poligono: Punto[]) => lados(poligono).some((l) => distanciaASegmento(p, l) <= TOLERANCIA_M);

function dentro(p: Punto, poligono: Punto[]) {
  let adentro = false;
  for (const [a, b] of lados(poligono)) {
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) adentro = !adentro;
  }
  return adentro;
}

/** Cruce franco: cada segmento atraviesa al otro y ningún extremo queda apoyado en él. */
function cruzan(s: [Punto, Punto], t: [Punto, Punto]) {
  if ([distanciaASegmento(s[0], t), distanciaASegmento(s[1], t), distanciaASegmento(t[0], s), distanciaASegmento(t[1], s)].some((d) => d <= TOLERANCIA_M)) return false;
  return orientacion(t[0], t[1], s[0]) * orientacion(t[0], t[1], s[1]) < 0 && orientacion(s[0], s[1], t[0]) * orientacion(s[0], s[1], t[1]) < 0;
}

const centro = (p: Punto[]): Punto => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length];
const estrictamenteDentro = (p: Punto, poligono: Punto[]) => dentro(p, poligono) && !enElBorde(p, poligono);
/** Vértices, puntos medios y centro: detecta también solapamientos con vértices apoyados en el borde. */
const muestras = (p: Punto[]) => [...p, ...lados(p).map(([a, b]): Punto => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), centro(p)];

export function areaHa(anillo: LngLat[]) {
  if (anillo.length < 3) return 0;
  const m = aMetros(anillo, anillo[0]);
  return Math.abs(lados(m).reduce((s, [a, b]) => s + a[0] * b[1] - b[0] * a[1], 0)) / 2 / 10_000;
}

export interface ValidacionPoligono {
  cerrado: boolean;
  sinAutointersecciones: boolean;
  contenido: boolean;
  sinSuperposicion: boolean;
  /** Índices de los vértices fuera del contenedor o dentro de un vecino. */
  verticesConError: number[];
  valido: boolean;
}

export function validarPoligono(anillo: LngLat[], contenedor: LngLat[] | null, vecinos: LngLat[][]): ValidacionPoligono {
  const origen = anillo[0] ?? contenedor?.[0] ?? [0, 0];
  const p = aMetros(anillo, origen);
  const c = contenedor && aMetros(contenedor, origen);
  const v = vecinos.map((x) => aMetros(x, origen));
  const cerrado = p.length >= 3 && areaHa(anillo) > 0;

  let sinAutointersecciones = true;
  const propios = lados(p);
  for (let i = 0; i < propios.length; i++) {
    for (let j = i + 2; j < propios.length; j++) {
      if (i === 0 && j === propios.length - 1) continue;
      if (cruzan(propios[i], propios[j])) sinAutointersecciones = false;
    }
  }

  const malos = new Set<number>();
  let contenido = true;
  let sinSuperposicion = true;
  if (c) {
    p.forEach((x, i) => {
      if (!dentro(x, c) && !enElBorde(x, c)) { contenido = false; malos.add(i); }
    });
    if (cerrado && propios.some((a) => lados(c).some((b) => cruzan(a, b)))) contenido = false;
  }
  for (const vecino of v) {
    p.forEach((x, i) => {
      if (estrictamenteDentro(x, vecino)) { sinSuperposicion = false; malos.add(i); }
    });
    if (!cerrado) continue;
    if (propios.some((a) => lados(vecino).some((b) => cruzan(a, b)))) sinSuperposicion = false;
    if (muestras(p).some((x) => estrictamenteDentro(x, vecino)) || muestras(vecino).some((x) => estrictamenteDentro(x, p))) sinSuperposicion = false;
  }

  return { cerrado, sinAutointersecciones, contenido, sinSuperposicion, verticesConError: [...malos], valido: cerrado && sinAutointersecciones && contenido && sinSuperposicion };
}

/** Lee los contornos de un archivo KML. Cada anillo exterior es un polígono. */
export function poligonosDeKml(texto: string): { nombre: string; anillo: LngLat[] }[] {
  const doc = new DOMParser().parseFromString(texto, "application/xml");
  return [...doc.getElementsByTagName("Polygon")].flatMap((poligono, i) => {
    const exterior = poligono.getElementsByTagName("outerBoundaryIs")[0] ?? poligono;
    const coordenadas = exterior.getElementsByTagName("coordinates")[0]?.textContent?.trim().split(/\s+/) ?? [];
    const anillo = coordenadas.map((c) => c.split(",").slice(0, 2).map(Number) as LngLat).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) <= 180 && Math.abs(y) <= 90);
    // KML repite el primer vértice al final.
    if (anillo.length > 1 && anillo[0][0] === anillo.at(-1)![0] && anillo[0][1] === anillo.at(-1)![1]) anillo.pop();
    const nombre = poligono.parentElement?.closest("Placemark")?.getElementsByTagName("name")[0]?.textContent?.trim();
    return anillo.length >= 3 && anillo.length <= 2000 ? [{ nombre: nombre || `Polígono ${i + 1}`, anillo }] : [];
  });
}
