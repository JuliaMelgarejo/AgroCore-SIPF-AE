/** CUU20: lotes para evaluar un establecimiento candidato. */
import { proveedorCartasSuelo } from "@/adaptadores/proveedor-cartas-suelo";
import { areaHa, type LngLat } from "@/dominio/poligono";
import { partesSugeridas, subdividir } from "@/dominio/subdivision";
import type { AvisoAlquiler, LoteAviso } from "@/dominio/tipos";

export { servicioEvaluarAlquiler } from "./alquileres";

/** Un lote con su polígono, mientras se arma el candidato. */
export interface LoteConContorno extends LoteAviso {
  anillo: LngLat[];
}

const LETRAS = "ABCDEFGH";
const sinContorno = (l: LoteAviso): LoteAviso => ({ nombre: l.nombre, superficieHa: l.superficieHa, aptitud: l.aptitud, antecesor: l.antecesor, indiceProductividad: l.indiceProductividad });

export class ServicioEstimarLotes {
  /** Un aviso cumple CUU29 con un solo lote agrícola: el establecimiento se publicó sin lotear. */
  sinLotear(aviso: AvisoAlquiler) {
    return aviso.lotes.length === 1;
  }

  /**
   * Lotes estimados para evaluar un aviso publicado sin lotear: partes de superficie pareja con el
   * Índice de Productividad de cada una. Solo sirven para la evaluación del interesado: el loteo del
   * aviso sigue siendo el que cargó el publicante, porque el loteo es manual (glosario, CUU09).
   * TODO(CUU20): los casos no definen esta estimación. Con datos reales debería seguir los límites
   * visibles en la imagen satelital y las unidades de las cartas de suelo.
   */
  estimar(contorno: LngLat[], base: LoteAviso, partes = partesSugeridas(base.superficieHa)): LoteAviso[] {
    if (partes <= 1) return [base];
    const piezas = subdividir(contorno, partes);
    // Se reparte la superficie publicada, que es la que vale para el margen por hectárea útil.
    const total = piezas.reduce((a, p) => a + areaHa(p), 0);
    const indices = piezas.map((p) => proveedorCartasSuelo.indiceDelPoligono(p) ?? base.indiceProductividad);
    // RN24: el índice publicado es el promedio ponderado del campo. Las partes conservan sus diferencias
    // relativas, pero se ajustan para que su promedio coincida con el publicado.
    const promedio = piezas.reduce((a, p, i) => a + indices[i] * areaHa(p), 0) / total;
    return piezas.map((anillo, i) => ({
      nombre: `${LETRAS[i]} (estimado)`,
      superficieHa: Math.round((areaHa(anillo) / total) * base.superficieHa),
      aptitud: base.aptitud,
      antecesor: base.antecesor,
      indiceProductividad: Math.round(Math.min(100, Math.max(0, indices[i] - promedio + base.indiceProductividad))),
    }));
  }
}

export class ServicioRegistrarCampoExterno {
  /** CUU20 1a.1: lote delimitado a mano dentro del contorno, con su índice de las cartas del INTA. */
  lote(anillo: LngLat[], nombre: string): LoteConContorno {
    return { nombre, superficieHa: Math.round(areaHa(anillo)), aptitud: "Agrícola", antecesor: "Sin dato", indiceProductividad: proveedorCartasSuelo.indiceDelPoligono(anillo) ?? 0, anillo };
  }

  /** CUU20 1a.2: el establecimiento candidato con el contorno y los lotes que delimitó el usuario. */
  registrar(contorno: LngLat[], lotes: LoteAviso[]) {
    return {
      id: "externo",
      titulo: "Campo ofrecido por fuera del sistema",
      zona: "Contorno delimitado por vos",
      superficieHa: Math.round(areaHa(contorno)),
      precio: 0,
      unidad: "USD/ha" as const,
      lotes: lotes.map(sinContorno),
      contorno,
      contornosLotes: lotes.map((l) => ("anillo" in l ? (l as LoteConContorno).anillo : null)),
      externo: true,
    };
  }
}

export const servicioEstimarLotes = new ServicioEstimarLotes();
export const servicioRegistrarCampoExterno = new ServicioRegistrarCampoExterno();
