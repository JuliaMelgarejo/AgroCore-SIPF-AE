/**
 * Lectura de establecimientos y lotes vigentes. En la demostración refleja el estado en memoria:
 * ProveedorDatos lo sincroniza al guardar. Con la API, estas consultas salen de la base de datos.
 */
import { ESTABLECIMIENTOS_DEMO, LOTES_DEMO } from "@/datos/demo";
import type { Establecimiento, Lote } from "@/dominio/tipos";

class RepositorioBaseProductiva {
  private datos: { establecimientos: Establecimiento[]; lotes: Lote[] } = { establecimientos: ESTABLECIMIENTOS_DEMO, lotes: LOTES_DEMO };

  sincronizar(datos: { establecimientos: Establecimiento[]; lotes: Lote[] }) {
    this.datos = datos;
  }
  establecimientos() {
    return this.datos.establecimientos;
  }
  lotes() {
    return this.datos.lotes;
  }
  lote(id: string) {
    return this.datos.lotes.find((l) => l.id === id)!;
  }
  establecimiento(id: string) {
    return this.datos.establecimientos.find((e) => e.id === id)!;
  }
}

export const repositorioBaseProductiva = new RepositorioBaseProductiva();
