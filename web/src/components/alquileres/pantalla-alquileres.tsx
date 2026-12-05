"use client";

/** CUU19 (consultar avisos) y CUU30 (enviar una consulta). RN18: ubicación aproximada hasta la aceptación. */
import { Ayuda } from "@/components/comunes/ayuda";
import { botonDestacado, botonSobreFoto } from "@/components/comunes/estilos";
import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Calculator, MessageSquare, Plus, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { proveedorMapas } from "@/adaptadores/proveedor-mapas";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { PRECIO_SOJA_DEMO } from "@/datos/demo";
import { UBICACION_AVISOS } from "@/datos/geo-demo";
import { numero } from "@/dominio/calculos";
import { aTextoFecha } from "@/dominio/fechas";
import type { LngLat } from "@/dominio/poligono";
import type { AvisoAlquiler } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioConsultarAvisos, servicioEnviarConsulta, SIN_FILTROS, type Filtros } from "@/servicios/alquileres";

const MapaDibujo = dynamic(() => import("@/components/campos/mapa-dibujo"), { ssr: false });

export const fotoDeAviso = (id: string) => ["/fotos/soja.jpg", "/fotos/maiz.jpg", "/fotos/cosecha.jpg", "/fotos/trigo-atardecer.jpg"][(Number(id.replace(/\D/g, "")) - 1) % 4];
const equivalente = (a: AvisoAlquiler) => (a.unidad === "USD/ha" ? "" : `≈ USD ${numero(servicioConsultarAvisos.equivalenteUsd(a, PRECIO_SOJA_DEMO))}/ha`);
const EstadoConsulta = ({ consulta }: { consulta: "pendiente" | "aceptada" }) => (
  <Insignia tono={consulta === "aceptada" ? "exito" : "advertencia"}>Consulta {consulta}</Insignia>
);

function circulo([lng, lat]: LngLat, radioKm: number): LngLat[] {
  return Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * 2 * Math.PI;
    return [lng + (Math.cos(a) * radioKm) / 93.3, lat + (Math.sin(a) * radioKm) / 110.9];
  });
}

function Zona({ aviso }: { aviso: AvisoAlquiler }) {
  const estilo = proveedorMapas.estiloSatelital();
  const [fallo, setFallo] = useState(false);
  const aceptada = aviso.consulta === "aceptada";
  const [lng, lat] = UBICACION_AVISOS[aviso.id].punto;
  // La zona aproximada no se centra en el campo: así no revela dónde está.
  const [zona] = useState(() => (aceptada ? circulo([lng + 0.018, lat - 0.012], 0.7) : circulo([lng, lat], 3.5)));
  if (!estilo || fallo) return <p className="flex h-full items-center justify-center p-6 text-center text-superficie">El mapa no está disponible. {aviso.zonaAproximada}.</p>;
  return <MapaDibujo estilo={estilo} alFallar={() => setFallo(true)} puntos={[]} contenedor={zona} vecinos={[]} encuadre={zona} valido conError={[]} alAgregar={() => {}} etiqueta={aceptada ? "Mapa con la ubicación compartida del campo" : "Mapa con la zona aproximada del campo"} />;
}

function Detalle({ aviso }: { aviso: AvisoAlquiler }) {
  const { datos, guardar } = useDatos();
  const { capacidades } = useSesion();
  const esPlano = capacidades.tienePrediccionRapida;
  const [consultando, setConsultando] = useState(false);
  const [mensaje, setMensaje] = useState("Hola, me interesa el campo para la campaña 2027/28. ¿Podemos coordinar una visita?");
  const [consiente, setConsiente] = useState(false);
  const [error, setError] = useState("");
  const aceptada = aviso.consulta === "aceptada";
  const condiciones = [
    ["Precio", `${aviso.precio} ${aviso.unidad}${aviso.unidad === "USD/ha" ? "" : ` · ${equivalente(aviso)} con el futuro de soja`}`],
    ["Tipo de contrato", aviso.contrato], ["Plazo", aviso.plazo], ["Doble cultivo", aviso.dobleCultivo],
    ["Disponible desde", aviso.disponible], ["Acceso", aviso.acceso], ["Infraestructura", aviso.infraestructura],
  ];

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto
        volver={<Link href="/alquileres" className="flex min-h-11 items-center gap-1.5 rounded-full bg-bosque/60 px-4 text-sm font-medium hover:bg-bosque"><ArrowLeft aria-hidden="true" className="size-4" />Campos en alquiler</Link>}
        foto={fotoDeAviso(aviso.id)}
        titulo={aviso.titulo}
        resaltado=""
        texto={`${aviso.superficieUtilHa} ha agrícolas útiles · ${aviso.precio} ${aviso.unidad} ${equivalente(aviso)} · publicado el ${aviso.publicado}`}
        acciones={
          <>
            <Button variant="outline" className={botonSobreFoto} onClick={() => { setError(""); setConsultando(true); }}>
              <MessageSquare aria-hidden="true" />{aviso.consulta ? `Consulta ${aviso.consulta}` : "Consultar"}
            </Button>
          </>
        }
      >
        <Insignia tono="info">Foto ilustrativa</Insignia>
      </EncabezadoFoto>

      {/* CUU20: la evaluación es la acción principal del aviso. En Plano consume la predicción rápida (RN25). */}
      <section aria-labelledby="t-evaluar" className="sobre-oscuro flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-bosque p-5 text-superficie shadow-md md:p-6">
        <div className="min-w-0 flex-1 basis-72">
          <h2 id="t-evaluar" className="text-xl text-ambar">¿Te conviene este campo?</h2>
          <p className="text-rocio">
            Calculamos el rinde probable y el margen de cada lote con el alquiler pedido y tus costos.
            {esPlano && (datos.prediccionRapidaUsada ? " Ya usaste tu predicción rápida: con un plan pago podés evaluar todos los campos." : " En el plan Plano usa tu única predicción rápida.")}
          </p>
        </div>
        <Button asChild size="lg" className={botonDestacado}><Link href={`/alquileres/evaluar?aviso=${aviso.id}`}><Calculator aria-hidden="true" />Evaluar con una predicción</Link></Button>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-labelledby="t-ubicacion" className={cn(tarjetaClase, "flex flex-col gap-3")}>
          <h2 id="t-ubicacion" className="text-xl text-titulo">Ubicación {aceptada ? "compartida" : "aproximada"}</h2>
          <div className="relative h-72 overflow-hidden rounded-2xl bg-bosque"><Zona key={`${aviso.id}-${aceptada}`} aviso={aviso} /></div>
          <p><strong>{aceptada ? aviso.ubicacionExacta : aviso.zonaAproximada}</strong> · {aviso.zona}</p>
          {aceptada ? <Mensaje tono="exito">Consulta aceptada. Contacto: {aviso.contacto}</Mensaje>
            : <p className="text-sm text-texto-secundario">La ubicación exacta y el contacto se comparten cuando el publicante acepta tu consulta.</p>}
          <p className="text-xs text-texto-secundario">Ubicaciones de ejemplo.</p>
        </section>
        <section aria-labelledby="t-condiciones" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h2 id="t-condiciones" className="text-xl text-titulo">Condiciones</h2>
          <dl className="divide-y divide-divisor text-sm">
            {condiciones.map(([dato, valor]) => (
              <div key={dato} className="flex justify-between gap-4 py-2.5"><dt className="text-texto-secundario">{dato}</dt><dd className="text-right font-semibold">{valor}</dd></div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-labelledby="t-loteo" className={cn(tarjetaClase, "flex flex-col gap-3")}>
        <h2 id="t-loteo" className="text-xl text-titulo">Loteo</h2>
        {aviso.lotes.length === 1 && <Mensaje tono="info">Se publicó sin lotear, como un solo lote. Al evaluarlo te proponemos lotes estimados con el suelo de cada parte.</Mensaje>}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {aviso.lotes.map((l) => (
            <li key={l.nombre} className="rounded-2xl bg-superficie-hundida p-4">
              <p className="flex justify-between gap-2"><strong>Lote {l.nombre}</strong><strong>{l.superficieHa} ha</strong></p>
              <p className="text-sm text-texto-secundario">{l.aptitud} · antecesor {l.antecesor}</p>
              <p className="text-sm">Índice de Productividad<Ayuda termino="indiceProductividad" /> <strong>{l.indiceProductividad}</strong></p>
            </li>
          ))}
        </ul>
        <p className="text-xs text-texto-secundario">Aviso de ejemplo. AgroCore no es parte del contrato de alquiler.</p>
      </section>

      {consultando && (
        <Ventana titulo="Consultar al publicante" descripcion={aviso.titulo} alCerrar={() => setConsultando(false)}>
          {aviso.consulta ? (
            <>
              <Mensaje tono="info">{aviso.consulta === "pendiente" ? `Ya enviaste una consulta el ${aviso.consultaEnviada} y está pendiente. Te avisamos por correo cuando respondan.` : "El publicante aceptó tu consulta: ya ves la ubicación y el contacto."}</Mensaje>
              <Button variant="outline" className="justify-self-end" onClick={() => setConsultando(false)}>Cerrar</Button>
            </>
          ) : (
            <form className="flex flex-col gap-4" noValidate onSubmit={(e) => {
              e.preventDefault();
              const r = servicioEnviarConsulta.enviar(datos, aviso.id, mensaje, consiente);
              if (!r.ok) return setError(r.error);
              guardar(r.datos); setConsultando(false); toast.success("Consulta enviada. Te avisamos por correo cuando respondan (envío simulado).");
            }}>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">Mensaje
                <textarea rows={4} value={mensaje} onChange={(e) => { setMensaje(e.target.value); setError(""); }} className="rounded-lg border border-borde-control p-3 font-normal" />
              </label>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
                <input type="checkbox" checked={consiente} onChange={(e) => { setConsiente(e.target.checked); setError(""); }} className="mt-0.5 size-5 shrink-0 accent-accion" />
                Acepto compartir mi nombre, correo y teléfono con el publicante cuando acepte la consulta.
              </label>
              {error && <Mensaje tono="error">{error}</Mensaje>}
              <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setConsultando(false)}>Cancelar</Button><Button type="submit">Enviar consulta</Button></div>
            </form>
          )}
        </Ventana>
      )}
    </div>
  );
}

/** Página propia de cada aviso. */
export function PantallaAviso({ avisoId }: { avisoId: string }) {
  const { datos } = useDatos();
  const aviso = datos.avisos.find((a) => a.id === avisoId);
  if (!aviso) {
    return (
      <Vacio titulo="Este aviso ya no está disponible" texto="Puede haber sido pausado o dado de baja.">
        <Button asChild><Link href="/alquileres">Ver campos en alquiler</Link></Button>
      </Vacio>
    );
  }
  return <Detalle aviso={aviso} />;
}

export function PantallaAlquileres() {
  const { datos } = useDatos();
  const { modo, cambiar } = useSesion();
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [borrador, setBorrador] = useState<Filtros | null>(null);

  const lista = servicioConsultarAvisos.buscar(datos.avisos, filtros, PRECIO_SOJA_DEMO);
  const pendientes = datos.consultas.filter((q) => q.estado === "pendiente").length;
  const activos: { texto: string; claves: (keyof Filtros)[] }[] = [
    ...(filtros.minimo || filtros.maximo ? [{ texto: filtros.minimo && filtros.maximo ? `De ${filtros.minimo} a ${filtros.maximo} ha` : filtros.minimo ? `Desde ${filtros.minimo} ha` : `Hasta ${filtros.maximo} ha`, claves: ["minimo", "maximo"] as (keyof Filtros)[] }] : []),
    ...(filtros.precio ? [{ texto: `Hasta USD ${filtros.precio}/ha`, claves: ["precio"] as (keyof Filtros)[] }] : []),
    ...(filtros.contrato ? [{ texto: filtros.contrato, claves: ["contrato"] as (keyof Filtros)[] }] : []),
    ...(filtros.desde ? [{ texto: `Disponible desde ${aTextoFecha(filtros.desde)}`, claves: ["desde"] as (keyof Filtros)[] }] : []),
  ];
  const enBorrador = borrador ? servicioConsultarAvisos.buscar(datos.avisos, borrador, PRECIO_SOJA_DEMO).length : 0;
  const digitos = (v: string) => v.replace(/\D/g, "");

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto
        foto="/fotos/trigo-atardecer.jpg"
        titulo="Campos en"
        resaltado="alquiler"
        texto="Buscá un campo, evaluá si conviene y consultá al publicante."
        acciones={
          <>
            <Button asChild variant="outline" className={botonSobreFoto}><Link href="/avisos">Mis avisos y consultas{pendientes > 0 ? ` (${pendientes})` : ""}</Link></Button>
            <Button asChild size="lg" className={botonDestacado}><Link href="/avisos?tab=publicar"><Plus aria-hidden="true" />Publicar mi campo</Link></Button>
          </>
        }
      />

      <div role="search" aria-label="Buscar campos" className={cn(tarjetaClase, "flex flex-col gap-3")}>
        <div className="flex flex-wrap items-end gap-3">
          <Seleccion className="min-w-0 flex-[1_1_240px]" etiqueta="Ubicación" value={filtros.departamento} onChange={(e) => setFiltros({ ...filtros, departamento: e.target.value })} opciones={[{ valor: "", texto: "Santa Fe · todos los departamentos" }, { valor: "Caseros", texto: "Santa Fe · departamento Caseros" }, { valor: "Iriondo", texto: "Santa Fe · departamento Iriondo" }]} />
          <Button size="lg" variant="outline" onClick={() => setBorrador(filtros)}><SlidersHorizontal aria-hidden="true" />Filtros{activos.length > 0 ? ` (${activos.length})` : ""}</Button>
          <Button asChild size="lg" variant="outline"><Link href="/alquileres/evaluar">Evaluar un campo no publicado</Link></Button>
        </div>
        {activos.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {activos.map((f) => (
              <button key={f.texto} type="button" aria-label={`Quitar filtro: ${f.texto}`} onClick={() => setFiltros({ ...filtros, ...Object.fromEntries(f.claves.map((k) => [k, ""])) })} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-exito-fondo px-4 text-sm font-medium">
                {f.texto}<X aria-hidden="true" className="size-4" />
              </button>
            ))}
            <Button variant="link" onClick={() => setFiltros(SIN_FILTROS)}>Quitar todos</Button>
          </div>
        )}
      </div>

      {modo === "cargando" ? <Cargando texto="Buscando avisos…" />
        : modo === "error" ? <ErrorEstado titulo="No pudimos buscar avisos" texto="Volvé a intentar en unos segundos." alReintentar={() => cambiar({ modo: "normal" })} />
        : modo === "vacio" || lista.length === 0 ? (
          <Vacio titulo="Ningún aviso cumple los criterios" texto="Ampliá la superficie, el precio o la ubicación. También podés evaluar un campo ofrecido por fuera del sistema.">
            <Button onClick={() => setFiltros(SIN_FILTROS)}>Limpiar filtros</Button>
          </Vacio>
        ) : (
          <>
            <p role="status" className="text-sm text-texto-secundario">{lista.length === 1 ? "1 aviso publicado" : `${lista.length} avisos publicados`}. Fotos ilustrativas; avisos de ejemplo.</p>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((a) => (
                <li key={a.id}>
                  <Link href={`/alquileres/${a.id}`} className="group relative isolate flex h-80 w-full flex-col justify-end overflow-hidden rounded-3xl bg-bosque p-5 text-left text-superficie shadow-md hover:shadow-xl">
                    <Image src={fotoDeAviso(a.id)} alt="" fill sizes="(min-width: 1280px) 400px, 50vw" className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque via-bosque/80 to-bosque/0" />
                    {a.consulta && <span className="absolute right-4 top-4"><EstadoConsulta consulta={a.consulta} /></span>}
                    <span className="text-lg font-semibold leading-snug">{a.titulo}</span>
                    <span className="text-sm text-rocio">{a.zona} · ubicación aproximada</span>
                    <span className="mt-2 text-2xl font-bold text-ambar">{a.precio} {a.unidad}</span>
                    <span className="text-sm">{equivalente(a)}{equivalente(a) && " · "}{a.superficieUtilHa} ha útiles</span>
                    <span className="text-[13px] text-rocio">{a.contrato} · disponible {a.disponible}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

      {borrador && (
        <Ventana titulo="Filtros" descripcion="Los avisos en quintales se comparan por su equivalente en USD/ha." alCerrar={() => setBorrador(null)}>
          <div className="grid grid-cols-2 gap-3">
            <Entrada etiqueta="Superficie mínima (ha)" inputMode="numeric" value={borrador.minimo} onChange={(e) => setBorrador({ ...borrador, minimo: digitos(e.target.value) })} />
            <Entrada etiqueta="Superficie máxima (ha)" inputMode="numeric" value={borrador.maximo} onChange={(e) => setBorrador({ ...borrador, maximo: digitos(e.target.value) })} />
          </div>
          <Entrada etiqueta="Precio máximo (USD/ha)" inputMode="numeric" value={borrador.precio} onChange={(e) => setBorrador({ ...borrador, precio: digitos(e.target.value) })} />
          <Seleccion etiqueta="Tipo de contrato" value={borrador.contrato} onChange={(e) => setBorrador({ ...borrador, contrato: e.target.value })} opciones={[{ valor: "", texto: "Cualquiera" }, { valor: "Accidental por cosecha", texto: "Accidental por cosecha" }, { valor: "Arrendamiento", texto: "Arrendamiento" }]} />
          <Entrada etiqueta="Disponible desde" type="date" value={borrador.desde} onChange={(e) => setBorrador({ ...borrador, desde: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBorrador({ ...SIN_FILTROS, departamento: borrador.departamento })}>Limpiar</Button>
            <Button onClick={() => { setFiltros(borrador); setBorrador(null); }}>{enBorrador === 0 ? "Ningún aviso coincide" : `Ver ${enBorrador === 1 ? "1 aviso" : `${enBorrador} avisos`}`}</Button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
