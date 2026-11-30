import type { DatosDemo } from "@/datos/estado";

/** Una operación confirma los datos nuevos o explica por qué no guardó nada. */
export type Resultado = { ok: true; datos: DatosDemo } | { ok: false; error: string };
