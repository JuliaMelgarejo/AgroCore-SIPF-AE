import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
/** Lo que Inicio necesita saber de campañas, lotes y alertas. Solo presentación: las reglas vienen del dominio. */
import type { DatosDemo } from "@/datos/estado";
import { ALERTAS_DEMO, CICLO_DEMO, ESTABLECIMIENTO_OFRECIDO_DEMO, PLANIFICACIONES_DEMO, PRIORIDAD_CUPO_DEMO } from "@/datos/demo";
import { politicaPlan, type CampaniaConPlan, type Capacidades } from "@/dominio/politica-plan";
import type { Alerta } from "@/dominio/tipos";
import { servicioConsultarResultados, type ResumenCampania } from "@/servicios/consultar-resultados";

export interface CampaniaVista extends CampaniaConPlan {
  color: string;
  resumen: ResumenCampania;
  alertas: Alerta[];
  establecimientos: string[];
}

export type Seleccion = { tipo: "campania" | "lote" | "aviso"; id: string } | null;

const COLORES: Record<string, string> = {
  c1: "var(--campania-1)", c2: "var(--campania-2)", c3: "var(--campania-3)", c4: "var(--campania-4)", c5: "var(--campania-5)",
};

export const lotePorId = (id: string) => repositorioBaseProductiva.lote(id);
export const establecimientoPorId = (id: string) => repositorioBaseProductiva.establecimiento(id);
export const estaOfrecido = (loteId: string) => lotePorId(loteId).establecimientoId === ESTABLECIMIENTO_OFRECIDO_DEMO;

export function armarCampanias(capacidades: Capacidades, datos: DatosDemo): CampaniaVista[] {
  return politicaPlan.aplicarCupo(datos.campanias, capacidades.plan.nombre, PRIORIDAD_CUPO_DEMO).map((c, i) => ({
    ...c,
    color: c.congelada ? "var(--campania-5)" : (COLORES[c.id] ?? `var(--campania-${(i % 4) + 1})`),
    resumen: servicioConsultarResultados.resumen(c.id, datos),
    alertas: capacidades.tieneSeguimiento && c.activa ? ALERTAS_DEMO.filter((a) => a.campaniaId === c.id) : [],
    establecimientos: [...new Set(c.lotes.map((l) => establecimientoPorId(lotePorId(l).establecimientoId).nombre))],
  }));
}

const PRIORIDAD_ESTADO: Record<string, number> = { "En curso": 0, "En planificación": 1 };

/** Campañas del ciclo actual sobre un lote; la que está en curso va primero. */
export const campaniasDeLote = (campanias: CampaniaVista[], loteId: string) =>
  campanias
    .filter((c) => c.cicloAgricola === CICLO_DEMO && c.lotes.includes(loteId))
    .sort((a, b) => (PRIORIDAD_ESTADO[a.estado] ?? 2) - (PRIORIDAD_ESTADO[b.estado] ?? 2));

export function loteDeAlerta(alerta: Alerta) {
  return repositorioBaseProductiva.lotes().find((l) => l.nombre === alerta.lote && PLANIFICACIONES_DEMO.some((p) => p.loteId === l.id && p.campaniaId === alerta.campaniaId))?.id;
}

/** Orden sugerido del recorrido CURS01. */
export function proximoPaso(c: CampaniaVista): { texto: string; boton: string; href: string } {
  const base = `/campanias/${c.id}`;
  const nombres = (ids: string[]) => ids.map((i) => lotePorId(i).nombre).join(" y ");
  const sinSupuestos = c.resumen.lotes.filter((l) => !l.planificacion.supuestos).map((l) => l.planificacion.loteId);
  const sinPrediccion = c.resumen.lotes.filter((l) => l.planificacion.supuestos && !l.prediccion).map((l) => l.planificacion.loteId);

  if (c.congelada) return { texto: "Reactivala contratando un plan con cupo disponible.", boton: "Ver planes", href: "/cuenta" };
  if (c.estado === "Finalizada") return { texto: "Compará la cosecha con la predicción en el historial.", boton: "Ver cosecha", href: `${base}/cosecha` };
  if (sinSupuestos.length) return { texto: `Definí los supuestos económicos de ${nombres(sinSupuestos)}.`, boton: "Definir supuestos", href: `${base}/supuestos` };
  if (sinPrediccion.length) return { texto: `Generá la predicción de ${nombres(sinPrediccion)}.`, boton: "Predecir", href: `${base}/predicciones` };
  if (c.estado === "En planificación") return { texto: "Simulá escenarios y registrá la siembra cuando siembres.", boton: "Simular escenarios", href: `${base}/escenarios` };
  if (c.alertas.length) {
    return { texto: c.alertas.length === 1 ? "Revisá la alerta activa del seguimiento." : `Revisá las ${c.alertas.length} alertas activas del seguimiento.`, boton: "Ver seguimiento", href: `${base}/seguimiento` };
  }
  return { texto: "Seguí la campaña y registrá observaciones de campo.", boton: "Ver seguimiento", href: `${base}/seguimiento` };
}

export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
