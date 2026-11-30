import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Nueva campaña" };

export default function Pagina() {
  return <PantallaPendiente titulo="Nueva campaña" casos="CUU05" archivo="Campanas.dc.html" />;
}
