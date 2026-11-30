"use client";

/** Consola del personal de AgroCore: barra marrón propia para no confundirla con la cuenta de un cliente. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrainCircuit, CalendarClock, Database, LogOut } from "lucide-react";
import { MotionConfig } from "motion/react";
import { ControlDemo } from "@/components/comunes/demo";
import { Cargando, ErrorEstado, Limite } from "@/components/comunes/estados";
import { Marca } from "@/components/comunes/marca";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import type { Rol } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { SeccionEjecuciones } from "./ejecuciones";
import { SeccionFuentes } from "./fuentes";
import { SeccionModelos } from "./modelos";

const SECCIONES = [
  { id: "fuentes", texto: "Fuentes de datos", titulo: "Fuentes de datos externas", Icono: Database, roles: ["datos"] },
  { id: "modelos", texto: "Modelos", titulo: "Modelos predictivos", Icono: BrainCircuit, roles: ["modelos"] },
  { id: "ejecuciones", texto: "Seguimiento diario", titulo: "Seguimiento diario de campañas", Icono: CalendarClock, roles: ["datos", "modelos"] },
];

function Contenido({ rol }: { rol: Rol }) {
  const [id, setId] = useState(rol === "modelos" ? "modelos" : "fuentes");
  const { usuario, modo, cambiar } = useSesion();
  const router = useRouter();
  const seccion = SECCIONES.find((s) => s.id === id)!;

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <header className="sobre-oscuro flex flex-col gap-3 bg-corteza p-3 text-superficie lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:gap-6 lg:p-4">
        <p className="flex items-center gap-2.5 px-1"><Marca /><span className="flex flex-col leading-tight"><strong>AgroCore</strong><span className="text-xs text-ambar">Consola interna</span></span></p>
        <nav aria-label="Consola interna" className="flex flex-wrap gap-1.5 lg:flex-col">
          {SECCIONES.map((s) => (
            <button key={s.id} type="button" aria-current={s.id === id ? "page" : undefined} onClick={() => setId(s.id)} className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold", s.id === id ? "bg-ambar text-texto" : "hover:bg-superficie/15")}>
              <s.Icono aria-hidden="true" className="size-4.5 shrink-0" />{s.texto}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-superficie/20 pt-3 lg:mt-auto lg:flex-col lg:items-stretch">
          <p className="flex flex-col px-1 leading-tight"><span className="text-sm font-semibold">{usuario.nombre}</span><span className="text-xs">{usuario.rolTexto}</span></p>
          <Button asChild variant="outline" className="border-superficie/50 bg-transparent text-superficie hover:bg-superficie/15 hover:text-superficie"><Link href="/"><LogOut aria-hidden="true" />Cerrar sesión</Link></Button>
        </div>
      </header>

      <main id="contenido" className="mx-auto flex w-full min-w-0 max-w-contenido flex-1 flex-col gap-5 px-3 pb-24 pt-5 md:px-8 md:pt-8">
        <h1 className="text-3xl text-titulo">{seccion.titulo}</h1>
        {modo === "cargando" ? <Cargando texto="Consultando la consola…" />
          : modo === "error" ? <ErrorEstado titulo="No pudimos consultar los datos" texto="No se hizo ningún cambio. Volvé a intentar en unos segundos." alReintentar={() => cambiar({ modo: "normal" })} />
          : !seccion.roles.includes(rol) ? (
            <Limite tipo="permiso" titulo={id === "fuentes" ? "Esta sección es del administrador de datos" : "Esta sección es del responsable de modelos"} texto={id === "fuentes" ? "Tu rol puede consultar el seguimiento diario, pero no incorporar datos de proveedores externos." : "Tu rol puede consultar el seguimiento diario, pero no evaluar ni habilitar modelos."} />
          ) : id === "fuentes" ? <SeccionFuentes /> : id === "modelos" ? <SeccionModelos /> : <SeccionEjecuciones />}
        <div className="mt-auto">
          <ControlDemo titulo="salir de la consola">
            <Button variant="ghost" size="sm" onClick={() => { cambiar({ rol: "titular" }); router.push("/inicio"); }}>Volver a la vista del cliente</Button>
          </ControlDemo>
        </div>
      </main>
    </div>
  );
}

export function Consola() {
  const { capacidades, rol } = useSesion();
  const router = useRouter();
  const ajeno = !capacidades.esPersonalInterno;

  useEffect(() => {
    if (ajeno) router.replace("/inicio");
  }, [ajeno, router]);

  if (ajeno) return null;
  // La clave reinicia la sección al cambiar de rol.
  return <MotionConfig reducedMotion="user"><Contenido key={rol} rol={rol} /></MotionConfig>;
}
