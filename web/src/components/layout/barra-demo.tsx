"use client";

import { useRouter } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { useSesion } from "@/components/comunes/sesion";
import type { ModoDatos, NombrePlan, Rol } from "@/dominio/tipos";

const PLANES: [NombrePlan, string][] = [["Plano", "Plano"], ["Básico", "Básico"], ["Profesional", "Profesional"], ["Empresarial", "Empresarial"]];
const ROLES: [Rol, string][] = [["titular", "Titular"], ["miembro", "Miembro"], ["datos", "Adm. de datos"], ["modelos", "Resp. de modelos"]];
const MODOS: [ModoDatos, string][] = [["normal", "Normales"], ["cargando", "Cargando"], ["vacio", "Sin registros"], ["error", "Error de conexión"]];

function Selector<T extends string>({ etiqueta, valor, opciones, alCambiar }: { etiqueta: string; valor: T; opciones: [T, string][]; alCambiar: (v: T) => void }) {
  return (
    <label className="flex items-center gap-1.5">
      {etiqueta}
      <select value={valor} onChange={(e) => alCambiar(e.target.value as T)} className="min-h-11 rounded-md border border-borde-control bg-superficie px-2">
        {opciones.map(([v, texto]) => (
          <option key={v} value={v}>{texto}</option>
        ))}
      </select>
    </label>
  );
}

/** Herramienta para revisar estados y planes. No es parte del producto. */
export function BarraDemo() {
  const { plan, rol, modo, cambiar } = useSesion();
  const router = useRouter();

  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DEMO !== "true") return null;

  return (
    <details className="fixed bottom-20 right-3 z-40 flex max-w-[calc(100vw-1.5rem)] flex-col-reverse rounded-xl border border-dashed border-borde-control bg-superficie text-[13px] shadow-flotante md:bottom-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-texto-secundario">
        <FlaskConical aria-hidden="true" className="size-4" />
        <span className="font-bold">Demo</span>
        <span className="sr-only">{plan} · {ROLES.find(([v]) => v === rol)?.[1]} · {MODOS.find(([v]) => v === modo)?.[1]}</span>
      </summary>
      <div className="flex flex-col items-end gap-2 p-3">
        <Selector etiqueta="Plan" valor={plan} opciones={PLANES} alCambiar={(v) => cambiar({ plan: v })} />
        <Selector
          etiqueta="Rol"
          valor={rol}
          opciones={ROLES}
          alCambiar={(v) => {
            cambiar({ rol: v });
            router.push(v === "datos" || v === "modelos" ? "/consola" : "/inicio");
          }}
        />
        <Selector etiqueta="Datos" valor={modo} opciones={MODOS} alCambiar={(v) => cambiar({ modo: v })} />
      </div>
    </details>
  );
}
