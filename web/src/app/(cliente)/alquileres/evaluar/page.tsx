import type { Metadata } from "next";
import { PantallaEvaluacion } from "@/components/alquileres/pantalla-evaluacion";

export const metadata: Metadata = { title: "Evaluar un alquiler" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const p = await searchParams;
  return <PantallaEvaluacion key={p.aviso ?? "fuera"} avisoId={p.aviso} />;
}
