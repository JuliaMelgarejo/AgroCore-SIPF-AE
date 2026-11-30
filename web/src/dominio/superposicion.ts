/** RN19: dos planificaciones de un lote en el mismo ciclo no pueden superponerse en el tiempo. */
import type { DatosDemo } from "@/datos/estado";
import { aIso } from "./fechas";

export function validarSuperposicion(datos: DatosDemo, loteId: string, cicloAgricola: string, fechaIso: string, excluirId?: string): { error: string | null; advertencia: string | null } {
  const vigentes = new Set(datos.campanias.filter((c) => c.cicloAgricola === cicloAgricola && c.estado !== "Eliminada").map((c) => c.id));
  const otras = datos.planificaciones.filter((p) => p.loteId === loteId && p.id !== excluirId && vigentes.has(p.campaniaId));

  if (otras.length >= 2) return { error: "El lote ya tiene dos planificaciones en este ciclo (RN19).", advertencia: null };

  let advertencia: string | null = null;
  for (const otra of otras) {
    const siembraOtra = aIso(otra.fechaSiembra ?? otra.fechaPrevista);
    if (fechaIso === siembraOtra) return { error: "El lote ya tiene otro cultivo con esa fecha de siembra (RN19).", advertencia: null };
    if (fechaIso < siembraOtra) {
      // TODO(CUU05): sin la cosecha prevista del cultivo nuevo no se puede verificar que termine antes del siguiente.
      advertencia = "No se puede verificar que este cultivo se coseche antes de la siguiente siembra del lote.";
      continue;
    }
    const cosecha = otra.cosecha?.fecha ?? otra.fechaCosechaPrevista;
    if (!cosecha) {
      // TODO(CUU05): los casos de uso no definen de dónde sale la cosecha prevista cuando no fue informada.
      advertencia = "El otro cultivo de este lote no tiene fecha de cosecha prevista: no se puede verificar la superposición.";
    } else if (fechaIso <= aIso(cosecha)) {
      return { error: `Se superpone con otro cultivo del lote, con cosecha ${otra.cosecha ? "registrada" : "prevista"} el ${cosecha}. La siembra debe ser posterior (RN19).`, advertencia: null };
    }
  }
  return { error: null, advertencia };
}
