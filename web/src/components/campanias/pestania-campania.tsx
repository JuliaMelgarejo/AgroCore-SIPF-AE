"use client";

import { useCampania } from "./hub-campania";
import { PestaniaCosecha } from "./cosecha";
import { PestaniaEscenarios } from "./escenarios";
import { PestaniaPredicciones } from "./predicciones";
import { PestaniaSeguimiento } from "./seguimiento";
import { PestaniaPlanificacion } from "./planificacion";
import { PestaniaResumen } from "./resumen";
import { PestaniaSupuestos } from "./supuestos";

const PESTANIAS = { resumen: PestaniaResumen, planificacion: PestaniaPlanificacion, supuestos: PestaniaSupuestos, predicciones: PestaniaPredicciones, escenarios: PestaniaEscenarios, seguimiento: PestaniaSeguimiento, cosecha: PestaniaCosecha };

export function PestaniaCampania({ id, pestania }: { id: string; pestania: keyof typeof PESTANIAS }) {
  const { campania, editable } = useCampania(id);
  if (!campania) return null; // El hub ya explica que no existe.
  const Contenido = PESTANIAS[pestania];
  return <Contenido key={campania.id} campania={campania} editable={editable} />;
}
