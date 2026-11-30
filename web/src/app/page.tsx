import type { Metadata } from "next";
import Link from "next/link";
import { PantallaPendiente } from "@/components/comunes/pantalla-pendiente";

export const metadata: Metadata = { title: "AgroCore" };

export default function Pagina() {
  return (
    <main className="mx-auto flex w-full max-w-contenido flex-col gap-4 px-4 py-8">
      <PantallaPendiente titulo="AgroCore" casos="Landing pública" archivo="Landing.dc.html" />
      <Link href="/inicio" className="flex min-h-11 items-center self-start text-accion underline underline-offset-4">
        Ir a la aplicación de demostración
      </Link>
    </main>
  );
}
