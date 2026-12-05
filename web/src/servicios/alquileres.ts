/** CUU19, CUU20, CUU29, CUU30, CUU39 y CUU40. */
import { HOY_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { margenBruto, quintalesAUsd, rindeIndiferencia } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import type { AvisoAlquiler, CondicionesAviso, Lote, LoteAviso, MiAviso, SupuestoEconomico } from "@/dominio/tipos";
import type { LngLat } from "@/dominio/poligono";
import type { Resultado } from "./resultado";

const error = (texto: string): Resultado => ({ ok: false, error: texto });

export interface Filtros { departamento: string; minimo: string; maximo: string; precio: string; contrato: string; desde: string }
export const SIN_FILTROS: Filtros = { departamento: "", minimo: "", maximo: "", precio: "", contrato: "", desde: "" };

export class ServicioConsultarAvisos {
  /** Precio en USD/ha; los quintales se convierten con RN13. */
  equivalenteUsd(a: { precio: number; unidad: string }, precioSoja: number) {
    return a.unidad === "USD/ha" ? a.precio : quintalesAUsd(a.precio, precioSoja);
  }

  buscar(avisos: AvisoAlquiler[], f: Filtros, precioSoja: number) {
    return avisos.filter((a) =>
      (!f.departamento || a.zona.startsWith(f.departamento)) &&
      (!f.minimo || a.superficieUtilHa >= Number(f.minimo)) &&
      (!f.maximo || a.superficieUtilHa <= Number(f.maximo)) &&
      (!f.precio || this.equivalenteUsd(a, precioSoja) <= Number(f.precio)) &&
      (!f.contrato || a.contrato === f.contrato) &&
      (!f.desde || aIso(a.disponible) >= f.desde));
  }
}

export class ServicioEnviarConsulta {
  /** CUU30 1a y 2b. */
  enviar(datos: DatosDemo, avisoId: string, mensaje: string, consiente: boolean): Resultado {
    const aviso = datos.avisos.find((a) => a.id === avisoId)!;
    if (aviso.consulta) return error("Ya enviaste una consulta por este aviso.");
    if (!mensaje.trim()) return error("Escribí un mensaje.");
    if (!consiente) return error("El consentimiento es necesario para enviar la consulta.");
    return { ok: true, datos: { ...datos, avisos: datos.avisos.map((a) => (a.id === avisoId ? { ...a, consulta: "pendiente", consultaEnviada: HOY_DEMO } : a)) } };
  }
}

/** TODO(CUU20): reemplazar por el servicio de predicción. Rinde de demostración según el Índice de Productividad. */
function rindeDemo(especie: string, ip: number): [number, number, number] {
  const redondear = (v: number) => Math.round(v / 50) * 50;
  const [base, pendiente, abajo, arriba] = especie === "Maíz" ? [4000, 60, 1300, 1200] : especie === "Trigo" ? [1200, 32, 600, 600] : [1550, 27.5, 700, 600];
  const p50 = redondear(base + pendiente * ip);
  return [p50 - abajo, p50, p50 + arriba];
}

export class ServicioEvaluarAlquiler {
  evaluar(lotes: LoteAviso[], especie: string, superficieUtilHa: number, supuestos: SupuestoEconomico) {
    const indiferencia = rindeIndiferencia(supuestos);
    const filas = lotes.filter((l) => l.aptitud === "Agrícola").map((l) => {
      const [p10, p50, p90] = rindeDemo(especie, l.indiceProductividad);
      const margen = margenBruto(p50, supuestos);
      return { lote: l, p10, p50, p90, margen, total: margen * l.superficieHa, enRiesgo: p10 < indiferencia };
    });
    const total = filas.reduce((a, f) => a + f.total, 0);
    const enRiesgo = filas.filter((f) => f.enRiesgo).length;
    return { filas, total, porHa: total / superficieUtilHa, indiferencia, enRiesgo };
  }

  /** CUU17 4a: el candidato queda en la campaña de destino. */
  guardarCandidato(datos: DatosDemo, campaniaId: string, avisoId: string, nombre: string, r: ReturnType<ServicioEvaluarAlquiler["evaluar"]>): DatosDemo {
    const otros = datos.candidatos.filter((c) => !(c.campaniaId === campaniaId && c.avisoId === avisoId));
    return { ...datos, candidatos: [...otros, { campaniaId, avisoId, nombre, margenTotal: Math.round(r.total), margenHa: Math.round(r.porHa), lotesEnRiesgo: r.enRiesgo, lotes: r.filas.length, fecha: HOY_DEMO }] };
  }

  /**
   * CUU20 6c: el establecimiento alquilado pasa a la cuenta con su contorno y su loteo.
   * Los lotes estimados para evaluar un aviso sin lotear no se copian: el loteo es manual.
   */
  incorporar(datos: DatosDemo, c: { nombre: string; localidad: string; superficieHa: number; contorno: LngLat[] | null; lotes: (LoteAviso & { contorno: LngLat[] | null })[] }): { datos: DatosDemo; id: string } {
    const id = `e${datos.establecimientos.length + 1}`;
    const lotes: Lote[] = c.lotes.map((l, i) => ({
      id: `l${datos.lotes.length + i + 1}`, establecimientoId: id, nombre: l.nombre, superficieHa: l.superficieHa, aptitud: l.aptitud,
      antecesor: l.antecesor, indiceProductividad: l.indiceProductividad, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0, contorno: l.contorno,
    }));
    return {
      id,
      datos: { ...datos, establecimientos: [...datos.establecimientos, { id, nombre: `${c.nombre} (alquilado)`, localidad: c.localidad, superficieHa: c.superficieHa, contorno: c.contorno }], lotes: [...datos.lotes, ...lotes] },
    };
  }
}

export class ServicioPublicarEstablecimiento {
  /** CUU29 2b: un solo aviso vigente por establecimiento. */
  avisoVigente(datos: DatosDemo, establecimientoId: string, excluir?: string) {
    return datos.misAvisos.find((a) => a.id !== excluir && a.establecimientoId === establecimientoId && (a.estado === "Publicado" || a.estado === "Pausado"));
  }

  /** CUU29 2a. */
  validar(c: CondicionesAviso): string | null {
    if (!(Number(c.precio) > 0) || !(Number(c.plazoCosechas) > 0) || !c.disponible) return "Completá el precio, el plazo y la fecha de disponibilidad.";
    if (Number(c.kmAsfalto) < 0) return "La distancia no puede ser negativa.";
    return null;
  }

  /** CUU29 1b: sin la declaración jurada (RN18) queda como borrador. */
  guardar(datos: DatosDemo, establecimientoId: string, condiciones: CondicionesAviso, declaracion: boolean, editadoId?: string): Resultado {
    const falla = this.validar(condiciones);
    if (falla) return error(falla);
    if (this.avisoVigente(datos, establecimientoId, editadoId)) return error("Este establecimiento ya tiene un aviso vigente.");
    const lotes = datos.lotes.filter((l) => l.establecimientoId === establecimientoId);
    if (lotes.length === 0) return error("El establecimiento necesita al menos un lote registrado.");
    const anterior = datos.misAvisos.find((a) => a.id === editadoId);
    if (anterior?.estado === "Publicado" && !declaracion) return error("La declaración jurada es obligatoria para mantener el aviso publicado.");
    const utiles = lotes.filter((l) => l.aptitud === "Agrícola").reduce((a, l) => a + l.superficieHa, 0);
    const aviso: MiAviso = {
      id: anterior?.id ?? `m${datos.misAvisos.length + 1}`,
      establecimientoId,
      titulo: `${datos.establecimientos.find((e) => e.id === establecimientoId)!.nombre} · ${utiles} ha agrícolas`,
      estado: anterior && anterior.estado !== "Borrador" && anterior.estado !== "Dado de baja" ? anterior.estado : declaracion ? "Publicado" : "Borrador",
      publicado: anterior?.publicado ?? (declaracion ? HOY_DEMO : null),
      condiciones,
    };
    return { ok: true, datos: { ...datos, misAvisos: anterior ? datos.misAvisos.map((a) => (a.id === aviso.id ? aviso : a)) : [...datos.misAvisos, aviso] } };
  }
}

export class ServicioGestionarAviso {
  /** CUU39 4b: al dar de baja se rechazan las consultas pendientes. */
  cambiarEstado(datos: DatosDemo, id: string, estado: MiAviso["estado"]): DatosDemo {
    return {
      ...datos,
      misAvisos: datos.misAvisos.map((a) => (a.id === id ? { ...a, estado } : a)),
      consultas: estado === "Dado de baja" ? datos.consultas.map((q) => (q.avisoId === id && q.estado === "pendiente" ? { ...q, estado: "rechazada" } : q)) : datos.consultas,
    };
  }
}

export class ServicioResponderConsulta {
  /** CUU40: solo las pendientes admiten respuesta. */
  responder(datos: DatosDemo, id: string, estado: "aceptada" | "rechazada"): Resultado {
    if (datos.consultas.find((q) => q.id === id)?.estado !== "pendiente") return error("La consulta ya fue respondida.");
    return { ok: true, datos: { ...datos, consultas: datos.consultas.map((q) => (q.id === id ? { ...q, estado } : q)) } };
  }
}

export const servicioConsultarAvisos = new ServicioConsultarAvisos();
export const servicioEnviarConsulta = new ServicioEnviarConsulta();
export const servicioEvaluarAlquiler = new ServicioEvaluarAlquiler();
export const servicioPublicarEstablecimiento = new ServicioPublicarEstablecimiento();
export const servicioGestionarAviso = new ServicioGestionarAviso();
export const servicioResponderConsulta = new ServicioResponderConsulta();
