export type NombrePlan = "Plano" | "Básico" | "Profesional" | "Empresarial";
export type Rol = "titular" | "miembro" | "datos" | "modelos";
export type EstadoCampania = "En planificación" | "En curso" | "Finalizada" | "Eliminada";
export type ModoDatos = "normal" | "cargando" | "vacio" | "error";

export interface Campania {
  id: string;
  nombre: string;
  especie: string;
  cicloAgricola: string;
  estado: EstadoCampania;
}

export interface Alerta {
  id: string;
  tipo: string;
  campaniaId: string;
  lote: string;
  detalle: string;
  fecha: string;
  grave: boolean;
}
