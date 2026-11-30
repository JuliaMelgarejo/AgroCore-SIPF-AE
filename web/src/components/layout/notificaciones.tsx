"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CloudSun, Mail, TriangleAlert } from "lucide-react";
import { useSesion, type Notificacion } from "@/components/comunes/sesion";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const TONOS: Record<Notificacion["tono"], { Icono: typeof Bell; clase: string }> = {
  grave: { Icono: TriangleAlert, clase: "bg-error-fondo text-error-texto" },
  advertencia: { Icono: CloudSun, clase: "bg-advertencia-fondo text-advertencia-texto" },
  info: { Icono: Mail, clase: "bg-info-fondo text-info-texto" },
};

export function Notificaciones({ sobreOscuro = false }: { sobreOscuro?: boolean }) {
  const { notificaciones } = useSesion();
  const [abierto, setAbierto] = useState(false);
  const cantidad = notificaciones.length;

  return (
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger
        aria-label={`Notificaciones: ${cantidad}`}
        className={cn(
          "relative flex size-11 cursor-pointer items-center justify-center rounded-full",
          sobreOscuro ? "bg-bosque-suave text-superficie" : "border border-divisor bg-superficie hover:bg-superficie-hundida",
        )}
      >
        <Bell aria-hidden="true" className="size-5" strokeWidth={1.8} />
        {cantidad > 0 && (
          <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-error-texto px-1 text-xs font-bold text-superficie">
            {cantidad}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-24px))] gap-1 rounded-xl p-2 shadow-flotante">
        <h2 className="px-2 py-1.5 text-base">Notificaciones</h2>
        {cantidad === 0 && <p className="px-2 pb-2 text-sm text-texto-secundario">No hay notificaciones nuevas.</p>}
        <ul className="flex max-h-[60dvh] flex-col overflow-y-auto">
          {notificaciones.map((n) => {
            const { Icono, clase } = TONOS[n.tono];
            return (
              <li key={n.id}>
                <Link href={n.destino} onClick={() => setAbierto(false)} className="flex gap-3 rounded-lg p-2 hover:bg-superficie-hundida">
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", clase)}>
                    <Icono aria-hidden="true" className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold">{n.titulo}</span>
                    <span className="text-[13px] text-texto-secundario">{n.detalle}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
