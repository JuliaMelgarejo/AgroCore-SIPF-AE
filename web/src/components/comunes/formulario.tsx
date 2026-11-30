/** Controles de formulario con etiqueta visible y 44 px de alto. */
import { CircleAlert, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const control = "min-h-12 w-full rounded-lg border border-borde-control bg-superficie px-3 text-sm font-normal disabled:bg-superficie-hundida disabled:text-texto-secundario";
const etiquetaClase = "flex min-w-0 flex-col gap-1.5 text-sm font-semibold";

export function Entrada({ etiqueta, ayuda, error, className, ...props }: React.ComponentProps<"input"> & { etiqueta: string; ayuda?: string; error?: string }) {
  return (
    <label className={cn(etiquetaClase, className)}>
      {etiqueta}
      <input {...props} aria-invalid={error ? true : undefined} className={cn(control, error && "border-error-texto")} />
      {error ? <span className="text-xs font-normal text-error-texto">{error}</span> : ayuda && <span className="text-xs font-normal text-texto-secundario">{ayuda}</span>}
    </label>
  );
}

export function Seleccion({ etiqueta, opciones, className, ...props }: React.ComponentProps<"select"> & { etiqueta: string; opciones: { valor: string; texto: string }[] }) {
  return (
    <label className={cn(etiquetaClase, className)}>
      {etiqueta}
      <select {...props} className={control}>
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
      </select>
    </label>
  );
}

export function Mensaje({ tono, children }: { tono: "error" | "advertencia" | "info" | "exito"; children: React.ReactNode }) {
  const clases = { error: "bg-error-fondo text-error-texto", advertencia: "bg-advertencia-fondo text-advertencia-texto", info: "bg-info-fondo text-info-texto", exito: "bg-exito-fondo text-exito-texto" };
  const Icono = tono === "error" || tono === "advertencia" ? CircleAlert : Info;
  return (
    <p role={tono === "error" ? "alert" : "status"} className={cn("flex items-start gap-2 rounded-xl px-3.5 py-3 text-sm", clases[tono])}>
      <Icono aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export const tarjetaClase = "rounded-3xl bg-superficie p-5 shadow-md md:p-6";
