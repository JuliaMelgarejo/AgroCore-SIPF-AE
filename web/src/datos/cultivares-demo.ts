/** Cultivares y ensayos ficticios tomados del prototipo. */
import type { Especie } from "./catalogo-demo";

export interface FichaCultivar {
  especie: Especie;
  nombre: string;
  ciclo: string;
  registro: string;
  condicion: string;
  caracteristicas: string;
  ensayos: { localidad: string; ciclo: string; rindeKgHa: number }[];
}

const e = (localidad: string, ciclo: string, rindeKgHa: number) => ({ localidad, ciclo, rindeKgHa });

export const CATALOGO_CULTIVARES: FichaCultivar[] = [
  { especie: "Soja", nombre: "Pampa 46", ciclo: "GM IV corto", registro: "EJ-4601", condicion: "Transgénica · tolerante a glifosato", caracteristicas: "Hábito indeterminado; buena tolerancia a vuelco; resistente a cancro del tallo.", ensayos: [e("Casilda", "2024/25", 3910), e("Firmat", "2024/25", 3780), e("Casilda", "2025/26", 3650)] },
  { especie: "Soja", nombre: "Pampa 52", ciclo: "GM V", registro: "EJ-5202", condicion: "Transgénica · tolerante a glifosato", caracteristicas: "Hábito indeterminado; buen comportamiento en siembras tardías.", ensayos: [e("Arequito", "2025/26", 3540)] },
  { especie: "Soja", nombre: "Pampa 62 STS", ciclo: "GM VI", registro: "EJ-6203", condicion: "Transgénica · STS", caracteristicas: "Pensado para soja de segunda; tolerancia a sulfonilureas.", ensayos: [] },
  { especie: "Maíz", nombre: "Litoral 125", ciclo: "125 días relativos", registro: "EJ-1251", condicion: "Híbrido simple · Bt y RR", caracteristicas: "Alto potencial en ambientes de loma; buena estabilidad.", ensayos: [e("Casilda", "2024/25", 10200), e("Firmat", "2025/26", 9850)] },
  { especie: "Maíz", nombre: "Litoral 118", ciclo: "118 días relativos", registro: "EJ-1182", condicion: "Híbrido simple · Bt", caracteristicas: "Ciclo intermedio para siembras tardías.", ensayos: [e("Arequito", "2025/26", 9400)] },
  { especie: "Trigo", nombre: "Austral 7", ciclo: "Intermedio", registro: "EJ-0707", condicion: "Convencional", caracteristicas: "Calidad panadera grupo 2; buena sanidad de hoja.", ensayos: [e("Casilda", "2025", 4100)] },
  { especie: "Trigo", nombre: "Austral 9", ciclo: "Largo", registro: "EJ-0909", condicion: "Convencional", caracteristicas: "Alto potencial en siembras tempranas.", ensayos: [e("Firmat", "2025", 4350)] },
  { especie: "Girasol", nombre: "Sol 220", ciclo: "Intermedio", registro: "EJ-2200", condicion: "Híbrido · alto oleico", caracteristicas: "Tolerante a imidazolinonas.", ensayos: [e("Venado Tuerto", "2025/26", 2600)] },
];
