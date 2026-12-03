import { House, LandPlot, Map, Sprout, UserRound, Zap, type LucideIcon } from "lucide-react";
import { alquileresDestacados, type PerfilUso } from "@/dominio/perfil-uso";

export interface Destino {
  href: string;
  texto: string;
  Icono: LucideIcon;
  /** Prefijos de ruta que mantienen marcado el destino. */
  incluye: string[];
}

export const INICIO: Destino = { href: "/inicio", texto: "Inicio", Icono: House, incluye: ["/inicio", "/campanias"] };
export const ALQUILERES: Destino = { href: "/alquileres", texto: "Alquileres", Icono: LandPlot, incluye: ["/alquileres", "/avisos"] };
export const CAMPOS: Destino = { href: "/campos", texto: "Campos", Icono: Map, incluye: ["/campos"] };
export const CULTIVARES: Destino = { href: "/cultivares", texto: "Cultivares", Icono: Sprout, incluye: ["/cultivares"] };
export const RAPIDA: Destino = { href: "/prediccion-rapida", texto: "Predicción rápida", Icono: Zap, incluye: ["/prediccion-rapida"] };
export const CUENTA: Destino = { href: "/cuenta", texto: "Cuenta y plan", Icono: UserRound, incluye: ["/cuenta"] };

/** Orden del menú: quien alquila u ofrece su campo ve Alquileres segundo; los demás, después de Cultivares. */
export function destinosPrincipales(perfil: PerfilUso, conPrediccionRapida: boolean): Destino[] {
  const rapida = conPrediccionRapida ? [RAPIDA] : [];
  return alquileresDestacados(perfil)
    ? [INICIO, ALQUILERES, CAMPOS, CULTIVARES, ...rapida, CUENTA]
    : [INICIO, CAMPOS, CULTIVARES, ALQUILERES, ...rapida, CUENTA];
}

/** En el celular entran tres pestañas; el resto va en «Más». */
export function pestaniasMoviles(perfil: PerfilUso, conPrediccionRapida: boolean) {
  const rapida = conPrediccionRapida ? [RAPIDA] : [];
  return alquileresDestacados(perfil)
    ? { visibles: [INICIO, ALQUILERES, CAMPOS], enMas: [CULTIVARES, ...rapida, CUENTA] }
    : { visibles: [INICIO, CAMPOS, CULTIVARES], enMas: [ALQUILERES, ...rapida, CUENTA] };
}

export const estaActivo = (ruta: string, destino: Destino) =>
  destino.incluye.some((p) => ruta === p || ruta.startsWith(`${p}/`));
