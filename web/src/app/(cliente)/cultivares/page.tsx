import type { Metadata } from "next";
import { PantallaCultivares } from "@/components/cultivares/pantalla-cultivares";

export const metadata: Metadata = { title: "Cultivares" };

export default function Pagina() {
  return <PantallaCultivares />;
}
