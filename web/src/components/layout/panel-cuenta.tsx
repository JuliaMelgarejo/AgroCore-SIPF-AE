"use client";

import Link from "next/link";
import { ChevronRight, LogOut } from "lucide-react";
import { useSesion } from "@/components/comunes/sesion";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Usuario, plan y cupos (los calcula PoliticaPlan). Un cupo lleno se avisa en el botón, sin abrir el panel. */
export function PanelCuenta({ abierto, alCambiar }: { abierto: boolean; alCambiar: (abierto: boolean) => void }) {
  const { plan, capacidades, cupos, usuario } = useSesion();
  const cupoLleno = !capacidades.tienePrediccionRapida && cupos.some((c) => c.limite !== null && c.usado >= c.limite);

  return (
    <Popover open={abierto} onOpenChange={alCambiar}>
      <PopoverTrigger
        aria-label={`Tu cuenta: ${usuario.nombre}, plan ${plan}${cupoLleno ? ". Tenés un cupo completo" : ""}`}
        className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-2xl p-1.5 hover:bg-bosque-suave"
      >
        <span className="relative flex size-11 items-center justify-center rounded-full bg-ambar font-bold text-texto">
          {usuario.iniciales}
          {cupoLleno && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-bosque bg-trigo" />}
        </span>
        <span className={cn("text-xs leading-tight", cupoLleno && "font-semibold text-ambar")}>{cupoLleno ? "Cupo lleno" : plan}</span>
      </PopoverTrigger>
      <PopoverContent side="right" align="end" sideOffset={16} className="w-72 gap-3 rounded-2xl p-4 shadow-flotante">
        <Link href="/cuenta?tab=perfil" onClick={() => alCambiar(false)} className="-m-2 flex min-h-12 items-center gap-3 rounded-xl p-2 hover:bg-superficie-hundida">
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{usuario.nombre}</span>
            <span className="block text-[13px] text-texto-secundario">{usuario.rolTexto} · Ver mi cuenta</span>
          </span>
          <ChevronRight aria-hidden="true" className="size-4.5 shrink-0 text-texto-secundario" />
        </Link>
        <section aria-label="Cupos del plan" className="flex flex-col gap-2.5 rounded-xl bg-superficie-hundida p-3">
          <h2 className="text-base text-titulo">Plan {plan}</h2>
          {capacidades.tienePrediccionRapida ? (
            <p className="text-[13px]">Incluye una predicción rápida.</p>
          ) : (
            cupos.map((c) => (
              <div key={c.etiqueta} className="flex flex-col gap-1">
                <p className="flex justify-between gap-2 text-[13px]">
                  <span>{c.etiqueta}</span>
                  <strong className="shrink-0 tabular-nums">{c.limite === null ? `${c.usado} · sin límite` : `${c.usado} de ${c.limite}`}</strong>
                </p>
                {c.limite !== null && (
                  <div role="meter" aria-label={c.etiqueta} aria-valuemin={0} aria-valuemax={c.limite} aria-valuenow={c.usado} className="h-1.5 overflow-hidden rounded-full bg-divisor">
                    <div className={cn("h-full rounded-full", c.usado >= c.limite ? "bg-trigo" : "bg-accion")} style={{ width: `${Math.min(100, (c.usado / c.limite) * 100)}%` }} />
                  </div>
                )}
              </div>
            ))
          )}
          <Link href="/cuenta" onClick={() => alCambiar(false)} className="flex min-h-11 items-center self-start text-[13px] font-semibold text-accion underline underline-offset-4">
            Ver planes y límites
          </Link>
        </section>
        <Link href="/" className="flex min-h-11 items-center gap-2 rounded-lg border border-borde-control px-3 hover:bg-superficie-hundida">
          <LogOut aria-hidden="true" className="size-4.5" />
          Cerrar sesión
        </Link>
      </PopoverContent>
    </Popover>
  );
}
