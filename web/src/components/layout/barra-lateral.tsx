"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LogOut } from "lucide-react";
import { Marca } from "@/components/comunes/marca";
import { useSesion } from "@/components/comunes/sesion";
import { cn } from "@/lib/utils";
import { CAMPOS, CUENTA, CULTIVARES, estaActivo, INICIO, RAPIDA } from "./navegacion";

export function BarraLateral() {
  const ruta = usePathname();
  const { plan, capacidades, cupos, usuario } = useSesion();
  const destinos = [INICIO, CAMPOS, CULTIVARES, ...(capacidades.tienePrediccionRapida ? [RAPIDA] : []), CUENTA];

  return (
    <aside className="sobre-oscuro sticky top-0 hidden h-dvh w-barra shrink-0 flex-col overflow-y-auto bg-bosque px-3.5 pb-4 pt-5 text-rocio md:flex">
      <Link href="/inicio" className="flex min-h-11 items-center gap-2.5 rounded-lg px-2">
        <Marca />
        <span className="flex flex-col leading-tight">
          <span className="font-heading text-lg font-semibold text-superficie">AgroCore</span>
          <span className="text-xs text-ambar">SIPF-AE</span>
        </span>
      </Link>

      <nav aria-label="Navegación principal" className="mt-6">
        <ul className="flex flex-col gap-1">
          {destinos.map((d) => {
            const activo = estaActivo(ruta, d);
            return (
              <li key={d.href}>
                <Link
                  href={d.href}
                  aria-current={activo ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 items-center gap-3 rounded-lg px-3 transition-colors",
                    activo ? "font-semibold text-texto" : "hover:bg-bosque-suave hover:text-superficie",
                  )}
                >
                  {activo && (
                    <motion.span layoutId="destino-activo" className="absolute inset-0 rounded-lg bg-ambar" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
                  )}
                  <d.Icono aria-hidden="true" className="relative size-5" strokeWidth={1.8} />
                  <span className="relative">{d.texto}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-3 pt-5">
        <section aria-label="Cupos del plan" className="flex flex-col gap-2.5 rounded-xl bg-bosque-suave p-3.5">
          <p className="flex items-baseline justify-between">
            <span className="text-[13px]">Plan</span>
            <span className="font-heading text-base font-semibold text-superficie">{plan}</span>
          </p>
          {capacidades.tienePrediccionRapida ? (
            <p className="text-[13px]">Incluye una predicción rápida.</p>
          ) : (
            cupos.map((c) => (
              <div key={c.etiqueta} className="flex flex-col gap-1">
                <p className="flex justify-between gap-2 text-[13px]">
                  <span>{c.etiqueta}</span>
                  <span className="shrink-0 tabular-nums text-superficie">
                    {c.limite === null ? c.usado : `${c.usado} de ${c.limite}`}
                  </span>
                </p>
                {c.limite !== null && (
                  <div role="meter" aria-label={c.etiqueta} aria-valuemin={0} aria-valuemax={c.limite} aria-valuenow={c.usado} className="h-1.5 overflow-hidden rounded-full bg-bosque">
                    <div className={cn("h-full rounded-full", c.usado >= c.limite ? "bg-trigo" : "bg-ambar")} style={{ width: `${Math.min(100, (c.usado / c.limite) * 100)}%` }} />
                  </div>
                )}
              </div>
            ))
          )}
          <Link href="/cuenta" className="flex min-h-11 items-center self-start text-[13px] text-ambar underline underline-offset-4">
            Ver planes y límites
          </Link>
        </section>

        <div className="flex items-center gap-2.5 px-1">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ambar font-bold text-texto">
            {usuario.iniciales}
          </span>
          <p className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm text-superficie">{usuario.nombre}</span>
            <span className="text-xs">{usuario.rolTexto}</span>
          </p>
          <Link href="/" aria-label="Cerrar sesión" title="Cerrar sesión" className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-bosque-borde hover:bg-bosque-suave">
            <LogOut aria-hidden="true" className="size-4.5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
