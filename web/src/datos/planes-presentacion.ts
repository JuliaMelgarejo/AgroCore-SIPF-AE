/** Textos de cada plan para la landing y la cuenta. Los precios y límites salen de PLANES (PoliticaPlan). */
import type { NombrePlan } from "@/dominio/tipos";

export const ORDEN_PLANES: NombrePlan[] = ["Plano", "Básico", "Profesional", "Empresarial"];

export const RASGOS_PLAN: Record<NombrePlan, string[]> = {
  Plano: ["1 predicción rápida, sin guardar", "Mercado de alquileres: publicar, buscar y consultar", "Sin seguimiento ni soporte"],
  "Básico": ["2 campañas activas y 4 altas por ciclo", "Predicciones guardadas y comparadas", "1 escenario simulado por campaña", "Seguimiento diario con alertas", "Soporte con respuesta en 24 h"],
  Profesional: ["Todo lo de Básico", "Campañas activas sin límite", "5 escenarios por campaña y comparación", "Reportes en PDF"],
  Empresarial: ["Todo lo de Profesional", "Escenarios sin límite", "Hasta 5 usuarios", "Reportes en PDF, CSV y JSON", "Acceso por API"],
};
