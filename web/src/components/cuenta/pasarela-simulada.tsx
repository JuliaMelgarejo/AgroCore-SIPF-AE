"use client";

/**
 * Simula el paso por la pasarela de pagos (CUU03 y CUU07). En el producto real AgroCore redirige a
 * Mercado Pago, que pide los datos de la tarjeta y avisa el resultado por webhook: AgroCore nunca
 * recibe esos datos. Por eso esta pantalla no tiene campos de tarjeta, solo el resultado a simular.
 * No imita la marca ni el aspecto de Mercado Pago.
 */
import { useEffect, useRef } from "react";
import { ArrowLeft, CircleCheck, CircleX, Clock, FlaskConical, LoaderCircle, LockKeyhole } from "lucide-react";
import type { EstadoPago } from "@/adaptadores/pasarela-pago";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const RESULTADOS: { estado: EstadoPago; texto: string; detalle: string; Icono: typeof CircleCheck; clase: string }[] = [
  { estado: "aprobado", texto: "Pago aprobado", detalle: "La tarjeta tenía fondos o límite.", Icono: CircleCheck, clase: "text-exito-texto" },
  { estado: "rechazado", texto: "Pago rechazado", detalle: "Por ejemplo, tarjeta sin fondos o vencida.", Icono: CircleX, clase: "text-error-texto" },
  { estado: "pendiente", texto: "Sin confirmación", detalle: "La pasarela no avisa el resultado todavía.", Icono: Clock, clase: "text-advertencia-texto" },
];

export function RedireccionPago({ texto }: { texto: string }) {
  return (
    <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-fondo p-6 text-center">
      <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-accion" />
      <p className="max-w-[40ch] text-lg font-semibold text-titulo">{texto}</p>
    </div>
  );
}

export function PasarelaSimulada({ importe, concepto, alElegir, alVolver }: { importe: string; concepto: string; alElegir: (e: EstadoPago) => void; alVolver: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const volver = useRef(alVolver);
  useEffect(() => { volver.current = alVolver; });
  useEffect(() => {
    titulo.current?.focus();
    const alTeclear = (e: KeyboardEvent) => { if (e.key === "Escape") volver.current(); };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="t-pasarela" className="fixed inset-0 z-50 overflow-y-auto bg-superficie-hundida">
      <div className="flex items-center justify-between gap-3 border-b border-divisor bg-superficie px-4 py-3 md:px-8">
        <p className="flex items-center gap-2 font-semibold"><LockKeyhole aria-hidden="true" className="size-4.5" />Pasarela de pagos</p>
        <span className="flex items-center gap-1.5 rounded-full border border-dashed border-borde-control px-3 py-1 text-xs font-semibold text-texto-secundario"><FlaskConical aria-hidden="true" className="size-3.5" />Simulación</span>
      </div>

      <main className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-8 md:py-12">
        <div>
          <p className="text-sm text-texto-secundario">{concepto}</p>
          <h1 ref={titulo} tabIndex={-1} id="t-pasarela" className="text-4xl font-bold tabular-nums text-titulo outline-none">{importe}</h1>
        </div>

        <p className="rounded-2xl bg-info-fondo p-4 text-sm text-info-texto">
          En el producto real, esta pantalla es de Mercado Pago: ahí elegís tarjeta de crédito, de débito u otro medio y cargás sus datos. AgroCore no los recibe; solo se entera del resultado.
        </p>

        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 font-semibold">Elegí qué responde la pasarela</legend>
          {RESULTADOS.map((r) => (
            <button key={r.estado} type="button" onClick={() => alElegir(r.estado)} className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border border-borde-control bg-superficie px-4 py-3 text-left shadow-sm hover:border-accion">
              <r.Icono aria-hidden="true" className={cn("size-6 shrink-0", r.clase)} />
              <span><span className="block font-semibold">{r.texto}</span><span className="block text-[13px] text-texto-secundario">{r.detalle}</span></span>
            </button>
          ))}
        </fieldset>

        <Button variant="ghost" className="self-start" onClick={alVolver}><ArrowLeft aria-hidden="true" />Volver a AgroCore sin pagar</Button>
      </main>
    </div>
  );
}
