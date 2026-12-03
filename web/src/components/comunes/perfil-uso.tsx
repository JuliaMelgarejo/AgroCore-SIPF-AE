"use client";

/** Pregunta inicial y edición del perfil de uso: decide qué se destaca, nunca qué se permite. */
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Button } from "@/components/ui/button";
import { OPCIONES_INTERES, type Interes } from "@/dominio/perfil-uso";
import { servicioDefinirPerfilUso } from "@/servicios/cuenta";
import { cn } from "@/lib/utils";

export function SelectorIntereses({ elegidos, alCambiar }: { elegidos: Interes[]; alCambiar: (i: Interes[]) => void }) {
  return (
    <fieldset className="grid min-w-0 gap-2.5 sm:grid-cols-2">
      <legend className="sr-only">Cómo trabajás la tierra (podés elegir más de una opción)</legend>
      {OPCIONES_INTERES.map((o) => {
        const marcado = elegidos.includes(o.valor);
        return (
          <label key={o.valor} className={cn("flex min-h-16 cursor-pointer items-start gap-3 rounded-2xl border p-3.5 has-focus-visible:outline-3 has-focus-visible:outline-accion", marcado ? "border-accion bg-exito-fondo" : "border-borde-control bg-superficie hover:bg-superficie-hundida")}>
            <input type="checkbox" className="sr-only" checked={marcado} onChange={() => alCambiar(marcado ? elegidos.filter((x) => x !== o.valor) : [...elegidos, o.valor])} />
            <span aria-hidden="true" className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2", marcado ? "border-accion bg-accion text-superficie" : "border-borde-control bg-superficie")}>
              {marcado && <Check className="size-3.5" strokeWidth={3} />}
            </span>
            <span className="flex flex-col">
              <span className="font-semibold">{o.texto}</span>
              <span className="text-[13px] text-texto-secundario">{o.detalle}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

/** Aparece en Inicio hasta que el productor contesta o la saltea. */
export function PreguntaPerfil() {
  const { datos, guardar } = useDatos();
  const [elegidos, setElegidos] = useState<Interes[]>([]);
  if (datos.perfilUso.respondido) return null;

  return (
    <section aria-labelledby="t-perfil" className="flex flex-col gap-4 rounded-3xl border-2 border-ambar bg-superficie p-5 shadow-md md:p-6">
      <div>
        <h2 id="t-perfil" className="text-xl text-titulo">¿Cómo trabajás la tierra?</h2>
        <p className="text-texto-secundario">Elegí todas las opciones que correspondan y te mostramos primero lo que más usás. Podés cambiarlo cuando quieras en Cuenta y plan, Perfil.</p>
      </div>
      <SelectorIntereses elegidos={elegidos} alCambiar={setElegidos} />
      <div className="flex flex-wrap gap-2.5">
        <Button disabled={elegidos.length === 0} onClick={() => { guardar(servicioDefinirPerfilUso.guardar(datos, elegidos)); toast.success("Listo: ajustamos lo que ves primero."); }}>Guardar</Button>
        <Button variant="outline" onClick={() => guardar(servicioDefinirPerfilUso.saltear(datos))}>Ahora no</Button>
      </div>
    </section>
  );
}
