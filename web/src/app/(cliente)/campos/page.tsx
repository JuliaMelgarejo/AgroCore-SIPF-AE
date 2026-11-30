import type { Metadata } from "next";
import { PantallaCampos } from "@/components/campos/pantalla-campos";

export const metadata: Metadata = { title: "Campos" };

export default function Pagina() {
  return <PantallaCampos />;
}
