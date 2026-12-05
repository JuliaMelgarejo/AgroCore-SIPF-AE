/** CUU08 (establecimiento), CUU09 (lote), CUU10 (ambientes) y CUU11 (análisis de suelo). */
import { HOY_DEMO } from "@/datos/demo";
import { proveedorCartasSuelo } from "@/adaptadores/proveedor-cartas-suelo";
import type { DatosDemo } from "@/datos/estado";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import { areaHa, validarPoligono, type LngLat } from "@/dominio/poligono";
import type { AnalisisSuelo, Horizonte } from "@/dominio/tipos";
import type { Resultado } from "./resultado";

const error = (texto: string): Resultado => ({ ok: false, error: texto });
const hectareas = (anillo: LngLat[]) => Math.round(areaHa(anillo));
const INVALIDO = "El polígono no cumple la validación.";

export class ServicioRegistrarEstablecimiento {
  vecinos(datos: DatosDemo) {
    return datos.establecimientos.flatMap((e) => (e.contorno ? [e.contorno] : []));
  }

  registrar(datos: DatosDemo, nombre: string, localidad: string, contorno: LngLat[]): Resultado & { id?: string } {
    if (!nombre.trim() || !localidad.trim()) return error("Completá el nombre y la localidad.");
    if (!validarPoligono(contorno, null, this.vecinos(datos)).valido) return error(INVALIDO);
    const id = `e${datos.establecimientos.length + 1}`;
    return { ok: true, id, datos: { ...datos, establecimientos: [...datos.establecimientos, { id, nombre: nombre.trim(), localidad: localidad.trim(), superficieHa: hectareas(contorno), contorno }] } };
  }
}

export interface DatosLote { establecimientoId: string; nombre: string; aptitud: string; antecesor: string }

export class ServicioRegistrarLote {
  contexto(datos: DatosDemo, establecimientoId: string) {
    return {
      contenedor: datos.establecimientos.find((e) => e.id === establecimientoId)!.contorno,
      vecinos: datos.lotes.filter((l) => l.establecimientoId === establecimientoId && l.contorno).map((l) => l.contorno!),
    };
  }

  /** RN24: Índice de Productividad de las cartas del INTA; sin cobertura, declarado o sin informar. */
  registrar(datos: DatosDemo, d: DatosLote, contorno: LngLat[], indice: { conCobertura: boolean; declarado: string }): Resultado & { id?: string } {
    if (!d.nombre.trim()) return error("Indicá el nombre del lote.");
    const { contenedor, vecinos } = this.contexto(datos, d.establecimientoId);
    if (!validarPoligono(contorno, contenedor, vecinos).valido) return error(INVALIDO);
    // Los lotes sin contorno (por ejemplo, los de un aviso alquilado) no se validan por geometría: se controla la suma.
    const establecimiento = datos.establecimientos.find((e) => e.id === d.establecimientoId)!;
    const ocupada = datos.lotes.filter((l) => l.establecimientoId === d.establecimientoId).reduce((a, l) => a + l.superficieHa, 0);
    const suma = ocupada + hectareas(contorno);
    if (suma > establecimiento.superficieHa + 1) return error(`Con este lote, los lotes sumarían ${suma} ha y el establecimiento tiene ${establecimiento.superficieHa} ha. Revisá el contorno o los lotes cargados.`);
    const declarado = indice.declarado === "" ? null : Number(indice.declarado);
    if (!indice.conCobertura && declarado !== null && !(declarado >= 0 && declarado <= 100)) return error("El Índice de Productividad debe estar entre 0 y 100.");
    const id = `l${datos.lotes.length + 1}`;
    const ip = indice.conCobertura ? proveedorCartasSuelo.indiceDelPoligono(contorno) : declarado;
    return {
      ok: true, id,
      datos: {
        ...datos,
        lotes: [...datos.lotes, {
          id, establecimientoId: d.establecimientoId, nombre: d.nombre.trim(), superficieHa: hectareas(contorno), aptitud: d.aptitud, antecesor: d.antecesor.trim() || "Sin informar",
          indiceProductividad: ip, origenIndice: ip === null ? null : indice.conCobertura ? "INTA" : "Declarado", ambientes: 0, analisisSuelo: 0, contorno,
        }],
      },
    };
  }
}

export class ServicioDefinirAmbientes {
  contexto(datos: DatosDemo, loteId: string) {
    return {
      contenedor: datos.lotes.find((l) => l.id === loteId)!.contorno ?? null,
      vecinos: datos.ambientes.filter((a) => a.loteId === loteId).map((a) => a.contorno),
    };
  }

  registrar(datos: DatosDemo, loteId: string, nombre: string, contorno: LngLat[]): Resultado {
    const { contenedor, vecinos } = this.contexto(datos, loteId);
    if (!nombre.trim()) return error("Indicá el nombre del ambiente.");
    if (!validarPoligono(contorno, contenedor, vecinos).valido) return error(INVALIDO);
    return {
      ok: true,
      datos: {
        ...datos,
        ambientes: [...datos.ambientes, { id: `am${datos.ambientes.length + 1}`, loteId, nombre: nombre.trim(), superficieHa: hectareas(contorno), contorno }],
        lotes: datos.lotes.map((l) => (l.id === loteId ? { ...l, ambientes: l.ambientes + 1 } : l)),
      },
    };
  }
}

export interface FormularioHorizonte { profundidad: string; ph: string; materiaOrganica: string; fosforo: string }

const decimal = (texto: string) => (texto.trim() === "" ? null : Number(texto.replace(",", ".")));

export class ServicioRegistrarAnalisisSuelo {
  /** CUU11 2b, 4a y 4b: lo que queda vacío se registra como no informado, nunca como cero. */
  registrar(datos: DatosDemo, loteId: string, fecha: string, laboratorio: string, horizontes: FormularioHorizonte[]): Resultado {
    if (!fecha || fecha > aIso(HOY_DEMO)) return error("La fecha del análisis es obligatoria y no puede ser futura.");
    const interpretados: Horizonte[] = [];
    for (const [i, h] of horizontes.entries()) {
      const n = `Horizonte ${i + 1}`;
      const rango = /^(\d+)\s*-\s*(\d+)$/.exec(h.profundidad.trim());
      if (!rango || Number(rango[1]) >= Number(rango[2])) return error(`${n}: escribí la profundidad como «0-20».`);
      const [ph, mo, p] = [decimal(h.ph), decimal(h.materiaOrganica), decimal(h.fosforo)];
      if ([ph, mo, p].some((x) => x !== null && !Number.isFinite(x))) return error(`${n}: hay valores que no son números.`);
      if (ph !== null && (ph < 3 || ph > 10)) return error(`${n}: el pH debe estar entre 3 y 10.`);
      if ((mo !== null && (mo < 0 || mo > 100)) || (p !== null && p < 0)) return error(`${n}: hay valores fuera de rango.`);
      interpretados.push({ profundidad: h.profundidad.trim(), ph, materiaOrganica: mo, fosforo: p });
    }
    const analisis: AnalisisSuelo = { loteId, fecha: aTextoFecha(fecha), laboratorio: laboratorio.trim(), horizontes: interpretados };
    return { ok: true, datos: { ...datos, analisis: [...datos.analisis, analisis], lotes: datos.lotes.map((l) => (l.id === loteId ? { ...l, analisisSuelo: l.analisisSuelo + 1 } : l)) } };
  }
}

export const servicioRegistrarEstablecimiento = new ServicioRegistrarEstablecimiento();
export const servicioRegistrarLote = new ServicioRegistrarLote();
export const servicioDefinirAmbientes = new ServicioDefinirAmbientes();
export const servicioRegistrarAnalisisSuelo = new ServicioRegistrarAnalisisSuelo();
