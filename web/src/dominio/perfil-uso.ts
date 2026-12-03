/**
 * Cómo trabaja la tierra el productor. Solo personaliza qué se destaca en la interfaz:
 * no habilita ni bloquea nada, y todos pueden usar el mercado de alquileres (CUU19, CUU20, CUU29).
 * TODO(modelo de datos): no figura en datos-cuentas.mmd; con la API se guarda en el Usuario.
 */
export type Interes = "propios" | "alquilaFuera" | "buscaAlquilar" | "ofrece";

export interface PerfilUso {
  intereses: Interes[];
  /** `false` mientras el productor no contestó ni salteó la pregunta inicial. */
  respondido: boolean;
}

export const PERFIL_SIN_RESPONDER: PerfilUso = { intereses: [], respondido: false };

export const OPCIONES_INTERES: { valor: Interes; texto: string; detalle: string }[] = [
  { valor: "propios", texto: "Trabajo campos propios", detalle: "Planifico y sigo mis lotes." },
  { valor: "alquilaFuera", texto: "Alquilo campos por fuera de AgroCore", detalle: "Me los ofrecen por otros medios y quiero evaluarlos o registrarlos." },
  { valor: "buscaAlquilar", texto: "Busco campos para alquilar", detalle: "Quiero ver los avisos publicados y consultar." },
  { valor: "ofrece", texto: "Quiero ofrecer mi campo en alquiler", detalle: "Publico avisos y respondo consultas." },
];

/** El mercado de alquileres pasa al frente para quien alquila o quiere ofrecer su campo. */
export const alquileresDestacados = (p: PerfilUso) => p.intereses.some((i) => i !== "propios");

export const tiene = (p: PerfilUso, i: Interes) => p.intereses.includes(i);
