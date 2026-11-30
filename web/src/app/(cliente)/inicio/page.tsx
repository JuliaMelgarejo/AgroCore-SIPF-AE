import type { Metadata } from "next";
import { PantallaInicio } from "@/components/inicio/pantalla-inicio";

export const metadata: Metadata = { title: "Mis campos" };

export default function Pagina() {
  return <PantallaInicio />;
}
