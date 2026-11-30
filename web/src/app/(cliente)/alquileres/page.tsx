import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Campos en alquiler" };

export default function Pagina() {
  return <PantallaPendiente titulo="Campos en alquiler" casos="CUU19, CUU20 y CUU30" archivo="Alquileres.dc.html" />;
}
