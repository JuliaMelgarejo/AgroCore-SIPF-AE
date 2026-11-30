import type { Metadata } from "next";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Cuenta y plan" };

export default function Pagina() {
  return <PantallaPendiente titulo="Cuenta y plan" casos="CUU03, CUU04, CUU07, CUU31 y CUU32" archivo="Cuenta.dc.html" />;
}
