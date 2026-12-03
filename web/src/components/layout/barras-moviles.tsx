"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, LogOut } from "lucide-react";
import { Marca } from "@/components/comunes/marca";
import { useSesion } from "@/components/comunes/sesion";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useDatos } from "@/components/comunes/datos";
import { estaActivo, pestaniasMoviles } from "./navegacion";
import { Notificaciones } from "./notificaciones";

export function EncabezadoMovil() {
  const { plan } = useSesion();
  return (
    <header className="sobre-oscuro sticky top-0 z-20 flex items-center justify-between gap-3 bg-bosque px-4 py-2 text-superficie md:hidden">
      <Link href="/inicio" className="flex min-h-11 items-center gap-2 rounded-lg">
        <Marca className="size-6" />
        <span className="font-heading text-lg font-semibold">AgroCore</span>
        <span className="rounded-full bg-bosque-suave px-2 py-0.5 text-xs text-ambar">{plan}</span>
      </Link>
      <Notificaciones sobreOscuro />
    </header>
  );
}

const claseTab = (activo: boolean) =>
  cn(
    "flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-lg text-xs",
    activo ? "bg-bosque-suave font-bold text-ambar" : "text-rocio",
  );

export function PestaniasMoviles() {
  const ruta = usePathname();
  const { capacidades } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const { datos } = useDatos();
  const { visibles, enMas } = pestaniasMoviles(datos.perfilUso, capacidades.tienePrediccionRapida);

  return (
    <nav aria-label="Navegación principal" className="sobre-oscuro fixed inset-x-0 bottom-0 z-30 bg-bosque px-1 pt-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
      <ul className="grid grid-cols-4 gap-1">
        {visibles.map((d) => {
          const activo = estaActivo(ruta, d);
          return (
            <li key={d.href}>
              <Link href={d.href} aria-current={activo ? "page" : undefined} className={claseTab(activo)}>
                <d.Icono aria-hidden="true" className="size-5.5" strokeWidth={1.8} />
                {d.texto}
              </Link>
            </li>
          );
        })}
        <li>
          <Sheet open={abierto} onOpenChange={setAbierto}>
            <SheetTrigger className={claseTab(enMas.some((d) => estaActivo(ruta, d)))}>
              <Ellipsis aria-hidden="true" className="size-5.5" />
              Más
            </SheetTrigger>
            <SheetContent side="bottom" className="gap-2 rounded-t-2xl px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <SheetHeader className="px-0">
                <SheetTitle className="text-lg">Más</SheetTitle>
                <SheetDescription className="sr-only">Otras secciones y la sesión</SheetDescription>
              </SheetHeader>
              {enMas.map((d) => (
                <Link key={d.href} href={d.href} onClick={() => setAbierto(false)} className="flex min-h-12 items-center gap-3 rounded-lg bg-fondo px-3">
                  <d.Icono aria-hidden="true" className="size-5" />
                  {d.texto}
                </Link>
              ))}
              <Link href="/" className="flex min-h-12 items-center gap-3 rounded-lg bg-fondo px-3 text-error-texto">
                <LogOut aria-hidden="true" className="size-5" />
                Cerrar sesión
              </Link>
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
  );
}
