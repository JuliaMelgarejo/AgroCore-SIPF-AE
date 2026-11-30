"use client";

/** Campañas como tarjetas con foto del cultivo: una cifra principal por tarjeta. */
import Image from "next/image";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { Vacio } from "@/components/comunes/estados";
import { Insignia, InsigniaCampania } from "@/components/comunes/insignias";
import { numero, usd } from "@/dominio/calculos";
import { cn } from "@/lib/utils";
import { plural, type CampaniaVista } from "./modelo";

const FOTOS: Record<string, string> = { Soja: "/fotos/soja.jpg", "Maíz": "/fotos/maiz.jpg", Trigo: "/fotos/cosecha.jpg" };
export const fotoDeEspecie = (especie: string) => FOTOS[especie] ?? "/fotos/soja.jpg";

export function TarjetasCampania({ campanias, elegida, alElegir }: { campanias: CampaniaVista[]; elegida?: string; alElegir: (id: string) => void }) {
  if (campanias.length === 0) {
    return <Vacio titulo="No hay campañas con este filtro" texto="Una campaña reúne un cultivo de una especie en un ciclo, sobre uno o más lotes." />;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {campanias.map((c) => (
        <motion.li key={c.id} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
          <button type="button" aria-pressed={elegida === c.id} onClick={() => alElegir(c.id)} className={cn("group flex size-full cursor-pointer flex-col overflow-hidden rounded-3xl bg-superficie text-left shadow-md transition-shadow hover:shadow-xl", elegida === c.id && "ring-4 ring-ambar")}>
            <span className="relative block h-36 w-full overflow-hidden">
              <Image src={fotoDeEspecie(c.especie)} alt="" fill sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw" className={cn("object-cover transition-transform duration-500 group-hover:scale-105", c.congelada && "grayscale")} />
              <span className="absolute inset-x-3 top-3 flex flex-wrap gap-1.5">
                <InsigniaCampania estado={c.estado} congelada={c.congelada} />
                {c.alertas.length > 0 && (
                  <Insignia tono="error"><TriangleAlert aria-hidden="true" className="size-3" />{plural(c.alertas.length, "alerta", "alertas")}</Insignia>
                )}
              </span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: c.color }} />
            </span>
            <span className="flex flex-1 flex-col gap-3 p-4">
              <span>
                <span className="block text-base font-semibold leading-snug text-titulo">{c.nombre}</span>
                <span className="block text-[13px] text-texto-secundario">{plural(c.lotes.length, "lote", "lotes")} · {numero(c.resumen.superficieHa)} ha · {c.establecimientos.join(" y ")}</span>
              </span>
              <span className="mt-auto flex items-end justify-between gap-2">
                {c.resumen.margen ? (
                  <span>
                    <span className="block text-xs text-texto-secundario">Margen P50 por ha{c.resumen.lotesConResultado < c.resumen.lotes.length ? " (parcial)" : ""}</span>
                    <span className={cn("block text-2xl font-bold tabular-nums", c.resumen.margen.p50 < 0 && "text-error-texto")}>{usd(c.resumen.margen.p50)}</span>
                  </span>
                ) : (
                  <span className="text-sm text-texto-secundario">Todavía sin predicción</span>
                )}
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ambar transition-transform group-hover:translate-x-1">
                  <ArrowRight className="size-5" />
                </span>
              </span>
            </span>
          </button>
        </motion.li>
      ))}
    </ul>
  );
}
