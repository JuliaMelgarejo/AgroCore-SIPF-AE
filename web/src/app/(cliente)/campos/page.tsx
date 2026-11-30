import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Campos" };

export default function Pagina() {
  return <PantallaPendiente titulo="Campos" casos="CUU08 a CUU11 y CUU38" archivo="Campos.dc.html" />;
}
