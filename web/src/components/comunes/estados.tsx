"use client";

/** Estados comunes de pantalla (docs/prototipo/Estados.dc.html, *t1 a *t5 y RN22). */
import { useState } from "react";
import { LoaderCircle, Lock, ShieldCheck, Snowflake, Sprout, TriangleAlert, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function Cargando({ texto = "Cargando datos…", filas = 3 }: { texto?: string; filas?: number }) {
  return (
    <section aria-busy="true" aria-label={texto} className="flex flex-col gap-3">
      <p role="status" className="flex items-center gap-2 text-sm text-texto-secundario">
        <LoaderCircle aria-hidden="true" className="size-4.5 animate-spin text-accion" />
        {texto}
      </p>
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex items-center gap-3.5 rounded-xl border border-divisor bg-superficie p-4">
          <Skeleton className="size-11 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-3/5" />
            <Skeleton className="h-2.5 w-2/5" />
          </div>
          <Skeleton className="h-7 w-20 shrink-0" />
        </div>
      ))}
    </section>
  );
}

function Aviso({ Icono, titulo, texto, clase, claseIcono, rol, children }: { Icono: LucideIcon; titulo: string; texto: string; clase: string; claseIcono: string; rol?: "alert"; children?: React.ReactNode }) {
  return (
    <section role={rol} aria-label={titulo} className={cn("flex flex-wrap items-start gap-4 rounded-xl p-5", clase)}>
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full bg-superficie", claseIcono)}>
        <Icono aria-hidden="true" className="size-5.5" strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
        <h2 className="text-lg">{titulo}</h2>
        <p className="max-w-[65ch]">{texto}</p>
        {children && <div className="mt-2 flex flex-wrap gap-2.5">{children}</div>}
      </div>
    </section>
  );
}

export function ErrorEstado({ titulo, texto, alReintentar }: { titulo: string; texto: string; alReintentar: () => void }) {
  return (
    <Aviso rol="alert" Icono={TriangleAlert} titulo={titulo} texto={texto} clase="bg-error-fondo" claseIcono="text-error-texto">
      <Button variant="default" className="bg-error-texto hover:bg-error-texto/90" onClick={alReintentar}>
        Reintentar
      </Button>
    </Aviso>
  );
}

const LIMITES = {
  limite: { Icono: Lock, clase: "bg-advertencia-fondo", claseIcono: "text-advertencia-texto" },
  permiso: { Icono: ShieldCheck, clase: "bg-info-fondo", claseIcono: "text-info-texto" },
  congelada: { Icono: Snowflake, clase: "bg-info-fondo", claseIcono: "text-info-texto" },
};

/** Límite del plan (*t5), sin permiso (*t2) o campaña congelada (RN22). */
export function Limite({ tipo, titulo, texto, children }: { tipo: keyof typeof LIMITES; titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <Aviso titulo={titulo} texto={texto} {...LIMITES[tipo]}>
      {children}
    </Aviso>
  );
}

export function Vacio({ titulo, texto, Icono = Sprout, children }: { titulo: string; texto: string; Icono?: LucideIcon; children?: React.ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-borde-control bg-superficie px-5 py-8 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-exito-fondo text-exito-texto">
        <Icono aria-hidden="true" className="size-7" strokeWidth={1.6} />
      </span>
      <h2 className="text-xl">{titulo}</h2>
      <p className="max-w-[52ch] text-texto-secundario">{texto}</p>
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2.5">{children}</div>}
    </section>
  );
}

/** Confirmación con consecuencias (*t3). Cancelar no guarda nada. */
export function Confirmacion({
  abierto, alCerrar, titulo, consecuencias, textoAccion, irreversible = false, destructiva = false, alConfirmar,
}: {
  abierto: boolean; alCerrar: () => void; titulo: string; consecuencias: string[]; textoAccion: string;
  irreversible?: boolean; destructiva?: boolean; alConfirmar: () => void;
}) {
  const [entendido, setEntendido] = useState(false);
  const cerrar = () => {
    setEntendido(false);
    alCerrar();
  };
  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && cerrar()}>
      <DialogContent className="gap-4 rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">{titulo}</DialogTitle>
          <DialogDescription className="sr-only">Revisá las consecuencias antes de confirmar.</DialogDescription>
        </DialogHeader>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {consecuencias.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        {irreversible && (
          <label className="flex min-h-11 items-center gap-2.5">
            <input type="checkbox" checked={entendido} onChange={(e) => setEntendido(e.target.checked)} className="size-5 accent-accion" />
            Entiendo que no se puede deshacer
          </label>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={cerrar}>Cancelar</Button>
          <Button
            className={destructiva ? "bg-error-texto hover:bg-error-texto/90" : undefined}
            disabled={irreversible && !entendido}
            onClick={() => {
              alConfirmar();
              cerrar();
            }}
          >
            {textoAccion}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
