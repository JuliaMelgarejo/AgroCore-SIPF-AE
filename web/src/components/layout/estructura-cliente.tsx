"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "motion/react";
import { useSesion } from "@/components/comunes/sesion";
import { BarraLateral } from "./barra-lateral";
import { EncabezadoMovil, PestaniasMoviles } from "./barras-moviles";
import { Notificaciones } from "./notificaciones";

export function EstructuraCliente({ children }: { children: React.ReactNode }) {
  const { capacidades, rol } = useSesion();
  const router = useRouter();
  // El personal interno nunca ve la cuenta de un cliente; un miembro sin plan Empresarial no ingresa.
  const redireccion = capacidades.esPersonalInterno ? "/consola" : !capacidades.puedeIngresar ? "/acceso" : null;

  useEffect(() => {
    if (redireccion) router.replace(redireccion);
  }, [redireccion, router]);

  if (redireccion) return null;

  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-superficie focus:px-4 focus:py-3">
        Saltar al contenido
      </a>
      <div className="flex flex-1 flex-col md:flex-row">
        <BarraLateral />
        <EncabezadoMovil />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="hidden w-full max-w-contenido items-center justify-end gap-3 px-8 pt-4 md:flex">
            {rol === "miembro" && (
              <p className="rounded-full bg-info-fondo px-3 py-1 text-[13px] text-info-texto">
                Sesión de miembro: sin acceso a facturación, miembros ni API
              </p>
            )}
            <Notificaciones />
          </div>
          {/* En escritorio el título comparte fila con las notificaciones. */}
          <main id="contenido" className="w-full max-w-contenido px-4 pb-28 pt-5 md:-mt-11 md:px-8 md:pb-12">
            {children}
          </main>
        </div>
        <PestaniasMoviles />
      </div>
    </MotionConfig>
  );
}
