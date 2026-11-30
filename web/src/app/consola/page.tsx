import type { Metadata } from "next";
import Link from "next/link";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "Consola interna" };

export default function Pagina() {
  return (
    <main className="mx-auto flex w-full max-w-contenido flex-col gap-4 px-4 py-8">
      <PantallaPendiente titulo="Consola interna" casos="CUU24, CUU25 y CUU33" archivo="Consola.dc.html" />
      <Link href="/inicio" className="flex min-h-11 items-center self-start text-accion underline underline-offset-4">
        Ir a la aplicación de demostración
      </Link>
    </main>
  );
}
