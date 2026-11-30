import type { Metadata } from "next";
import { Consola } from "@/components/consola/consola";

export const metadata: Metadata = { title: "Consola interna" };

export default function Pagina() {
  return <Consola />;
}
