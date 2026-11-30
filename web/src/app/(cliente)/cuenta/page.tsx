import type { Metadata } from "next";
import { PantallaCuenta } from "@/components/cuenta/pantalla-cuenta";

export const metadata: Metadata = { title: "Cuenta y plan" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const p = await searchParams;
  return <PantallaCuenta key={p.tab ?? "plan"} pestaniaInicial={p.tab} />;
}
