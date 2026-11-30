import type { Metadata } from "next";
import { PantallaPrediccionRapida } from "@/components/prediccion-rapida/pantalla-prediccion-rapida";

export const metadata: Metadata = { title: "Predicción rápida" };

export default function Pagina() {
  return <PantallaPrediccionRapida />;
}
