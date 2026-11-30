/** Landing pública (docs/prototipo/Landing.dc.html). */
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Marca } from "@/components/comunes/marca";
import { Button } from "@/components/ui/button";
import { AVISOS_DEMO } from "@/datos/demo";
import { ORDEN_PLANES, RASGOS_PLAN } from "@/datos/planes-presentacion";
import { PLANES } from "@/dominio/politica-plan";
import { cn } from "@/lib/utils";
import { TarjetasPortada } from "./tarjetas-portada";

const SECCIONES = [
  { href: "#que-hace", texto: "Qué hace" },
  { href: "#como-funciona", texto: "Cómo funciona" },
  { href: "#alquileres", texto: "Alquileres" },
  { href: "#planes", texto: "Planes" },
];

const PRESTACIONES = [
  { foto: "/fotos/trigo-atardecer.jpg", titulo: "Sabé cuánto podés ganar", texto: "Rango probable de rinde (P10, P50 y P90) y margen bruto por lote, con tus costos y el clima y el suelo de cada uno.", ancho: "lg:col-span-3" },
  { foto: "/fotos/maiz.jpg", titulo: "Probá antes de decidir", texto: "Cambiá precio, costos o alquiler y mirá cómo se mueven el margen y el rinde que cubre los costos.", ancho: "lg:col-span-2" },
  { foto: "/fotos/soja.jpg", titulo: "Enterate a tiempo", texto: "Seguimiento diario: lluvia frente a la normal, etapa del cultivo y alertas de helada, calor, sequía o precio.", ancho: "lg:col-span-2" },
  { foto: "/fotos/cosecha.jpg", titulo: "Alquilá con números", texto: "Evaluá un campo publicado lote por lote, con su suelo y tu margen esperado, antes de consultar.", ancho: "lg:col-span-3" },
];

const PASOS = [
  { titulo: "Dibujá tus lotes", texto: "Marcá el establecimiento y sus lotes sobre el mapa satelital. El suelo sale de las cartas del INTA." },
  { titulo: "Cargá la campaña", texto: "Elegí especie, cultivar, fecha y densidad, y sumá tus costos y el precio de venta." },
  { titulo: "Decidí y seguí", texto: "Recibí la predicción, simulá escenarios y seguí cada lote con alertas hasta la cosecha." },
];

const FOTOS_AVISOS = ["/fotos/maiz.jpg", "/fotos/soja.jpg", "/fotos/cosecha.jpg", "/fotos/trigo-atardecer.jpg"];
const REGISTRO = "/acceso?modo=registro";
const pildoraClara = "rounded-full border-superficie/60 bg-bosque/40 text-superficie hover:bg-bosque hover:text-superficie";
const pildoraArena = "rounded-full bg-ambar px-6 font-semibold text-texto hover:bg-ambar/90";
const tituloSeccion = "text-3xl font-medium leading-tight text-titulo md:text-4xl";

export function Landing() {
  const avisos = AVISOS_DEMO.slice(0, 4);
  return (
    <div className="flex flex-col">
      <a href="#que-hace" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-superficie focus:px-4 focus:py-3">Saltar al contenido</a>

      <div className="sobre-oscuro relative isolate flex min-h-[92dvh] flex-col overflow-hidden bg-bosque text-superficie">
        <Image src="/fotos/soja.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-bosque via-bosque/75 to-bosque/20" />
        <header className="mx-auto flex w-full max-w-contenido items-center gap-4 px-4 py-4 md:px-6">
          <span className="flex items-center gap-2.5 text-lg font-bold"><Marca />AgroCore</span>
          <nav aria-label="Secciones" className="mx-auto hidden items-center gap-1 lg:flex">
            {SECCIONES.map((s) => <a key={s.href} href={s.href} className="flex min-h-11 items-center rounded-full px-4 text-sm hover:bg-bosque-suave">{s.texto}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button asChild variant="outline" className={cn(pildoraClara, "hidden sm:inline-flex")}><Link href={REGISTRO}>Crear cuenta</Link></Button>
            <Button asChild className={pildoraArena}><Link href="/acceso">Iniciar sesión</Link></Button>
          </div>
        </header>
        <section aria-labelledby="t-portada" className="mx-auto grid w-full max-w-contenido flex-1 items-center gap-10 px-4 pb-12 pt-6 md:px-6 lg:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col gap-6">
            <h1 id="t-portada" className="text-4xl font-medium leading-[1.08] md:text-6xl">
              Decidí cada lote con números <strong className="font-bold text-ambar">antes de sembrar.</strong>
            </h1>
            <p className="max-w-[54ch] text-lg text-rocio">Rinde y margen probables por lote, escenarios de precio y costo, alertas diarias del clima y el mercado, y campos en alquiler evaluados lote por lote.</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className={pildoraArena}><Link href={REGISTRO}>Empezar gratis</Link></Button>
              <Button asChild size="lg" variant="outline" className={pildoraClara}><Link href="/acceso">Ya tengo cuenta</Link></Button>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end"><TarjetasPortada /></div>
        </section>
      </div>

      <main>
        <section id="que-hace" aria-labelledby="t-que" className="mx-auto flex w-full max-w-contenido flex-col gap-8 px-4 py-16 md:px-6 md:py-24">
          <h2 id="t-que" className={cn(tituloSeccion, "max-w-[22ch]")}>Todo lo que necesitás para <strong className="font-bold">decidir la campaña</strong></h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PRESTACIONES.map((p) => (
              <li key={p.titulo} className={cn("sobre-oscuro relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-6 text-superficie shadow-md", p.ancho)}>
                <Image src={p.foto} alt="" fill sizes="(min-width: 1024px) 700px, (min-width: 640px) 50vw, 100vw" className="-z-20 object-cover" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque from-15% via-bosque/60 via-50% to-transparent" />
                <h3 className="text-2xl font-semibold">{p.titulo}</h3>
                <p className="mt-1.5 max-w-[48ch] text-rocio">{p.texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="como-funciona" aria-labelledby="t-como" className="bg-superficie">
          <div className="mx-auto flex w-full max-w-contenido flex-col gap-10 px-4 py-16 md:px-6 md:py-24">
            <h2 id="t-como" className={tituloSeccion}>Tres pasos, <strong className="font-bold">del mapa al margen</strong></h2>
            <ol className="grid gap-8 md:grid-cols-3">
              {PASOS.map((p, i) => (
                <li key={p.titulo} className="flex flex-col gap-2 border-t-2 border-divisor pt-5">
                  <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-accion text-lg font-bold text-superficie">{i + 1}</span>
                  <h3 className="mt-2 text-xl font-semibold text-titulo">{p.titulo}</h3>
                  <p className="text-texto-secundario">{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="alquileres" aria-labelledby="t-alquileres" className="mx-auto flex w-full max-w-contenido flex-col gap-8 px-4 py-16 md:px-6 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="flex flex-col gap-2">
              <h2 id="t-alquileres" className={tituloSeccion}>Campos <strong className="font-bold">en alquiler</strong></h2>
              <p className="max-w-[60ch] text-texto-secundario">Publicar y consultar es gratis. La ubicación exacta y el contacto se comparten cuando quien publicó acepta tu consulta.</p>
            </div>
            <Button asChild size="lg" className="rounded-full px-6"><Link href="/acceso">Ingresá para ver los avisos</Link></Button>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {avisos.map((a, i) => (
              <li key={a.id} className="flex flex-col overflow-hidden rounded-3xl bg-superficie shadow-md">
                <span className="relative block h-40"><Image src={FOTOS_AVISOS[i]} alt="" fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="object-cover" /></span>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <h3 className="font-semibold leading-snug text-titulo">{a.titulo}</h3>
                  <p className="text-[13px] text-texto-secundario">{a.zona}</p>
                  <p className="mt-auto pt-2 text-sm"><strong className="tabular-nums">{a.superficieUtilHa} ha útiles</strong> · {a.precio} {a.unidad}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-texto-secundario">Avisos de ejemplo. Las fotos son ilustrativas.</p>
        </section>

        <section id="planes" aria-labelledby="t-planes" className="sobre-oscuro bg-bosque text-superficie">
          <div className="mx-auto flex w-full max-w-contenido flex-col gap-8 px-4 py-16 md:px-6 md:py-24">
            <h2 id="t-planes" className="max-w-[24ch] text-3xl font-medium leading-tight md:text-4xl">Empezá gratis y <strong className="font-bold text-ambar">crecé cuando lo necesites</strong></h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ORDEN_PLANES.map((nombre) => (
                <li key={nombre} className="flex flex-col gap-4 rounded-3xl bg-bosque-suave p-6">
                  <div>
                    <h3 className="text-lg font-semibold">{nombre}</h3>
                    <p><span className="text-3xl font-bold tabular-nums text-ambar">{PLANES[nombre].precioMensualUsd ? `USD ${PLANES[nombre].precioMensualUsd}` : "Gratis"}</span> <span className="text-sm text-rocio">{PLANES[nombre].precioMensualUsd ? "por mes" : "sin tarjeta"}</span></p>
                  </div>
                  <ul className="flex flex-1 flex-col gap-2 text-sm">
                    {RASGOS_PLAN[nombre].map((r) => <li key={r} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ambar" />{r}</li>)}
                  </ul>
                  {/* Todas las cuentas nacen en Plano (CUU02); el plan pago se contrata después (CUU07). */}
                  <Button asChild variant="outline" className={nombre === "Plano" ? cn(pildoraArena, "border-0") : pildoraClara}><Link href={REGISTRO}>{nombre === "Plano" ? "Empezar gratis" : `Elegir ${nombre}`}</Link></Button>
                </li>
              ))}
            </ul>
            <p className="max-w-[75ch] text-sm text-rocio">Precios mensuales en dólares, sin impuestos. La cuenta empieza en el plan Plano; el plan pago se contrata desde la cuenta, se paga con Mercado Pago y se puede cancelar cuando quieras.</p>
          </div>
        </section>
      </main>

      <footer className="bg-superficie">
        <div className="mx-auto flex w-full max-w-contenido flex-wrap items-center justify-between gap-4 px-4 py-8 md:px-6">
          <p className="flex items-center gap-2.5 font-bold text-titulo"><Marca />AgroCore <span className="font-normal text-texto-secundario">SIPF-AE · Rosario, Santa Fe</span></p>
          <p className="text-sm text-texto-secundario">contacto@agrocore.ar</p>
          <p className="w-full text-[13px] text-texto-secundario">Las predicciones ayudan a decidir; no reemplazan el asesoramiento agronómico. Las fotos son ilustrativas.</p>
        </div>
      </footer>
    </div>
  );
}
