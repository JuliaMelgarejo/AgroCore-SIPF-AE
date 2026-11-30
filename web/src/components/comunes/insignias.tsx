import { Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tono = "exito" | "advertencia" | "error" | "info" | "neutro";

const TONOS: Record<Tono, string> = {
  exito: "bg-exito-fondo text-exito-texto",
  advertencia: "bg-advertencia-fondo text-advertencia-texto",
  error: "bg-error-fondo text-error-texto",
  info: "bg-info-fondo text-info-texto",
  neutro: "bg-superficie-hundida text-texto-secundario",
};

export function Insignia({ tono = "neutro", className, children }: { tono?: Tono; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", TONOS[tono], className)}>
      {children}
    </span>
  );
}

export function InsigniaCampania({ estado, congelada }: { estado: string; congelada?: boolean }) {
  if (congelada) {
    return (
      <Insignia tono="advertencia">
        <Snowflake aria-hidden="true" className="size-3" />
        Congelada
      </Insignia>
    );
  }
  const tono: Tono = estado === "En curso" ? "exito" : estado === "En planificación" ? "advertencia" : estado === "Finalizada" ? "info" : "neutro";
  return <Insignia tono={tono}>{estado}</Insignia>;
}
