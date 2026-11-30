import type { Metadata } from "next";
import { PantallaAlquileres } from "@/components/alquileres/pantalla-alquileres";

export const metadata: Metadata = { title: "Campos en alquiler" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const p = await searchParams;
  return <PantallaAlquileres key={p.aviso ?? "lista"} avisoInicial={p.aviso} />;
}
