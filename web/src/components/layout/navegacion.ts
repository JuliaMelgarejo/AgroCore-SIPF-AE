import { House, Map, Sprout, UserRound, Zap, type LucideIcon } from "lucide-react";

export interface Destino {
  href: string;
  texto: string;
  Icono: LucideIcon;
  /** Prefijos de ruta que mantienen marcado el destino. Los alquileres cuelgan de Inicio. */
  incluye: string[];
}

export const INICIO: Destino = { href: "/inicio", texto: "Inicio", Icono: House, incluye: ["/inicio", "/campanias", "/alquileres", "/avisos"] };
export const CAMPOS: Destino = { href: "/campos", texto: "Campos", Icono: Map, incluye: ["/campos"] };
export const CULTIVARES: Destino = { href: "/cultivares", texto: "Cultivares", Icono: Sprout, incluye: ["/cultivares"] };
export const RAPIDA: Destino = { href: "/prediccion-rapida", texto: "Predicción rápida", Icono: Zap, incluye: ["/prediccion-rapida"] };
export const CUENTA: Destino = { href: "/cuenta", texto: "Cuenta y plan", Icono: UserRound, incluye: ["/cuenta"] };

export const estaActivo = (ruta: string, destino: Destino) =>
  destino.incluye.some((p) => ruta === p || ruta.startsWith(`${p}/`));
