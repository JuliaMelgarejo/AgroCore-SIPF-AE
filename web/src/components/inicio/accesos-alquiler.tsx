"use client";

/** Accesos a alquileres según el perfil de uso. Quien solo trabaja campos propios recibe una sugerencia que puede cerrar. */
import { useState } from "react";
import Link from "next/link";
import { LandPlot, MessageSquare, Plus, Search, X } from "lucide-react";
import { useDatos } from "@/components/comunes/datos";
import { Button } from "@/components/ui/button";
import { alquileresDestacados, tiene } from "@/dominio/perfil-uso";

export function AccesosAlquiler() {
  const { datos } = useDatos();
  const [cerrada, setCerrada] = useState(false);
  const perfil = datos.perfilUso;
  if (!perfil.respondido) return null;

  if (!alquileresDestacados(perfil)) {
    if (cerrada) return null;
    return (
      <aside aria-label="Sugerencia" className="flex flex-wrap items-center gap-3 rounded-2xl bg-superficie px-4 py-3 shadow-sm">
        <LandPlot aria-hidden="true" className="size-5 shrink-0 text-accion" />
        <p className="min-w-0 flex-1 basis-56 text-sm">¿Pensás sumar hectáreas o alquilar un campo que no usás? En Alquileres hay avisos de la zona.</p>
        <Button asChild variant="outline" size="sm"><Link href="/alquileres">Ver alquileres</Link></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Cerrar la sugerencia" onClick={() => setCerrada(true)}><X aria-hidden="true" /></Button>
      </aside>
    );
  }

  const pendientes = datos.consultas.filter((q) => q.estado === "pendiente").length;
  const publicados = datos.misAvisos.filter((a) => a.estado === "Publicado").length;
  const acciones = [
    ...(tiene(perfil, "buscaAlquilar") ? [{ href: "/alquileres", texto: `Ver campos en alquiler (${datos.avisos.length})`, Icono: Search, principal: true }] : []),
    ...(tiene(perfil, "ofrece") ? [publicados > 0
      ? { href: "/avisos?tab=recibidas", texto: pendientes > 0 ? `Consultas por responder (${pendientes})` : "Mis avisos y consultas", Icono: MessageSquare, principal: pendientes > 0 }
      : { href: "/avisos?tab=publicar", texto: "Publicar mi campo", Icono: Plus, principal: !tiene(perfil, "buscaAlquilar") }] : []),
    ...(tiene(perfil, "alquilaFuera") ? [{ href: "/alquileres/evaluar", texto: "Evaluar un campo que te ofrecieron", Icono: LandPlot, principal: false }] : []),
  ];

  return (
    <section aria-labelledby="t-accesos-alquiler" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-superficie px-4 py-3.5 shadow-sm md:px-5">
      <h2 id="t-accesos-alquiler" className="flex items-center gap-2 text-base text-titulo"><LandPlot aria-hidden="true" className="size-5 text-accion" />Alquileres</h2>
      <div className="flex flex-wrap gap-2">
        {acciones.map((a) => (
          <Button key={a.href} asChild variant={a.principal ? "default" : "outline"}><Link href={a.href}><a.Icono aria-hidden="true" />{a.texto}</Link></Button>
        ))}
      </div>
    </section>
  );
}
