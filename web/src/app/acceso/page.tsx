import type { Metadata } from "next";
import { PantallaAcceso } from "@/components/acceso/pantalla-acceso";

export const metadata: Metadata = { title: "Acceso" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ modo?: string }> }) {
  const registro = (await searchParams).modo === "registro";
  return <PantallaAcceso key={String(registro)} registro={registro} />;
}
