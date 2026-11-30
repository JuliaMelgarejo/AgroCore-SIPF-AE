import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Seguimiento" };

export default function Pagina() {
  return <PantallaPendiente titulo="Seguimiento" casos="CUU14, CUU34 y CUU35" archivo="Seguimiento.dc.html" nivel="h2" />;
}
