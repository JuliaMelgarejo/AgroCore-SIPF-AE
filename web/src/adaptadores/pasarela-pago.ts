/** Adaptador de la pasarela de pagos (Mercado Pago). */
export type EstadoPago = "aprobado" | "rechazado" | "pendiente";

export interface ResultadoPago {
  estado: EstadoPago;
}

export interface PasarelaPago {
  /** Los datos del medio de pago se informan en la pasarela: SIPF-AE no los recibe ni los almacena. */
  solicitarPago(importeUsd: number, respuestaSimulada: EstadoPago): Promise<ResultadoPago>;
}

class PasarelaPagoSimulada implements PasarelaPago {
  solicitarPago(_importeUsd: number, respuestaSimulada: EstadoPago) {
    return new Promise<ResultadoPago>((resolver) => setTimeout(() => resolver({ estado: respuestaSimulada }), 1300));
  }
}

export const pasarelaPago: PasarelaPago = new PasarelaPagoSimulada();
