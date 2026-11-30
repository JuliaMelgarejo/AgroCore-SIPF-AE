"use client";

/** Ejemplo de resultado sobre la foto de portada. Entra una sola vez y respeta «reducir movimiento». */
import { TriangleAlert } from "lucide-react";
import { MotionConfig, motion } from "motion/react";

const aparecer = (demora: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: demora, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
});

export function TarjetasPortada() {
  return (
    <MotionConfig reducedMotion="user">
      <figure className="flex w-full max-w-sm flex-col gap-3">
        <motion.div {...aparecer(0.3)} className="flex flex-col gap-2.5 rounded-3xl bg-superficie p-5 text-texto shadow-flotante">
          <p className="text-sm text-texto-secundario">Lote El Bajo · soja</p>
          <p className="text-4xl font-bold tabular-nums">3.600 <span className="text-base font-normal">kg/ha</span></p>
          <div aria-hidden="true" className="relative h-3 rounded-full bg-superficie-hundida">
            <motion.span className="absolute inset-y-0 left-[18%] rounded-full bg-accion" initial={{ width: "0%" }} animate={{ width: "62%" }} transition={{ delay: 0.8, duration: 0.9, ease: "easeOut" }} />
          </div>
          <p className="text-[13px] text-texto-secundario">Rango probable: 2.900 a 4.200 kg/ha</p>
        </motion.div>
        <motion.div {...aparecer(0.6)} className="ml-8 flex flex-col gap-0.5 rounded-3xl bg-bosque p-5 text-superficie shadow-flotante">
          <p className="text-sm text-rocio">Margen bruto, valor central</p>
          <p className="text-3xl font-bold tabular-nums text-ambar">USD 530/ha</p>
        </motion.div>
        <motion.p {...aparecer(0.9)} className="mr-6 flex items-center gap-2.5 rounded-full bg-superficie px-4 py-3 text-sm font-semibold text-texto shadow-flotante">
          <TriangleAlert aria-hidden="true" className="size-4.5 shrink-0 text-error-texto" />
          Alerta: déficit hídrico en Ruta 33
        </motion.p>
        <figcaption className="text-[13px] text-rocio">Valores de ejemplo.</figcaption>
      </figure>
    </MotionConfig>
  );
}
