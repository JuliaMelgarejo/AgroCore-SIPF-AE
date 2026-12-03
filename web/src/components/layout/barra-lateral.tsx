"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Marca } from "@/components/comunes/marca";
import { useSesion } from "@/components/comunes/sesion";
import { cn } from "@/lib/utils";
import { useDatos } from "@/components/comunes/datos";
import { destinosPrincipales, estaActivo } from "./navegacion";
import { PanelCuenta } from "./panel-cuenta";

/** Barra lateral angosta y flotante. El plan, los cupos y la sesión se abren desde las iniciales. */
export function BarraLateral() {
  const ruta = usePathname();
  const { capacidades } = useSesion();
  const { datos } = useDatos();
  const destinos = destinosPrincipales(datos.perfilUso, capacidades.tienePrediccionRapida);
  const [panelAbierto, setPanelAbierto] = useState(false);

  return (
    <aside className="sobre-oscuro sticky top-4 my-4 ml-4 hidden h-[calc(100dvh-2rem)] w-barra shrink-0 flex-col items-center overflow-y-auto rounded-[28px] bg-bosque px-2 py-4 text-rocio shadow-lg md:flex">
      <Link href="/inicio" aria-label="AgroCore, ir a Inicio" className="flex size-12 shrink-0 items-center justify-center rounded-2xl">
        <Marca />
      </Link>

      <nav aria-label="Navegación principal" className="mt-6 w-full">
        <ul className="flex flex-col gap-2">
          {destinos.map((d) => {
            const activo = estaActivo(ruta, d);
            return (
              <li key={d.href}>
                <Link
                  href={d.href}
                  aria-current={activo ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-[68px] w-full flex-col items-center justify-center gap-1.5 rounded-[18px] px-1 py-2 text-center text-xs leading-tight transition-colors",
                    activo ? "font-semibold text-texto" : "hover:bg-bosque-suave hover:text-superficie",
                  )}
                >
                  {activo && (
                    <motion.span layoutId="destino-activo" className="absolute inset-0 rounded-[18px] bg-ambar" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
                  )}
                  <d.Icono aria-hidden="true" className="relative size-6" strokeWidth={1.7} />
                  <span className="relative">{d.texto}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto shrink-0 pt-4">
        <PanelCuenta abierto={panelAbierto} alCambiar={setPanelAbierto} />
      </div>
    </aside>
  );
}
