import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Mis avisos" };

export default function Pagina() {
  return <PantallaPendiente titulo="Mis avisos" casos="CUU29, CUU39 y CUU40" archivo="MisAvisos.dc.html" />;
}
