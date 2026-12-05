import type { Metadata } from "next";
import { PantallaPrediccionRapida } from "@/components/prediccion-rapida/pantalla-prediccion-rapida";

export const metadata: Metadata = { title: "Predicción rápida" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ especie?: string; cultivar?: string }> }) {
  const { especie, cultivar } = await searchParams;
  return <PantallaPrediccionRapida key={`${especie}-${cultivar}`} especieInicial={especie} cultivarInicial={cultivar} />;
}
