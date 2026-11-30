/** Adaptador del servicio de mapas (MapTiler Cloud). */
export interface ProveedorMapas {
  /** URL del estilo satelital con nombres, o `null` si no hay clave configurada. */
  estiloSatelital(): string | null;
}

class ProveedorMapasMapTiler implements ProveedorMapas {
  estiloSatelital() {
    // La clave de un mapa viaja al navegador: se protege limitando los sitios permitidos en MapTiler.
    const clave = process.env.NEXT_PUBLIC_MAPTILER_KEY;
    return clave ? `https://api.maptiler.com/maps/hybrid/style.json?key=${encodeURIComponent(clave)}` : null;
  }
}

export const proveedorMapas: ProveedorMapas = new ProveedorMapasMapTiler();
