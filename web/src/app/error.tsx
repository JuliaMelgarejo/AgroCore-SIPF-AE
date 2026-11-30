"use client";

/** Falla inesperada de una pantalla: se informa sin anunciar éxito y se puede reintentar. */
import { ErrorEstado } from "@/components/comunes/estados";

export default function ErrorDePantalla({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-5 py-10">
      <h1 className="sr-only">Error</h1>
      <ErrorEstado titulo="No pudimos mostrar esta pantalla" texto="Ocurrió un error inesperado. Volvé a intentar; si se repite, recargá la página." alReintentar={() => retry()} />
    </main>
  );
}
