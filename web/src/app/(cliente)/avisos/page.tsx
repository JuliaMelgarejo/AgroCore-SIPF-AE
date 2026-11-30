import type { Metadata } from "next";
import { PantallaMisAvisos } from "@/components/alquileres/pantalla-mis-avisos";

export const metadata: Metadata = { title: "Mis avisos" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const p = await searchParams;
  return <PantallaMisAvisos key={p.tab ?? "avisos"} pestaniaInicial={p.tab} />;
}
