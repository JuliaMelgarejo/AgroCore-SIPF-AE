/** CUU24 (actualizar una fuente externa) y CUU25 (evaluar y habilitar un modelo). Uso interno de AgroCore. */
import type { LoteCarga } from "@/adaptadores/proveedor-externo";
import { HOY_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { aIso } from "@/dominio/fechas";
import { PRECISION_MINIMA, porcentaje } from "@/dominio/modelos";
import type { EvaluacionModelo, Rol } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

const esFecha = (t: string) => /^\d{2}\/\d{2}\/\d{4}$/.test(t);

export class ServicioActualizarFuente {
  validarPeriodo(desde: string, hasta: string): string | null {
    if (!desde || !hasta) return "Elegí el período completo.";
    if (aIso(desde) > aIso(hasta)) return "La fecha inicial no puede ser posterior a la final.";
    return null;
  }

  /** CUU24 paso 4: solo lo confirmado cambia el último dato y la fecha real de actualización. No toca predicciones anteriores. */
  confirmarIncorporacion(datos: DatosDemo, rol: Rol, idFuente: string, hasta: string, lote: LoteCarga, hora: string): Resultado {
    if (rol !== "datos") return { ok: false, error: "Solo el administrador de datos puede incorporar registros." };
    if (lote.validos + lote.observados === 0) return { ok: false, error: "No hay registros nuevos para incorporar." };
    return {
      ok: true,
      datos: {
        ...datos,
        fuentes: datos.fuentes.map((f) => {
          if (f.id !== idFuente) return f;
          // Las fuentes versionadas conservan su versión; en las fechadas, el último dato nunca retrocede.
          const ultimoDato = esFecha(f.ultimoDato) && aIso(hasta) > aIso(f.ultimoDato) ? hasta : f.ultimoDato;
          return { ...f, ultimoDato, actualizado: `${HOY_DEMO} ${hora}`, pendiente: false, nota: "" };
        }),
      },
    };
  }

  /** CUU24 2a: se conservan los últimos datos válidos y su fecha. */
  registrarSinRespuesta(datos: DatosDemo, idFuente: string): DatosDemo {
    return { ...datos, fuentes: datos.fuentes.map((f) => (f.id === idFuente ? { ...f, pendiente: true, nota: `Sin respuesta el ${HOY_DEMO}. Se siguen usando los datos anteriores.` } : f)) };
  }
}

/** Resultados fijos de la demostración. */
const EVALUACIONES: Record<string, { precision: number; errorMedio: string; cobertura: string } | null> = {
  "soja-33": { precision: 85.2, errorMedio: "312 kg/ha", cobertura: "81 %" },
  "trigo-19": { precision: 78.3, errorMedio: "405 kg/ha", cobertura: "74 %" },
  "girasol-11": null,
};

export class ServicioHabilitarModelo {
  /** CUU25 pasos 1 y 2. La evaluación queda registrada aunque después no se habilite. */
  evaluar(datos: DatosDemo, rol: Rol, idModelo: string, conjunto: string): { ok: true; datos: DatosDemo; evaluacion: EvaluacionModelo } | { ok: false; datos: DatosDemo; error: string } {
    if (rol !== "modelos") return { ok: false, datos, error: "Solo el responsable de modelos puede evaluar versiones." };
    if (conjunto !== "independiente") return { ok: false, datos, error: "El conjunto comparte lotes con el de entrenamiento: la evaluación no es independiente. No se habilitó la versión." };
    const medicion = EVALUACIONES[idModelo];
    if (!medicion) {
      return {
        ok: false,
        error: "Los datos del conjunto no son compatibles con la versión: faltan las variables de fenología. No se habilitó.",
        datos: { ...datos, modelos: datos.modelos.map((m) => (m.id === idModelo ? { ...m, estado: "Datos incompatibles" } : m)) },
      };
    }
    const evaluacion: EvaluacionModelo = { ...medicion, fecha: HOY_DEMO, poblacion: "412 lotes de Santa Fe, Córdoba y Buenos Aires", periodo: "campañas 2024/25 y 2025/26" };
    return { ok: true, evaluacion, datos: { ...datos, modelos: datos.modelos.map((m) => (m.id === idModelo ? { ...m, estado: "Evaluada sin habilitar", precision: evaluacion.precision, evaluacion } : m)) } };
  }

  /** CUU25 4a: motivo por el que no se puede habilitar, o `null`. */
  criterioIncumplido(e: EvaluacionModelo): string | null {
    return e.precision >= PRECISION_MINIMA ? null : `La precisión es ${porcentaje(e.precision)}, menor al ${PRECISION_MINIMA} % requerido para habilitar. La evaluación queda registrada.`;
  }

  /** CUU25 paso 4: la versión anterior y sus predicciones se conservan. */
  habilitar(datos: DatosDemo, rol: Rol, idModelo: string, ambito: string): Resultado {
    if (rol !== "modelos") return { ok: false, error: "Solo el responsable de modelos puede habilitar versiones." };
    const candidata = datos.modelos.find((m) => m.id === idModelo);
    if (!candidata?.evaluacion) return { ok: false, error: "Primero hay que evaluar la versión." };
    const motivo = this.criterioIncumplido(candidata.evaluacion);
    if (motivo) return { ok: false, error: motivo };
    if (!ambito) return { ok: false, error: "Elegí el ámbito." };
    return {
      ok: true,
      datos: {
        ...datos,
        modelos: datos.modelos.map((m) => {
          if (m.id === idModelo) return { ...m, estado: "Habilitada", ambito, desde: HOY_DEMO };
          return m.especie === candidata.especie && m.estado === "Habilitada" ? { ...m, estado: "Anterior" } : m;
        }),
      },
    };
  }
}

export const servicioActualizarFuente = new ServicioActualizarFuente();
export const servicioHabilitarModelo = new ServicioHabilitarModelo();
