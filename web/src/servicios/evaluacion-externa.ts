/** CUU20 1a: campo ofrecido por fuera del sistema, delimitado por el usuario. */
export { servicioEvaluarAlquiler } from "./alquileres";

export function servicioRegistrarCampoExterno(superficieHa: number) {
  return {
    id: "externo",
    titulo: "Campo ofrecido por fuera del sistema",
    zona: "Contorno delimitado por vos",
    superficieHa,
    precio: 0,
    unidad: "USD/ha" as const,
    // TODO(CUU20): el Índice de Productividad sale de las cartas del INTA sobre el contorno; la demostración usa 70.
    lotes: [{ nombre: "único", superficieHa, aptitud: "Agrícola", antecesor: "sin dato", indiceProductividad: 70 }],
    externo: true,
  };
}
