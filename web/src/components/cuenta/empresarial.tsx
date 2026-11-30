"use client";

/** CUU31 (miembros de la cuenta) y CUU32 (credenciales de API). */
import { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { Confirmacion, Limite } from "@/components/comunes/estados";
import { Entrada, Mensaje, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import type { CredencialApi, UsuarioCuenta } from "@/dominio/tipos";
import { servicioGestionarCredencialesApi, servicioGestionarMiembros } from "@/servicios/cuenta";
import { cn } from "@/lib/utils";

const TONO_USUARIO = { Activo: "exito", "Invitación enviada": "info", Inhabilitado: "neutro" } as const;
const MIEMBRO_VACIO = { nombre: "", apellido: "", correo: "" };

export function PestaniaMiembros({ alVerPlanes }: { alVerPlanes: () => void }) {
  const { datos, guardar } = useDatos();
  const { plan, capacidades } = useSesion();
  const [nuevo, setNuevo] = useState(MIEMBRO_VACIO);
  const [error, setError] = useState("");
  const [baja, setBaja] = useState<UsuarioCuenta | null>(null);

  if (!capacidades.gestionaMiembros) {
    return (
      <Limite tipo="limite" titulo="Los miembros están en el plan Empresarial" texto="Empresarial admite hasta 5 usuarios (el titular y 4 miembros), cada uno con su propia sesión.">
        <Button onClick={alVerPlanes}>Ver planes</Button>
      </Limite>
    );
  }

  const maximo = capacidades.plan.maxUsuarios;
  const usados = servicioGestionarMiembros.usados(datos);
  const invitar = (e: React.FormEvent) => {
    e.preventDefault();
    const r = servicioGestionarMiembros.invitar(datos, plan, nuevo);
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    toast.success(`Invitación registrada para ${nuevo.correo.trim()}. En la demostración no se envía el correo.`);
    setNuevo(MIEMBRO_VACIO);
    setError("");
  };
  const campo = (k: keyof typeof MIEMBRO_VACIO) => ({ value: nuevo[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setNuevo({ ...nuevo, [k]: e.target.value }); setError(""); } });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
      <section aria-labelledby="t-miembros" className={cn(tarjetaClase, "flex flex-col gap-2")}>
        <h2 id="t-miembros" className="text-xl text-titulo">Usuarios de la cuenta</h2>
        <p className="text-sm text-texto-secundario">{usados} de {maximo} lugares ocupados</p>
        <ul className="divide-y divide-divisor">
          {datos.usuarios.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="flex min-w-0 flex-1 basis-52 flex-col">
                <span className="font-semibold">{u.nombre}</span>
                <span className="break-words text-[13px] text-texto-secundario">{u.correo} · {u.rol}</span>
              </span>
              <Insignia tono={TONO_USUARIO[u.estado]}>{u.estado}</Insignia>
              {u.rol !== "Titular" && u.estado !== "Inhabilitado" && <Button variant="outline" size="sm" aria-label={`Dar de baja a ${u.nombre}`} onClick={() => setBaja(u)}>Dar de baja</Button>}
            </li>
          ))}
        </ul>
      </section>

      <form noValidate onSubmit={invitar} className={cn(tarjetaClase, "flex flex-col gap-4")}>
        <h2 className="text-xl text-titulo">Invitar a un miembro</h2>
        <Entrada etiqueta="Nombre" autoComplete="off" {...campo("nombre")} />
        <Entrada etiqueta="Apellido" autoComplete="off" {...campo("apellido")} />
        <Entrada etiqueta="Correo electrónico" type="email" autoComplete="off" ayuda="Va a recibir un correo para crear su contraseña." {...campo("correo")} />
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <Button type="submit">Enviar invitación</Button>
      </form>

      <Confirmacion
        abierto={!!baja}
        alCerrar={() => setBaja(null)}
        titulo={`¿Dar de baja a ${baja?.nombre}?`}
        consecuencias={["Se inhabilita su usuario y se cierra su sesión.", "Los registros que creó quedan en la cuenta."]}
        textoAccion="Dar de baja"
        destructiva
        alConfirmar={() => { if (!baja) return; guardar(servicioGestionarMiembros.darDeBaja(datos, baja.id)); toast.success(`${baja.nombre} quedó dado de baja.`); }}
      />
    </div>
  );
}

export function PestaniaApi({ alVerPlanes }: { alVerPlanes: () => void }) {
  const { datos, guardar } = useDatos();
  const { plan, capacidades } = useSesion();
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState("");
  // La clave completa vive solo en este estado hasta que se cierra la ventana (RN09).
  const [generada, setGenerada] = useState<{ nombre: string; clave: string } | null>(null);
  const [revocar, setRevocar] = useState<CredencialApi | null>(null);

  if (!capacidades.gestionaCredencialesApi) {
    return (
      <Limite tipo="limite" titulo="El acceso por API está en el plan Empresarial" texto="Las credenciales permiten integrar SIPF-AE con otros sistemas de tu empresa.">
        <Button onClick={alVerPlanes}>Ver planes</Button>
      </Limite>
    );
  }

  const generar = (e: React.FormEvent) => {
    e.preventDefault();
    const r = servicioGestionarCredencialesApi.generar(datos, plan, nombre);
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    setGenerada({ nombre: nombre.trim(), clave: r.clave });
    setNombre("");
    setError("");
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(generada!.clave);
      toast.success("Clave copiada.");
    } catch {
      toast.warning("No se pudo copiar: seleccioná el texto y copialo.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <form noValidate onSubmit={generar} className={cn(tarjetaClase, "flex flex-col gap-3")}>
        <h2 className="text-xl text-titulo">Generar una credencial</h2>
        <p className="text-sm text-texto-secundario">La clave completa se muestra una sola vez. Después solo se ve su prefijo.</p>
        <div className="flex flex-wrap items-end gap-3">
          <Entrada etiqueta="Nombre de la credencial" className="flex-1 basis-64" placeholder="Por ejemplo, sistema de gestión" value={nombre} onChange={(e) => { setNombre(e.target.value); setError(""); }} />
          <Button type="submit" size="lg">Generar credencial</Button>
        </div>
        {error && <Mensaje tono="error">{error}</Mensaje>}
      </form>

      <section aria-labelledby="t-credenciales" className={cn(tarjetaClase, "flex flex-col gap-2")}>
        <h2 id="t-credenciales" className="text-xl text-titulo">Credenciales de la cuenta</h2>
        {datos.credenciales.length === 0 && <p className="text-texto-secundario">Todavía no generaste ninguna.</p>}
        <ul className="divide-y divide-divisor">
          {datos.credenciales.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="flex min-w-0 flex-1 basis-60 flex-col">
                <span className="font-semibold">{k.nombre}</span>
                <span className="text-[13px] text-texto-secundario"><code>{k.prefijo}…</code> · alta {k.alta} · último uso: {k.ultimoUso.toLowerCase()}</span>
              </span>
              <Insignia tono={k.estado === "Activa" ? "exito" : "neutro"}>{k.estado}</Insignia>
              {k.estado === "Activa" && <Button variant="outline" size="sm" aria-label={`Revocar ${k.nombre}`} onClick={() => setRevocar(k)}>Revocar</Button>}
            </li>
          ))}
        </ul>
      </section>

      {generada && (
        // Solo se cierra con el botón, para no perder la clave por un clic afuera.
        <Ventana titulo={`Credencial «${generada.nombre}» generada`} descripcion="Copiala ahora: es la única vez que se muestra completa." alCerrar={() => {}}>
          <code className="select-all break-all rounded-xl bg-superficie-hundida p-3 text-sm">{generada.clave}</code>
          <p className="text-[13px] text-texto-secundario">Clave de demostración: no da acceso a ningún sistema.</p>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={copiar}><Copy aria-hidden="true" />Copiar</Button>
            <Button onClick={() => setGenerada(null)}>Ya la guardé</Button>
          </div>
        </Ventana>
      )}

      <Confirmacion
        abierto={!!revocar}
        alCerrar={() => setRevocar(null)}
        titulo={`¿Revocar «${revocar?.nombre}»?`}
        consecuencias={["Desde este momento se rechazan los accesos que usen esta credencial."]}
        textoAccion="Revocar"
        irreversible
        destructiva
        alConfirmar={() => { if (!revocar) return; guardar(servicioGestionarCredencialesApi.revocar(datos, revocar.id)); toast.success("Credencial revocada."); }}
      />
    </div>
  );
}
