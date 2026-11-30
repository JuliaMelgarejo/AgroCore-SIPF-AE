import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";
import { PestaniaCampania } from "@/components/campanias/pestania-campania";

export const metadata: Metadata = { title: "Campaña" };

const PENDIENTES: Record<string, { titulo: string; casos: string; archivo: string }> = {
  predicciones: { titulo: "Predicciones", casos: "CUU16, CUU17 y CUU26", archivo: "Predicciones.dc.html" },
  escenarios: { titulo: "Escenarios", casos: "CUU17 y CUU27", archivo: "Escenarios.dc.html" },
};

const HECHAS = ["resumen", "planificacion", "supuestos", "cosecha"] as const;

export default async function Pagina({ params }: { params: Promise<{ id: string; pestania: string }> }) {
  const { id, pestania } = await params;
  const hecha = HECHAS.find((p) => p === pestania);
  if (hecha) return <PestaniaCampania id={id} pestania={hecha} />;
  const pendiente = PENDIENTES[pestania];
  if (!pendiente) notFound();
  return <PantallaPendiente {...pendiente} nivel="h2" />;
}
