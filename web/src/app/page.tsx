import type { Metadata } from "next";
import { Landing } from "@/components/landing/landing";

export const metadata: Metadata = {
  title: "AgroCore",
  description: "Planificá cada lote con rinde y margen probables antes de sembrar.",
};

export default function Pagina() {
  return <Landing />;
}
