import Image from "next/image";

/** Encabezado con foto y título en dos colores. Las fotos son ilustrativas (public/fotos/CREDITOS.md). */
export function EncabezadoFoto({
  foto, titulo, resaltado, texto, acciones, volver, children,
}: {
  volver?: React.ReactNode; foto: string; titulo: string; resaltado: string; texto: string; acciones?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <header className="sobre-oscuro relative isolate flex flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-4 text-superficie md:min-h-[340px] md:p-9">
      <Image src={foto} alt="" fill preload sizes="(min-width: 768px) 1200px, 100vw" className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bosque/75 md:bg-transparent md:bg-linear-to-r md:from-bosque/95 md:via-bosque/70 md:to-bosque/10" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-linear-to-t from-bosque/90 to-transparent" />
      {volver && <div className="mb-auto self-start pb-2 md:pb-6">{volver}</div>}
      <h1 className="text-[26px] font-medium leading-tight md:text-5xl">
        {titulo} <strong className="font-bold text-ambar">{resaltado}</strong>
      </h1>
      <p className="mt-1 max-w-[60ch] text-sm text-rocio md:text-[15px]">{texto}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 md:mt-6 md:gap-5">
        {children}
        {acciones && <div className="flex flex-wrap items-center gap-2.5">{acciones}</div>}
      </div>
    </header>
  );
}
