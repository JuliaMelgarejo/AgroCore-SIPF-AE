import type { Metadata } from "next";
import Link from "next/link";
import { Marca } from "@/components/comunes/marca";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-start justify-center gap-4 px-5 py-10">
      <Marca className="size-12" />
      <h1 className="text-3xl text-titulo">No encontramos esa página</h1>
      <p>Puede que el enlace esté mal escrito o que la página ya no exista.</p>
      <div className="flex flex-wrap gap-2.5">
        <Button asChild><Link href="/inicio">Ir a mis campos</Link></Button>
        <Button asChild variant="outline"><Link href="/">Ir a la portada</Link></Button>
      </div>
    </main>
  );
}
