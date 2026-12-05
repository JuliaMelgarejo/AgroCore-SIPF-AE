"use client";

/** Ayuda breve junto a un término del dominio. El área táctil llega a 44 px sin agrandar el ícono. */
import { CircleQuestionMark } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { GLOSARIO, terminoDe, type Termino } from "@/datos/glosario";
import { cn } from "@/lib/utils";

export function Ayuda({ termino, className }: { termino: Termino; className?: string }) {
  const { titulo, texto } = GLOSARIO[termino];
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Qué es: ${titulo}`}
        className={cn("relative ml-1 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full align-[-0.2em] opacity-75 after:absolute after:-inset-3 hover:opacity-100", className)}
      >
        <CircleQuestionMark aria-hidden="true" className="size-4" strokeWidth={2} />
      </PopoverTrigger>
      <PopoverContent side="top" className="gap-1.5 rounded-xl p-3.5 text-left text-texto shadow-flotante">
        <p className="font-semibold text-titulo">{titulo}</p>
        <p className="text-sm font-normal leading-relaxed">{texto}</p>
      </PopoverContent>
    </Popover>
  );
}

/** Un rótulo de texto con su ayuda, si el término está en el glosario. */
export function ConAyuda({ rotulo }: { rotulo: string }) {
  const termino = terminoDe(rotulo);
  return <>{rotulo}{termino && <Ayuda termino={termino} />}</>;
}
