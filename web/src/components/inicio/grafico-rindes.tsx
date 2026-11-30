"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CICLO_DEMO } from "@/datos/demo";
import { numero } from "@/dominio/calculos";
import { cn } from "@/lib/utils";
import { lotePorId, type CampaniaVista } from "./modelo";
import { Punto } from "./paneles";

/** Rinde P10 a P90 por lote frente a su rinde de indiferencia (RN15). Una escala compartida, en kg/ha. */
export function GraficoRindes({ abierto, alCerrar, campanias, inicial }: { abierto: boolean; alCerrar: () => void; campanias: CampaniaVista[]; inicial?: string }) {
  const conDatos = campanias.filter((c) => c.cicloAgricola === CICLO_DEMO && c.resumen.lotesConResultado > 0);
  const [elegida, setElegida] = useState<string>();
  const campania = conDatos.find((c) => c.id === (elegida ?? inicial)) ?? conDatos[0];
  const lotes = campania?.resumen.lotes.filter((l) => l.prediccion && l.rindeIndiferencia !== null) ?? [];

  // La escala se redondea al millar para que las marcas del eje sean legibles.
  const minimo = Math.floor((Math.min(...lotes.flatMap((l) => [l.prediccion!.p10, l.rindeIndiferencia!])) - 300) / 1000) * 1000;
  const maximo = Math.ceil((Math.max(...lotes.flatMap((l) => [l.prediccion!.p90, l.rindeIndiferencia!])) + 300) / 1000) * 1000;
  const pos = (v: number) => ((v - minimo) / (maximo - minimo)) * 100;
  const marcas = [0, 0.5, 1].map((t) => minimo + (maximo - minimo) * t);

  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && alCerrar()}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto rounded-2xl p-5 sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="pr-10 text-lg text-titulo">Rinde P10 a P90 por lote</DialogTitle>
          <DialogDescription>Predicciones vigentes, en kg/ha.</DialogDescription>
        </DialogHeader>
        {!campania ? (
          <p>Ninguna campaña activa tiene predicciones vigentes todavía.</p>
        ) : (
          <>
            <div role="group" aria-label="Campaña del gráfico" className="flex flex-wrap gap-2">
              {conDatos.map((c) => (
                <button key={c.id} type="button" aria-pressed={c.id === campania.id} onClick={() => setElegida(c.id)} className={cn("flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm", c.id === campania.id ? "border-texto font-semibold" : "border-borde-control hover:bg-superficie-hundida")}>
                  <Punto color={c.color} />
                  {c.nombre}
                </button>
              ))}
            </div>
            <ul className="flex flex-col gap-4">
              {lotes.map(({ planificacion, prediccion, rindeIndiferencia }) => {
                const nombre = lotePorId(planificacion.loteId).nombre;
                const p = prediccion!;
                return (
                  <li key={planificacion.id} className="flex flex-col gap-1.5">
                    <p className="flex flex-wrap justify-between gap-x-3">
                      <strong>{nombre}</strong>
                      <span className="text-sm tabular-nums">P10 {numero(p.p10)} · <strong>P50 {numero(p.p50)}</strong> · P90 {numero(p.p90)}</span>
                    </p>
                    <div aria-hidden="true" className="relative h-9 rounded-md bg-superficie-hundida">
                      <span className="absolute inset-y-2 rounded" style={{ left: `${pos(p.p10)}%`, width: `${pos(p.p90) - pos(p.p10)}%`, background: campania.color }} />
                      <span className="absolute inset-y-1 w-[3px] -translate-x-1/2 rounded bg-texto" style={{ left: `${pos(p.p50)}%` }} />
                      <span className="absolute inset-y-0 border-l-2 border-dashed border-error-texto" style={{ left: `${pos(rindeIndiferencia!)}%` }} />
                    </div>
                    <p className="text-[13px] text-error-texto">Rinde de indiferencia: {numero(rindeIndiferencia!)} kg/ha</p>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden="true" className="flex justify-between border-t border-divisor pt-1 text-xs tabular-nums text-texto-secundario">
              {marcas.map((m) => <span key={m}>{numero(m)} kg/ha</span>)}
            </div>
            <p className="text-[13px] text-texto-secundario">Barra: rango probable de rinde (P10 a P90). Trazo oscuro: P50. Línea roja punteada: rinde de indiferencia de cada lote (RN15).</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
