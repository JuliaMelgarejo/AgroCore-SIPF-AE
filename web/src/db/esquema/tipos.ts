// Tipo de columna para geometrías de PostGIS (polígonos, multipolígonos y puntos).
// Drizzle trae `geometry` solo para puntos; los contornos necesitan este tipo propio.
// En la base se guardan en EPSG:4326 (latitud y longitud WGS 84). Al leer, el driver
// devuelve la geometría en WKB hexadecimal; para trabajar con ella conviene pedirla
// en la consulta con ST_AsGeoJSON(columna).
import { customType } from "drizzle-orm/pg-core";

type TipoGeometria = "Point" | "Polygon" | "MultiPolygon";

export function geometria(tipo: TipoGeometria, srid = 4326) {
  return customType<{ data: string; driverData: string }>({
    dataType() {
      return `geometry(${tipo}, ${srid})`;
    },
  })();
}
