import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PestaniaCampania } from "@/components/campanias/pestania-campania";

export const metadata: Metadata = { title: "Campaña" };

const PESTANIAS = ["resumen", "planificacion", "supuestos", "predicciones", "escenarios", "cosecha"] as const;

export default async function Pagina({ params }: { params: Promise<{ id: string; pestania: string }> }) {
  const { id, pestania } = await params;
  const valida = PESTANIAS.find((p) => p === pestania);
  if (!valida) notFound();
  return <PestaniaCampania id={id} pestania={valida} />;
}
