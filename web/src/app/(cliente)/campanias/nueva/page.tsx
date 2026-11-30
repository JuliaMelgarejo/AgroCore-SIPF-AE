import type { Metadata } from "next";
import { AltaCampania } from "@/components/campanias/alta-campania";

export const metadata: Metadata = { title: "Nueva campaña" };

export default function Pagina() {
  return <AltaCampania />;
}
