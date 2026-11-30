/** Adaptador de obtención de datos de las fuentes externas (CUU24). */
export type RespuestaProveedor = "novedades" | "sin-respuesta" | "ya-incorporados";

/** Resumen de la validación de estructura, fechas, unidades, rangos y duplicados. */
export interface LoteCarga {
  validos: number;
  observados: number;
  rechazados: number;
  yaIncorporados: number;
  detalle: string[];
}

export interface ProveedorExterno {
  /** `null`: el proveedor no respondió o negó el acceso (CUU24 2a). */
  obtener(idFuente: string, desde: string, hasta: string, respuestaSimulada: RespuestaProveedor): Promise<LoteCarga | null>;
}

class ProveedorExternoSimulado implements ProveedorExterno {
  obtener(_idFuente: string, _desde: string, _hasta: string, respuestaSimulada: RespuestaProveedor) {
    const lote: LoteCarga | null =
      respuestaSimulada === "sin-respuesta" ? null
      : respuestaSimulada === "ya-incorporados" ? { validos: 0, observados: 0, rechazados: 0, yaIncorporados: 1188, detalle: [] }
      : {
          validos: 1176, observados: 7, rechazados: 12, yaIncorporados: 0,
          detalle: [
            "7 observados: valores poco habituales pero dentro del rango físico; se incorporan marcados.",
            "9 rechazados por tener fecha fuera del período pedido.",
            "3 rechazados por venir en una unidad distinta de la esperada, sin conversión.",
          ],
        };
    return new Promise<LoteCarga | null>((resolver) => setTimeout(() => resolver(lote), 1200));
  }
}

export const proveedorExterno: ProveedorExterno = new ProveedorExternoSimulado();
