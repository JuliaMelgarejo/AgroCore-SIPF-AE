import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Predicción rápida" };

export default function Pagina() {
  return <PantallaPendiente titulo="Predicción rápida" casos="CUU28" archivo="PrediccionRapida.dc.html" />;
}
