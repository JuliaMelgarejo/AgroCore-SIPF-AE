import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";
import { CAMPANIAS_DEMO } from "@/datos/demo";

export const metadata: Metadata = { title: "Campaña" };

const PESTANIAS: Record<string, { titulo: string; casos: string; archivo: string }> = {
  resumen: { titulo: "Resumen de campaña", casos: "CUU06", archivo: "Campana.dc.html" },
  planificacion: { titulo: "Planificación", casos: "CUU13", archivo: "Campana.dc.html" },
  supuestos: { titulo: "Supuestos", casos: "CUU15", archivo: "Campana.dc.html" },
  predicciones: { titulo: "Predicciones", casos: "CUU16, CUU17 y CUU26", archivo: "Predicciones.dc.html" },
  escenarios: { titulo: "Escenarios", casos: "CUU17 y CUU27", archivo: "Escenarios.dc.html" },
  cosecha: { titulo: "Cosecha e historial", casos: "CUU21 y CUU22", archivo: "Campana.dc.html" },
};

export const dynamicParams = false;

/** Campañas de la demo. Con la API real, esta ruta pasa a resolverse en cada pedido. */
export function generateStaticParams() {
  return CAMPANIAS_DEMO.flatMap((c) => Object.keys(PESTANIAS).map((pestania) => ({ id: c.id, pestania })));
}

export default async function Pagina({ params }: { params: Promise<{ id: string; pestania: string }> }) {
  const { pestania } = await params;
  const datos = PESTANIAS[pestania];
  if (!datos) notFound();
  return <PantallaPendiente {...datos} />;
}
