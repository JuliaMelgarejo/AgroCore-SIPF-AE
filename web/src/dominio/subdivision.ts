/** Divide un contorno en franjas de superficie parecida, cortando a lo largo de su lado más largo. */
import { areaHa, type LngLat } from "./poligono";

type Punto = [number, number];

const KM_LAT = 110_900;
const kmLng = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

/** Recorta un polígono al semiplano donde `eje` es mayor (o menor) que `corte` (Sutherland-Hodgman). */
function recortar(p: Punto[], eje: 0 | 1, corte: number, mayor: boolean): Punto[] {
  const adentro = (q: Punto) => (mayor ? q[eje] >= corte : q[eje] <= corte);
  const salida: Punto[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    if (adentro(a)) salida.push(a);
    if (adentro(a) !== adentro(b)) {
      const t = (corte - a[eje]) / (b[eje] - a[eje]);
      salida.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  return salida;
}

/** Cantidad de franjas sugerida: una cada 60 ha aproximadamente, entre 1 y 4. */
export const partesSugeridas = (ha: number) => Math.max(1, Math.min(4, Math.round(ha / 60)));

export function subdividir(anillo: LngLat[], partes: number): LngLat[][] {
  if (partes <= 1 || anillo.length < 3) return [anillo];
  const [lng0, lat0] = anillo[0];
  const kx = kmLng(lat0);
  const m: Punto[] = anillo.map(([lng, lat]) => [(lng - lng0) * kx, (lat - lat0) * KM_LAT]);
  const xs = m.map((p) => p[0]);
  const ys = m.map((p) => p[1]);
  const eje: 0 | 1 = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys) ? 0 : 1;
  const valores = eje === 0 ? xs : ys;
  const total = areaHa(anillo);

  // Busca cada corte por bisección para que las franjas tengan superficies parecidas.
  const aLngLat = (q: Punto[]): LngLat[] => q.map(([x, y]) => [lng0 + x / kx, lat0 + y / KM_LAT]);
  const areaHasta = (c: number) => areaHa(aLngLat(recortar(m, eje, c, false)));
  const cortes: number[] = [];
  for (let k = 1; k < partes; k++) {
    let lo = Math.min(...valores);
    let hi = Math.max(...valores);
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (areaHasta(mid) < (total * k) / partes) lo = mid;
      else hi = mid;
    }
    cortes.push((lo + hi) / 2);
  }

  const limites = [-Infinity, ...cortes, Infinity];
  return limites.slice(0, -1).map((desde, i) => {
    let franja = m;
    if (Number.isFinite(desde)) franja = recortar(franja, eje, desde, true);
    if (Number.isFinite(limites[i + 1])) franja = recortar(franja, eje, limites[i + 1], false);
    return aLngLat(franja);
  }).filter((f) => f.length >= 3 && areaHa(f) > 0.5);
}

export function centroide(anillo: LngLat[]): LngLat {
  return [anillo.reduce((a, p) => a + p[0], 0) / anillo.length, anillo.reduce((a, p) => a + p[1], 0) / anillo.length];
}
