import Image from "next/image";

/** Encabezado con foto y título en dos colores. Las fotos son ilustrativas (public/fotos/CREDITOS.md). */
export function EncabezadoFoto({
  foto, titulo, resaltado, texto, acciones, volver, children,
}: {
  volver?: React.ReactNode; foto: string; titulo: string; resaltado: string; texto: string; acciones?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <header className="sobre-oscuro relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-5 text-superficie md:min-h-[340px] md:p-9">
      <Image src={foto} alt="" fill priority sizes="(min-width: 768px) 1200px, 100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-bosque/95 via-bosque/70 to-bosque/10" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-bosque/90 to-transparent" />
      {volver && <div className="mb-auto self-start pb-6">{volver}</div>}
      <h1 className="text-4xl font-medium leading-tight md:text-5xl">
        {titulo} <strong className="font-bold text-ambar">{resaltado}</strong>
      </h1>
      <p className="mt-1 max-w-[60ch] text-rocio">{texto}</p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
        {children}
        {acciones && <div className="flex flex-wrap items-center gap-2.5">{acciones}</div>}
      </div>
    </header>
  );
}
