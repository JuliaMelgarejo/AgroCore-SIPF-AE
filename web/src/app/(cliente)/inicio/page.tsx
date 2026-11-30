import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Mis campos" };

export default function Pagina() {
  return <PantallaPendiente titulo="Mis campos" casos="CUU06 y CUU19" archivo="Inicio.dc.html" />;
}
