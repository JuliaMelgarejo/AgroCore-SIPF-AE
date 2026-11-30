"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Diálogo de las pestañas de campaña: título, explicación y contenido con desplazamiento propio. */
export function Ventana({ titulo, descripcion, alCerrar, ancha = false, children }: { titulo: string; descripcion: string; alCerrar: () => void; ancha?: boolean; children: React.ReactNode }) {
  return (
    <Dialog open onOpenChange={(a) => !a && alCerrar()}>
      <DialogContent className={cn("max-h-[92dvh] grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto rounded-2xl p-5 sm:p-6", ancha ? "sm:max-w-3xl" : "sm:max-w-xl")}>
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl">{titulo}</DialogTitle>
          <DialogDescription>{descripcion}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

/** Comparación en columnas (CUU17). La primera columna queda fija al desplazar. */
export function TablaComparacion({ etiqueta, columnas, filas }: { etiqueta: string; columnas: string[]; filas: { dato: string; valores: { texto: string; riesgo?: boolean }[] }[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-divisor" tabIndex={0} role="region" aria-label={etiqueta}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{etiqueta}</caption>
        <thead>
          <tr className="bg-superficie-hundida">
            <th scope="col" className="sticky left-0 bg-superficie-hundida p-3 text-left">Indicador</th>
            {columnas.map((c, i) => <th key={i} scope="col" className="min-w-36 p-3 text-right">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.dato} className="border-t border-divisor">
              <th scope="row" className="sticky left-0 min-w-32 bg-superficie p-3 text-left font-normal text-texto-secundario">{f.dato}</th>
              {f.valores.map((v, i) => <td key={i} className={cn("p-3 text-right", v.riesgo && "font-bold text-error-texto")}>{v.texto}{v.riesgo && <span className="sr-only"> (por debajo de la indiferencia)</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
