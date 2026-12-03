import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PantallaAlquileres } from "@/components/alquileres/pantalla-alquileres";

export const metadata: Metadata = { title: "Campos en alquiler" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  // Los enlaces viejos con ?aviso= llevan a la página propia del aviso.
  const { aviso } = await searchParams;
  if (aviso) redirect(`/alquileres/${encodeURIComponent(aviso)}`);
  return <PantallaAlquileres />;
}
