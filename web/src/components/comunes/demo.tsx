/** Controles que solo existen para revisar el prototipo. No son parte del producto. */
export const HAY_DEMO = process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_DEMO === "true";

export function ControlDemo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  if (!HAY_DEMO) return null;
  return (
    <fieldset className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-dashed border-borde-control p-3">
      <legend className="px-1 text-xs font-semibold text-texto-secundario">Demo: {titulo}</legend>
      {children}
    </fieldset>
  );
}
