/** CUU14 (aplicaciones) y CUU35 (observaciones de campo). */
import { ESCALA_FENOLOGICA, type Especie } from "@/datos/catalogo-demo";
import { HOY_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import type { Resultado } from "./resultado";

const error = (texto: string): Resultado => ({ ok: false, error: texto });

function validarFecha(datos: DatosDemo, planificacionId: string, fecha: string, nombre: string): string | null {
  const siembra = datos.planificaciones.find((p) => p.id === planificacionId)!.fechaSiembra!;
  if (!fecha || fecha > aIso(HOY_DEMO)) return `La fecha de ${nombre} no puede estar vacía ni ser futura.`;
  if (fecha < aIso(siembra)) return `La fecha no puede ser anterior a la siembra (${siembra}).`;
  return null;
}

export interface FormularioObservacion { fecha: string; tipo: "Lluvia" | "Etapa"; milimetros: string; etapa: string }

export class ServicioRegistrarObservacion {
  registrar(datos: DatosDemo, planificacionId: string, especie: Especie, f: FormularioObservacion): Resultado {
    // TODO(CUU35): una observación de siembra anterior a la fecha actual no valida contra la cosecha.
    const falla = validarFecha(datos, planificacionId, f.fecha, "la observación");
    if (falla) return error(falla);
    const seguimiento = datos.seguimientos.find((s) => s.planificacionId === planificacionId);
    if (f.tipo === "Lluvia") {
      if (f.milimetros === "" || !(Number(f.milimetros) >= 0)) return error("Indicá los milímetros de lluvia.");
      // TODO(CUU35): el máximo diario viene del prototipo; las reglas no lo definen.
      if (Number(f.milimetros) > 300) return error("El valor supera el máximo admitido para un día (300 mm).");
    } else {
      const escala = ESCALA_FENOLOGICA[especie];
      if (!escala.includes(f.etapa)) return error("Elegí la etapa observada.");
      if (seguimiento && escala.indexOf(f.etapa) < escala.indexOf(seguimiento.etapa) - 1) return error("La etapa no es coherente: es anterior a la etapa ya alcanzada.");
    }
    const fecha = aTextoFecha(f.fecha);
    return {
      ok: true,
      datos: {
        ...datos,
        observaciones: [...datos.observaciones, { planificacionId, fecha, tipo: f.tipo, valor: f.tipo === "Lluvia" ? `${f.milimetros} mm` : f.etapa }],
        // El dato observado reemplaza al estimado. TODO(CUU33): la reestimación del rinde la hace el proceso diario.
        seguimientos: datos.seguimientos.map((s) => {
          if (s.planificacionId !== planificacionId) return s;
          return f.tipo === "Lluvia" ? { ...s, lluviaMm: s.lluviaMm + Number(f.milimetros) } : { ...s, etapa: f.etapa, etapaDesde: fecha };
        }),
      },
    };
  }
}

export interface FormularioAplicacion { insumo: string; fecha: string; dosis: string; unidad: "kg/ha" | "l/ha"; costo: string }

export class ServicioRegistrarAplicacion {
  registrar(datos: DatosDemo, planificacionId: string, f: FormularioAplicacion): Resultado {
    if (!f.insumo) return error("Elegí un insumo del catálogo.");
    const falla = validarFecha(datos, planificacionId, f.fecha, "la aplicación");
    if (falla) return error(falla);
    if (!(Number(f.dosis) > 0)) return error("La dosis debe ser positiva.");
    if (f.costo === "" || Number(f.costo) < 0) return error("Indicá el costo en USD/ha; no puede ser negativo.");
    return { ok: true, datos: { ...datos, aplicaciones: [...datos.aplicaciones, { planificacionId, insumo: f.insumo, fecha: aTextoFecha(f.fecha), dosis: `${f.dosis.replace(".", ",")} ${f.unidad}`, costoUsdHa: Number(f.costo) }] } };
  }
}

export const servicioRegistrarObservacion = new ServicioRegistrarObservacion();
export const servicioRegistrarAplicacion = new ServicioRegistrarAplicacion();
