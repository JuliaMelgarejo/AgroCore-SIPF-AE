"use client";

/** CUU29 (publicar), CUU39 (gestionar un aviso) y CUU40 (responder consultas). */
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Cargando, Confirmacion, ErrorEstado, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia, type Tono } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { aTextoFecha } from "@/dominio/fechas";
import type { CondicionesAviso, MiAviso } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioGestionarAviso, servicioPublicarEstablecimiento, servicioResponderConsulta } from "@/servicios/alquileres";

type Pestania = "avisos" | "recibidas" | "enviadas";

const CONDICIONES_INICIALES: CondicionesAviso = { precio: "", unidad: "qq soja/ha", formaPago: "50 % a la firma y 50 % a cosecha", contrato: "Accidental por cosecha", plazoCosechas: "1", disponible: "", acceso: "", kmAsfalto: "", infraestructura: "", dobleCultivo: false, restricciones: "" };
const TONO_AVISO: Record<MiAviso["estado"], Tono> = { Publicado: "exito", Pausado: "advertencia", Borrador: "neutro", "Dado de baja": "error" };
const opciones = (v: string[]) => v.map((x) => ({ valor: x, texto: x }));
const PASOS = ["Establecimiento", "Condiciones", "Vista previa"];

function Publicar({ editado, alTerminar }: { editado: MiAviso | null; alTerminar: () => void }) {
  const { datos, guardar } = useDatos();
  const publicado = editado?.estado === "Publicado" || editado?.estado === "Pausado";
  const [paso, setPaso] = useState(publicado ? 2 : 1);
  const [establecimientoId, setEstablecimiento] = useState(editado?.establecimientoId ?? datos.establecimientos[0]?.id ?? "");
  const [c, setC] = useState<CondicionesAviso>(editado?.condiciones ?? CONDICIONES_INICIALES);
  const [declaracion, setDeclaracion] = useState(publicado);
  const [error, setError] = useState("");
  const cambiar = (x: Partial<CondicionesAviso>) => { setC({ ...c, ...x }); setError(""); };

  const establecimiento = datos.establecimientos.find((e) => e.id === establecimientoId)!;
  const lotes = datos.lotes.filter((l) => l.establecimientoId === establecimientoId);
  const utiles = lotes.filter((l) => l.aptitud === "Agrícola").reduce((a, l) => a + l.superficieHa, 0);
  const vigente = servicioPublicarEstablecimiento.avisoVigente(datos, establecimientoId, editado?.id);

  const publicar = () => {
    const r = servicioPublicarEstablecimiento.guardar(datos, establecimientoId, c, declaracion, editado?.id);
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    if (publicado) toast.success("Cambios guardados en el aviso.");
    else if (declaracion) toast.success("Aviso publicado con ubicación aproximada.");
    else toast.info("Se guardó como borrador: falta la declaración jurada.");
    alTerminar();
  };

  if (datos.establecimientos.length === 0) {
    return (
      <Vacio titulo="Primero registrá tu campo" texto="Para publicar un aviso necesitás un establecimiento con sus lotes.">
        <Button asChild><Link href="/campos">Ir a Campos</Link></Button>
        <Button variant="outline" onClick={alTerminar}>Volver a mis avisos</Button>
      </Vacio>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <button type="button" onClick={alTerminar} className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start font-semibold text-accion hover:underline"><ArrowLeft aria-hidden="true" className="size-4" />Mis avisos</button>
      <div className="-mt-2">
        <h1 className="text-3xl font-medium text-titulo">{publicado ? "Modificar el " : editado ? "Completar el " : "Publicar mi "}<strong className="font-bold">{publicado ? "aviso" : editado ? "borrador" : "campo"}</strong></h1>
        <p className="text-texto-secundario">Los interesados ven una ubicación aproximada hasta que aceptes su consulta (RN18).</p>
      </div>
      <ol aria-label="Pasos" className="grid grid-cols-3 gap-2">
        {PASOS.map((texto, i) => (
          <li key={texto} aria-current={paso === i + 1 ? "step" : undefined} className="flex flex-col gap-2">
            <span aria-hidden="true" className={cn("h-1.5 rounded-full", paso > i ? "bg-accion" : "bg-divisor")} />
            <span className={cn("flex items-center gap-1.5 text-[13px]", paso === i + 1 ? "font-semibold" : "text-texto-secundario")}>{paso > i + 1 ? <Check aria-hidden="true" className="size-4 text-accion" /> : `${i + 1}.`} {texto}</span>
          </li>
        ))}
      </ol>

      {paso === 1 && (
        <section className={cn(tarjetaClase, "flex flex-col gap-4")}>
          <Seleccion etiqueta="Establecimiento a ofrecer" value={establecimientoId} onChange={(e) => { setEstablecimiento(e.target.value); setError(""); }} opciones={datos.establecimientos.map((e) => ({ valor: e.id, texto: `${e.nombre} · ${e.localidad}` }))} />
          {vigente && <Mensaje tono="error">Este establecimiento ya tiene un aviso vigente. Modificalo desde Mis avisos.</Mensaje>}
          {!vigente && lotes.length === 0 && <Mensaje tono="advertencia">Este establecimiento todavía no tiene lotes. Registralos antes de publicarlo.</Mensaje>}
          <p className="text-sm">{lotes.length} lotes · {utiles} ha agrícolas útiles. Se publica con su loteo, aptitud, antecesor e Índice de Productividad.</p>
          <Button asChild variant="link" className="self-start px-0"><Link href="/campos">¿No está registrado? Registralo con sus lotes</Link></Button>
          <Button className="self-end" disabled={!!vigente || lotes.length === 0} onClick={() => setPaso(2)}>Continuar</Button>
        </section>
      )}

      {paso === 2 && (
        <form className={cn(tarjetaClase, "flex flex-col gap-4")} noValidate onSubmit={(e) => { e.preventDefault(); const falla = servicioPublicarEstablecimiento.validar(c); if (falla) return setError(falla); setError(""); setPaso(3); }}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Entrada etiqueta="Precio" type="number" min="0" value={c.precio} onChange={(e) => cambiar({ precio: e.target.value })} />
            <Seleccion etiqueta="Unidad" value={c.unidad} onChange={(e) => cambiar({ unidad: e.target.value as CondicionesAviso["unidad"] })} opciones={opciones(["qq soja/ha", "USD/ha"])} />
            <Seleccion etiqueta="Forma de pago" value={c.formaPago} onChange={(e) => cambiar({ formaPago: e.target.value })} opciones={opciones(["50 % a la firma y 50 % a cosecha", "100 % por adelantado", "A cosecha"])} />
            <Seleccion etiqueta="Tipo de contrato" value={c.contrato} onChange={(e) => cambiar({ contrato: e.target.value })} opciones={opciones(["Accidental por cosecha", "Arrendamiento"])} />
            <Entrada etiqueta="Plazo (cosechas)" type="number" min="1" value={c.plazoCosechas} onChange={(e) => cambiar({ plazoCosechas: e.target.value })} />
            <Entrada etiqueta="Disponible desde" type="date" value={c.disponible} onChange={(e) => cambiar({ disponible: e.target.value })} />
            <Entrada etiqueta="Acceso" value={c.acceso} onChange={(e) => cambiar({ acceso: e.target.value })} />
            <Entrada etiqueta="Distancia al asfalto (km)" type="number" min="0" value={c.kmAsfalto} onChange={(e) => cambiar({ kmAsfalto: e.target.value })} />
            <Entrada etiqueta="Infraestructura" value={c.infraestructura} onChange={(e) => cambiar({ infraestructura: e.target.value })} />
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={c.dobleCultivo} onChange={(e) => cambiar({ dobleCultivo: e.target.checked })} className="size-5 accent-accion" />Admite doble cultivo</label>
          <Entrada etiqueta="Restricciones" placeholder="Por ejemplo: sin maíz sobre maíz" value={c.restricciones} onChange={(e) => cambiar({ restricciones: e.target.value })} />
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex justify-between gap-2"><Button type="button" variant="outline" onClick={() => (publicado ? alTerminar() : setPaso(1))}>Atrás</Button><Button type="submit">Ver vista previa</Button></div>
        </form>
      )}

      {paso === 3 && (
        <section className="flex flex-col gap-4">
          <p className="text-sm text-texto-secundario">Así lo ven los interesados:</p>
          <article className="relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-6 text-superficie">
            <Image src="/fotos/soja.jpg" alt="" fill sizes="900px" className="-z-20 object-cover" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque via-bosque/80 to-transparent" />
            <h2 className="text-2xl">{establecimiento.nombre} · {utiles} ha agrícolas</h2>
            <p className="text-rocio">Ubicación aproximada · {establecimiento.localidad}</p>
            <p className="mt-2 text-2xl font-bold text-ambar">{c.precio} {c.unidad}</p>
            <p className="text-sm">{c.contrato} · {c.plazoCosechas} cosecha(s) · desde {aTextoFecha(c.disponible)} · {c.dobleCultivo ? "admite doble cultivo" : "sin doble cultivo"}</p>
          </article>
          <div className={cn(tarjetaClase, "flex flex-col gap-3")}>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={declaracion} onChange={(e) => { setDeclaracion(e.target.checked); setError(""); }} className="mt-0.5 size-5 shrink-0 accent-accion" />
              Declaro bajo juramento que soy titular del establecimiento o que estoy autorizado por el titular para ofrecerlo en alquiler (RN18). AgroCore no es parte del contrato.
            </label>
            {error && <Mensaje tono="error">{error}</Mensaje>}
            <div className="flex flex-wrap justify-between gap-2"><Button variant="outline" onClick={() => setPaso(2)}>Atrás</Button><Button onClick={publicar}>{publicado ? "Guardar cambios" : declaracion ? "Publicar aviso" : "Guardar como borrador"}</Button></div>
          </div>
        </section>
      )}
    </div>
  );
}

export function PantallaMisAvisos({ pestaniaInicial }: { pestaniaInicial?: string }) {
  const { datos, guardar } = useDatos();
  const { modo, cambiar } = useSesion();
  const [pestania, setPestania] = useState<Pestania>(pestaniaInicial === "recibidas" || pestaniaInicial === "enviadas" ? pestaniaInicial : "avisos");
  const [publicando, setPublicando] = useState<{ editado: MiAviso | null } | null>(pestaniaInicial === "publicar" ? { editado: null } : null);
  const [baja, setBaja] = useState<MiAviso | null>(null);
  const [respuesta, setRespuesta] = useState<{ id: string; estado: "aceptada" | "rechazada" } | null>(null);

  if (publicando) return <Publicar editado={publicando.editado} alTerminar={() => { setPublicando(null); setPestania("avisos"); window.scrollTo({ top: 0 }); }} />;

  const pendientes = datos.consultas.filter((q) => q.estado === "pendiente").length;
  const enviadas = datos.avisos.filter((a) => a.consulta);
  const avisos = modo === "vacio" ? [] : datos.misAvisos;
  const estado = (a: MiAviso, nuevo: MiAviso["estado"], texto: string) => { guardar(servicioGestionarAviso.cambiarEstado(datos, a.id, nuevo)); toast.success(texto); };
  const pendientesDe = (id: string) => datos.consultas.filter((q) => q.avisoId === id && q.estado === "pendiente").length;

  return (
    <div className="flex flex-col gap-5">
      <Link href="/alquileres" className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-accion hover:underline"><ArrowLeft aria-hidden="true" className="size-4" />Campos en alquiler</Link>
      <div className="-mt-2 flex flex-wrap items-center justify-between gap-3 md:pr-16">
        <h1 className="text-3xl font-medium text-titulo">Mis avisos y <strong className="font-bold">consultas</strong></h1>
        <Button onClick={() => setPublicando({ editado: null })}><Plus aria-hidden="true" />Publicar mi campo</Button>
      </div>
      <div role="group" aria-label="Secciones" className="flex flex-wrap gap-2">
        {([["avisos", "Mis avisos"], ["recibidas", `Consultas recibidas${pendientes ? ` (${pendientes})` : ""}`], ["enviadas", "Consultas enviadas"]] as const).map(([id, texto]) => (
          <button key={id} type="button" aria-pressed={pestania === id} onClick={() => setPestania(id)} className={cn("min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium shadow-sm", pestania === id ? "bg-bosque text-superficie" : "bg-superficie")}>{texto}</button>
        ))}
      </div>

      {modo === "cargando" ? <Cargando />
        : modo === "error" ? <ErrorEstado titulo="No pudimos cargar tus avisos" texto="Los datos confirmados no se modificaron." alReintentar={() => cambiar({ modo: "normal" })} />
        : pestania === "avisos" ? (
          avisos.length === 0 ? (
            <Vacio titulo="Todavía no publicaste avisos" texto="Publicá un establecimiento con su loteo y tus condiciones. Los interesados ven una ubicación aproximada y te consultan por la plataforma.">
              <Button onClick={() => setPublicando({ editado: null })}>Publicar mi campo</Button>
            </Vacio>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {avisos.map((a) => (
                <li key={a.id} className={cn(tarjetaClase, "flex flex-col gap-3")}>
                  <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg text-titulo">{a.titulo}</h2><Insignia tono={TONO_AVISO[a.estado]}>{a.estado}</Insignia></div>
                  <p className="text-sm">{a.condiciones.precio} {a.condiciones.unidad}{a.publicado ? ` · publicado el ${a.publicado}` : ""} · {datos.consultas.filter((q) => q.avisoId === a.id).length} consultas{pendientesDe(a.id) ? ` (${pendientesDe(a.id)} pendiente)` : ""}</p>
                  {a.estado === "Borrador" && <Mensaje tono="advertencia">{a.establecimientoId ? "Falta aceptar la declaración jurada de titularidad." : "Falta elegir el establecimiento y aceptar la declaración jurada."}</Mensaje>}
                  <div className="mt-auto flex flex-wrap gap-2">
                    {a.estado === "Publicado" && <Button variant="outline" onClick={() => setPublicando({ editado: a })}>Modificar condiciones</Button>}
                    {a.estado === "Publicado" && <Button variant="outline" onClick={() => estado(a, "Pausado", "Aviso pausado: deja de aparecer en las búsquedas.")}>Pausar</Button>}
                    {a.estado === "Pausado" && <Button onClick={() => estado(a, "Publicado", "Aviso publicado nuevamente.")}>Reanudar</Button>}
                    {(a.estado === "Publicado" || a.estado === "Pausado") && <Button variant="outline" className="text-error-texto" onClick={() => setBaja(a)}>Dar de baja</Button>}
                    {a.estado === "Borrador" && <Button onClick={() => setPublicando({ editado: a })}>Completar y publicar</Button>}
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : pestania === "recibidas" ? (
          datos.consultas.length === 0 || modo === "vacio" ? <Vacio titulo="No tenés consultas recibidas" texto="Cuando alguien consulte por tus avisos, vas a verlo acá." /> : (
            <ul className="flex flex-col gap-3">
              {datos.consultas.map((q) => (
                <li key={q.id} className={cn(tarjetaClase, "flex flex-col gap-2")}>
                  <div className="flex flex-wrap items-center justify-between gap-2"><strong>{datos.misAvisos.find((a) => a.id === q.avisoId)?.titulo}</strong><Insignia tono={q.estado === "aceptada" ? "exito" : q.estado === "pendiente" ? "advertencia" : "neutro"}>{q.estado === "pendiente" ? "Pendiente" : q.estado === "aceptada" ? "Aceptada" : "Rechazada"}</Insignia></div>
                  <p>«{q.mensaje}»</p>
                  <p className="text-sm text-texto-secundario">Recibida el {q.fecha} · {q.estado === "aceptada" ? q.interesado : "Los datos del interesado se comparten al aceptar (RN18)."}</p>
                  {q.estado === "pendiente" && <div className="flex flex-wrap gap-2"><Button onClick={() => setRespuesta({ id: q.id, estado: "aceptada" })}>Aceptar y compartir datos</Button><Button variant="outline" onClick={() => setRespuesta({ id: q.id, estado: "rechazada" })}>Rechazar</Button></div>}
                </li>
              ))}
            </ul>
          )
        ) : enviadas.length === 0 || modo === "vacio" ? (
          <Vacio titulo="Todavía no consultaste ningún aviso" texto="Las consultas que envíes aparecen acá con su estado.">
            <Button asChild><Link href="/alquileres">Buscar campos</Link></Button>
          </Vacio>
        ) : (
          <ul className="flex flex-col gap-3">
            {enviadas.map((a) => (
              <li key={a.id} className={cn(tarjetaClase, "flex flex-wrap items-center justify-between gap-3")}>
                <div className="flex min-w-0 flex-col items-start gap-1">
                  <strong>{a.titulo}</strong>
                  <span className="text-sm text-texto-secundario">Enviada el {a.consultaEnviada}</span>
                  {a.consulta === "aceptada" && <span className="text-sm">Contacto: {a.contacto} · {a.ubicacionExacta}</span>}
                  <Insignia tono={a.consulta === "aceptada" ? "exito" : "advertencia"}>{a.consulta === "aceptada" ? "Aceptada" : "Pendiente"}</Insignia>
                </div>
                <Button asChild variant="outline"><Link href={`/alquileres?aviso=${a.id}`}>Ver aviso</Link></Button>
              </li>
            ))}
          </ul>
        )}

      <Confirmacion
        abierto={!!baja}
        alCerrar={() => setBaja(null)}
        titulo={`¿Dar de baja «${baja?.titulo ?? ""}»?`}
        consecuencias={["El aviso deja de estar disponible.", baja && pendientesDe(baja.id) ? "Las consultas pendientes se rechazan y se avisa por correo." : "Las consultas aceptadas conservan los datos compartidos."]}
        textoAccion="Dar de baja"
        destructiva
        alConfirmar={() => baja && estado(baja, "Dado de baja", "Aviso dado de baja.")}
      />
      <Confirmacion
        abierto={!!respuesta}
        alCerrar={() => setRespuesta(null)}
        titulo={respuesta?.estado === "aceptada" ? "¿Aceptar la consulta?" : "¿Rechazar la consulta?"}
        consecuencias={respuesta?.estado === "aceptada" ? ["El interesado verá la ubicación exacta y tus datos de contacto.", "Vas a ver sus datos de contacto.", "Se le avisa por correo (envío simulado)."] : ["Se le avisa al interesado sin compartir ningún dato."]}
        textoAccion={respuesta?.estado === "aceptada" ? "Aceptar y compartir" : "Rechazar"}
        destructiva={respuesta?.estado === "rechazada"}
        alConfirmar={() => {
          if (!respuesta) return;
          const r = servicioResponderConsulta.responder(datos, respuesta.id, respuesta.estado);
          if (!r.ok) { toast.error(r.error); return; }
          guardar(r.datos);
          toast.success(respuesta.estado === "aceptada" ? "Consulta aceptada: se compartieron los datos de contacto." : "Consulta rechazada.");
        }}
      />
    </div>
  );
}
