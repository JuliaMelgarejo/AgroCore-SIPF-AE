"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useDatos } from "@/components/comunes/datos";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Limite } from "@/components/comunes/estados";
import { tarjetaClase } from "@/components/comunes/formulario";
import { SelectorIntereses } from "@/components/comunes/perfil-uso";
import { useSesion } from "@/components/comunes/sesion";
import { toast } from "sonner";
import { servicioDefinirPerfilUso } from "@/servicios/cuenta";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PestaniaApi, PestaniaMiembros } from "./empresarial";
import { PestaniaPlan } from "./plan";

const PESTANIAS = [
  { id: "plan", texto: "Plan y facturación" },
  { id: "miembros", texto: "Miembros" },
  { id: "api", texto: "Credenciales de API" },
  { id: "perfil", texto: "Perfil y sesión" },
];

function PestaniaPerfil() {
  const { datos, guardar } = useDatos();
  const [intereses, setIntereses] = useState(datos.perfilUso.intereses);
  const sinCambios = [...intereses].sort().join() === [...datos.perfilUso.intereses].sort().join();
  const { capacidades, rol, usuario, plan } = useSesion();
  const miembro = rol === "miembro";
  const filas = [
    ["Nombre", usuario.nombre],
    ["Correo", miembro ? "diego.ferreyra@ejemplo.com" : datos.cuenta.correo],
    ...(miembro ? [] : [["Teléfono", datos.cuenta.telefono], ["CUIL o CUIT", datos.cuenta.cuit]]),
    ["Rol", usuario.rolTexto],
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
      <section aria-labelledby="t-datos" className={cn(tarjetaClase, "flex flex-col gap-3")}>
        <h2 id="t-datos" className="text-xl text-titulo">Datos del usuario</h2>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5">
          {filas.map(([nombre, valor]) => (
            <div key={nombre} className="col-span-2 grid grid-cols-subgrid">
              <dt className="text-texto-secundario">{nombre}</dt>
              <dd className="[overflow-wrap:anywhere]">{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="t-uso" className={cn(tarjetaClase, "flex flex-col gap-3 lg:col-span-2 lg:row-start-2")}>
        <div>
          <h2 id="t-uso" className="text-xl text-titulo">Cómo trabajás la tierra</h2>
          <p className="text-sm text-texto-secundario">Solo cambia lo que te mostramos primero. Siempre podés usar todas las secciones.</p>
        </div>
        <SelectorIntereses elegidos={intereses} alCambiar={setIntereses} />
        <Button className="self-start" disabled={sinCambios && datos.perfilUso.respondido} onClick={() => { guardar(servicioDefinirPerfilUso.guardar(datos, intereses)); toast.success("Perfil de uso guardado."); }}>Guardar</Button>
      </section>
      <div className="flex flex-col gap-5 lg:col-start-2 lg:row-start-1">
        <section aria-labelledby="t-sesion" className={cn(tarjetaClase, "flex flex-col items-start gap-3")}>
          <h2 id="t-sesion" className="text-xl text-titulo">Sesión</h2>
          <p>Sesión activa en este dispositivo desde hoy a las 08:12. Cada usuario puede tener una sola sesión a la vez.</p>
          <Button asChild variant="outline"><Link href="/"><LogOut aria-hidden="true" />Cerrar sesión</Link></Button>
        </section>
        <section aria-labelledby="t-legales" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h2 id="t-legales" className="text-xl text-titulo">Términos, datos y soporte</h2>
          <p>Aceptaste los términos y condiciones versión 2.0 el 02/09/2026.</p>
          <p>Si cancelás la suscripción, tus datos se conservan durante dos años.</p>
          <p>{capacidades.tienePrediccionRapida ? `El plan ${plan} no incluye soporte técnico.` : "Soporte técnico: respuesta dentro de las 24 horas."}</p>
        </section>
      </div>
    </div>
  );
}

export function PantallaCuenta({ pestaniaInicial }: { pestaniaInicial?: string }) {
  const [pestania, setPestania] = useState(PESTANIAS.some((p) => p.id === pestaniaInicial) ? pestaniaInicial! : "plan");
  const { capacidades, plan, modo, cambiar } = useSesion();
  const sinPermiso = !capacidades.gestionaSuscripcion && pestania !== "perfil";
  const verPlanes = () => setPestania("plan");

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto foto="/fotos/cosecha.jpg" titulo="Cuenta y" resaltado="plan" texto={`Plan ${plan}. Administrá tu suscripción, las personas que usan la cuenta y tus datos.`}>
        <nav aria-label="Secciones de la cuenta" className="flex max-w-full flex-wrap gap-2">
          {PESTANIAS.map((p) => (
            <button key={p.id} type="button" aria-current={pestania === p.id ? "page" : undefined} onClick={() => setPestania(p.id)} className={cn("min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-semibold", pestania === p.id ? "border-ambar bg-ambar text-texto" : "border-superficie/60 bg-bosque/40 hover:bg-bosque")}>
              {p.texto}
            </button>
          ))}
        </nav>
      </EncabezadoFoto>

      {modo === "cargando" ? <Cargando texto="Consultando tu cuenta…" />
        : modo === "error" ? <ErrorEstado titulo="No pudimos consultar tu cuenta" texto="No se hizo ningún cambio. Volvé a intentar en unos segundos." alReintentar={() => cambiar({ modo: "normal" })} />
        : sinPermiso ? <Limite tipo="permiso" titulo="Solo el titular puede gestionar esta sección" texto="Tu usuario es miembro de la cuenta: podés trabajar con campañas, campos y alquileres, pero la suscripción, los miembros y las credenciales de API son del titular." />
        : pestania === "plan" ? <PestaniaPlan />
        : pestania === "miembros" ? <PestaniaMiembros alVerPlanes={verPlanes} />
        : pestania === "api" ? <PestaniaApi alVerPlanes={verPlanes} />
        : <PestaniaPerfil />}
    </div>
  );
}
