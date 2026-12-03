import type { Metadata } from "next";
import { PantallaAviso } from "@/components/alquileres/pantalla-alquileres";

export const metadata: Metadata = { title: "Aviso de alquiler" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PantallaAviso avisoId={id} />;
}
