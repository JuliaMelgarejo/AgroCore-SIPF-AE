import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Cultivares" };

export default function Pagina() {
  return <PantallaPendiente titulo="Cultivares" casos="CUU12" archivo="Cultivares.dc.html" />;
}
