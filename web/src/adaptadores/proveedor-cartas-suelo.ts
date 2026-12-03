/** Adaptador de las cartas de suelo del INTA (RN24: Índice de Productividad). */
import { areaHa, type LngLat } from "@/dominio/poligono";
import { centroide } from "@/dominio/subdivision";

export interface ProveedorCartasSuelo {
  /** Índice del punto; `null` si no hay cobertura. */
  indiceEnPunto(lng: number, lat: number): number | null;
  /** RN24: promedio de las unidades que intersecan el polígono, ponderado por superficie. */
  indiceDelPoligono(anillo: LngLat[]): number | null;
}

/**
 * TODO(CUU09): reemplazar por las cartas reales del INTA. La simulación deriva un índice estable
 * de la ubicación, para que el mismo lugar dé siempre el mismo valor.
 */
class ProveedorCartasSueloSimulado implements ProveedorCartasSuelo {
  indiceEnPunto(lng: number, lat: number) {
    const x = (lng + 61.26) / 0.2;
    const y = (-32.98 - lat) / 0.12;
    const local = 7 * Math.sin(lng * 620) * Math.cos(lat * 540);
    return Math.round(Math.min(95, Math.max(40, 62 + (1 - y) * 10 + x * 4 + local)));
  }

  indiceDelPoligono(anillo: LngLat[]) {
    if (anillo.length < 3 || areaHa(anillo) <= 0) return null;
    // El centro y puntos hacia cada vértice simulan las unidades cartográficas que cruzan el polígono.
    const [lng, lat] = centroide(anillo);
    const muestras = anillo.map(([x, y]) => this.indiceEnPunto((x + 2 * lng) / 3, (y + 2 * lat) / 3)!);
    return Math.round([this.indiceEnPunto(lng, lat)!, ...muestras].reduce((a, v) => a + v, 0) / (muestras.length + 1));
  }
}

export const proveedorCartasSuelo: ProveedorCartasSuelo = new ProveedorCartasSueloSimulado();
