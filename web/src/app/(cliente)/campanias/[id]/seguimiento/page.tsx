import type { Metadata } from "next";
import { CAMPANIAS_DEMO } from "@/datos/demo";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Seguimiento" };

/** Campañas de la demo. Con la API real, esta ruta pasa a resolverse en cada pedido. */
export function generateStaticParams() {
  return CAMPANIAS_DEMO.map((c) => ({ id: c.id }));
}

export default function Pagina() {
  return <PantallaPendiente titulo="Seguimiento" casos="CUU14, CUU34 y CUU35" archivo="Seguimiento.dc.html" />;
}
