import { Construction } from "lucide-react";

/** Marcador de las pantallas que todavía no se portaron del prototipo. */
export function PantallaPendiente({ titulo, casos, archivo }: { titulo: string; casos: string; archivo: string }) {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="pr-14 text-[28px] leading-tight text-titulo">{titulo}</h1>
      <section className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-borde-control bg-superficie p-6">
        <Construction aria-hidden="true" className="size-6 text-texto-secundario" />
        <p className="font-semibold">Pantalla en construcción</p>
        <p className="max-w-[65ch] text-texto-secundario">
          {casos}. Referencia: docs/prototipo/{archivo}.
        </p>
      </section>
    </div>
  );
}
