import type { Metadata } from "next";
import { AltaCampania } from "@/components/campanias/alta-campania";

export const metadata: Metadata = { title: "Nueva campaña" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ especie?: string; cultivar?: string }> }) {
  const { especie, cultivar } = await searchParams;
  return <AltaCampania key={`${especie}-${cultivar}`} especieInicial={especie} cultivarInicial={cultivar} />;
}
