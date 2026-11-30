import type { Metadata } from "next";
import { PestaniaCampania } from "@/components/campanias/pestania-campania";

export const metadata: Metadata = { title: "Seguimiento" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PestaniaCampania id={id} pestania="seguimiento" />;
}
