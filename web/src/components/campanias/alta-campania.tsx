"use client";

/** CUU05: alta de campaña en tres pasos. */
import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Sprout } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Cargando, ErrorEstado, Limite } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { useSesion } from "@/components/comunes/sesion";
import { establecimientoPorId, plural } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { CICLOS, CULTIVARES, DENSIDAD, ESPECIES, esEspecie, type Especie } from "@/datos/catalogo-demo";
import { CICLO_DEMO, PRIORIDAD_CUPO_DEMO } from "@/datos/demo";
import { numero } from "@/dominio/calculos";
import { aTextoFecha } from "@/dominio/fechas";
import { politicaPlan } from "@/dominio/politica-plan";
import { cn } from "@/lib/utils";
import { servicioRegistrarCampania, type LotePlanificado } from "@/servicios/registrar-campania";

const FOTOS: Partial<Record<Especie, string>> = { Soja: "/fotos/soja.jpg", "Maíz": "/fotos/maiz.jpg", Trigo: "/fotos/cosecha.jpg" };
const PASOS = ["Datos de la campaña", "Lotes y planificación", "Resumen"];

export function AltaCampania({ especieInicial, cultivarInicial }: { especieInicial?: string; cultivarInicial?: string }) {
  const router = useRouter();
  const { datos, guardar } = useDatos();
  const { plan, modo, capacidades, cambiar } = useSesion();
  const [paso, setPaso] = useState(1);
  const [especie, setEspecie] = useState<Especie | "">(esEspecie(especieInicial) ? especieInicial : "");
  // Cultivar elegido desde la ficha: se propone en cada lote mientras no se cambie la especie.
  const cultivarPropuesto = especie && cultivarInicial && especie === especieInicial && CULTIVARES[especie].includes(cultivarInicial) ? cultivarInicial : null;
  const [ciclo, setCiclo] = useState(CICLO_DEMO);
  const [nombre, setNombre] = useState("");
  const [lotes, setLotes] = useState<Record<string, LotePlanificado>>({});
  const [error, setError] = useState("");

  const bloqueo = servicioRegistrarCampania.bloqueo(plan, datos, ciclo);
  const agricolas = repositorioBaseProductiva.lotes().filter((l) => l.aptitud === "Agrícola");
  const elegidos = agricolas.filter((l) => lotes[l.id]);
  const nombreFinal = nombre.trim() || `${especie} ${ciclo}`;
  const cupos = politicaPlan.cupos(plan, datos.campanias, ciclo, PRIORIDAD_CUPO_DEMO);

  const irAPaso = (n: number) => {
    setError("");
    setPaso(n);
    window.scrollTo({ top: 0 });
  };

  const alternar = (id: string) => {
    setError("");
    setLotes((previos) => {
      const copia = { ...previos };
      if (copia[id]) delete copia[id];
      else {
        const lote = repositorioBaseProductiva.lotes().find((l) => l.id === id)!;
        copia[id] = { cultivar: cultivarPropuesto ?? CULTIVARES[especie as Especie][0], fecha: "", densidad: String(DENSIDAD[especie as Especie].sugerida), superficie: String(lote.superficieHa), antecesor: lote.antecesor };
      }
      return copia;
    });
  };
  const cambiarLote = (id: string, cambios: Partial<LotePlanificado>) => {
    setError("");
    setLotes((previos) => ({ ...previos, [id]: { ...previos[id], ...cambios } }));
  };

  const revisar = () => {
    if (elegidos.length === 0) return setError("Elegí al menos un lote.");
    if (elegidos.some((l) => servicioRegistrarCampania.validarLote(datos, l, ciclo, lotes[l.id]).error)) return setError("Corregí los datos marcados antes de continuar.");
    irAPaso(3);
  };

  const confirmar = () => {
    const r = servicioRegistrarCampania.registrar(datos, plan, { nombre: nombreFinal, especie: especie as Especie, cicloAgricola: ciclo, lotes }, agricolas);
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    toast.success(`Campaña «${nombreFinal}» registrada en planificación.`);
    router.push(`/campanias/${r.id}/resumen`);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      <Link href="/inicio" className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-accion hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />Inicio
      </Link>
      <h1 className="-mt-2 text-3xl font-medium text-titulo md:text-4xl">Nueva <strong className="font-bold">campaña</strong></h1>

      {modo === "cargando" && <Cargando texto="Cargando tus lotes y cupos…" />}
      {modo === "error" && <ErrorEstado titulo="No pudimos preparar el alta" texto="No se registró ninguna campaña. Volvé a intentar." alReintentar={() => cambiar({ modo: "normal" })} />}

      {(modo === "normal" || modo === "vacio") && (
        bloqueo && paso === 1 && (plan === "Plano" || ciclo === CICLO_DEMO) ? (
          <Limite tipo="limite" titulo={bloqueo.titulo} texto={bloqueo.texto}>
            {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
            <Button asChild variant="outline"><Link href="/inicio">Volver a mis campañas</Link></Button>
          </Limite>
        ) : modo === "vacio" || agricolas.length === 0 ? (
          <Limite tipo="limite" titulo="Primero registrá tus lotes" texto="Para planificar una campaña, la cuenta tiene que tener lotes agrícolas registrados.">
            <Button asChild><Link href="/campos">Ir a Campos</Link></Button>
          </Limite>
        ) : (
          <>
            <ol aria-label="Pasos" className="grid grid-cols-3 gap-2">
              {PASOS.map((texto, i) => {
                const n = i + 1;
                return (
                  <li key={texto} aria-current={paso === n ? "step" : undefined} className="flex flex-col gap-2">
                    <span aria-hidden="true" className={cn("h-1.5 rounded-full", paso >= n ? "bg-accion" : "bg-divisor")} />
                    <span className={cn("flex items-center gap-1.5 text-[13px] leading-snug", paso === n ? "font-semibold" : "text-texto-secundario")}>
                      {paso > n ? <Check aria-hidden="true" className="size-4 shrink-0 text-accion" /> : <span>{n}.</span>}
                      {texto}
                    </span>
                  </li>
                );
              })}
            </ol>

            {paso === 1 && (
              <form
                className={cn(tarjetaClase, "flex flex-col gap-5")}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!especie) return setError("Elegí la especie para continuar.");
                  irAPaso(2);
                }}
              >
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-sm font-semibold">Especie</legend>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {ESPECIES.map((e) => (
                      <label key={e} className={cn("relative isolate flex h-28 cursor-pointer items-end overflow-hidden rounded-2xl bg-bosque p-3 font-semibold text-superficie ring-offset-2 has-focus-visible:ring-4 has-focus-visible:ring-accion", especie === e && "ring-4 ring-ambar")}>
                        <input type="radio" name="especie" value={e} checked={especie === e} onChange={() => { setEspecie(e); setLotes({}); setError(""); }} className="sr-only" />
                        {FOTOS[e] ? <Image src={FOTOS[e]!} alt="" fill sizes="220px" className="-z-20 object-cover" /> : <Sprout aria-hidden="true" className="absolute right-3 top-3 -z-20 size-12 text-bosque-borde" />}
                        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque/95 to-transparent" />
                        <span className="flex items-center gap-1.5">{especie === e && <Check aria-hidden="true" className="size-4 text-ambar" />}{e}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-4 md:grid-cols-2">
                  <Seleccion etiqueta="Ciclo agrícola" value={ciclo} onChange={(e) => { setCiclo(e.target.value); setLotes({}); }} opciones={CICLOS} />
                  <Entrada etiqueta="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder={especie ? `${especie} ${ciclo}` : "Por ejemplo: Soja de primera 2026/27"} ayuda="Si lo dejás vacío, usamos la especie y el ciclo." />
                </div>
                {bloqueo && <Mensaje tono="advertencia">{bloqueo.titulo}. {bloqueo.texto}</Mensaje>}
                <Mensaje tono="info">
                  Plan {plan}: {cupos.map((c) => `${c.etiqueta.toLowerCase()} ${c.limite === null ? `${c.usado}, sin límite` : `${c.usado} de ${c.limite}`}`).join(" · ")}.
                </Mensaje>
                {error && <Mensaje tono="error">{error}</Mensaje>}
                <div className="flex justify-end gap-2.5">
                  <Button asChild variant="outline"><Link href="/inicio">Cancelar</Link></Button>
                  <Button type="submit" disabled={!!bloqueo}>Continuar</Button>
                </div>
              </form>
            )}

            {paso === 2 && especie && (
              <div className="flex flex-col gap-3">
                <p className="text-texto-secundario">Elegí los lotes y completá la planificación de cada uno. Solo aparecen cultivares de {especie.toLowerCase()}.</p>
                {agricolas.map((l) => {
                  const x = lotes[l.id];
                  const v = x ? servicioRegistrarCampania.validarLote(datos, l, ciclo, x) : null;
                  return (
                    <section key={l.id} aria-label={`Lote ${l.nombre}`} className={cn("rounded-2xl bg-superficie p-4 shadow-sm", x && "ring-2 ring-accion")}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3">
                        <input type="checkbox" checked={!!x} onChange={() => alternar(l.id)} className="size-5 accent-accion" />
                        <span className="flex flex-col">
                          <span className="font-semibold">{l.nombre} · {l.superficieHa} ha</span>
                          <span className="text-[13px] text-texto-secundario">{establecimientoPorId(l.establecimientoId).nombre} · antecesor {l.antecesor}</span>
                        </span>
                      </label>
                      {x && (
                        <div className="mt-3 flex flex-col gap-3">
                          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <Seleccion etiqueta="Cultivar" value={x.cultivar} onChange={(e) => cambiarLote(l.id, { cultivar: e.target.value })} opciones={CULTIVARES[especie].map((c) => ({ valor: c, texto: c }))} />
                            <Entrada etiqueta="Siembra prevista" type="date" value={x.fecha} onChange={(e) => cambiarLote(l.id, { fecha: e.target.value })} />
                            <Entrada etiqueta={`Densidad (${DENSIDAD[especie].unidad})`} type="number" min="0" inputMode="numeric" value={x.densidad} onChange={(e) => cambiarLote(l.id, { densidad: e.target.value })} />
                            <Entrada etiqueta="Superficie a sembrar (ha)" type="number" min="0" inputMode="decimal" value={x.superficie} onChange={(e) => cambiarLote(l.id, { superficie: e.target.value })} />
                            <Entrada etiqueta="Antecesor" value={x.antecesor} onChange={(e) => cambiarLote(l.id, { antecesor: e.target.value })} />
                          </div>
                          {/* La falta de fecha recién se marca al intentar avanzar. */}
                          {v?.error && (x.fecha || error) && <Mensaje tono="error">{v.error}</Mensaje>}
                          {v?.advertencia && <Mensaje tono="advertencia">{v.advertencia}</Mensaje>}
                        </div>
                      )}
                    </section>
                  );
                })}
                {error && <Mensaje tono="error">{error}</Mensaje>}
                <div className="flex flex-wrap justify-between gap-2.5">
                  <Button variant="outline" onClick={() => irAPaso(1)}>Atrás</Button>
                  <Button onClick={revisar}>Revisar resumen</Button>
                </div>
              </div>
            )}

            {paso === 3 && especie && (
              <section aria-label="Resumen" className={cn(tarjetaClase, "flex flex-col gap-4")}>
                <div>
                  <h2 className="text-2xl text-titulo">{nombreFinal}</h2>
                  <p className="text-texto-secundario">
                    {especie} · ciclo {ciclo} · {numero(elegidos.reduce((a, l) => a + Number(lotes[l.id].superficie), 0))} ha en {plural(elegidos.length, "lote", "lotes")}. Se registra En planificación.
                  </p>
                </div>
                <ul className="flex flex-col divide-y divide-divisor">
                  {elegidos.map((l) => {
                    const x = lotes[l.id];
                    return (
                      <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                        <span><strong>{l.nombre}</strong> · {x.cultivar}</span>
                        <span className="text-sm text-texto-secundario">Siembra {aTextoFecha(x.fecha)} · {numero(Number(x.densidad))} {DENSIDAD[especie].unidad} · {x.superficie} ha</span>
                      </li>
                    );
                  })}
                </ul>
                {error && <Mensaje tono="error">{error}</Mensaje>}
                <div className="flex flex-wrap justify-between gap-2.5">
                  <Button variant="outline" onClick={() => irAPaso(2)}>Atrás</Button>
                  <Button onClick={confirmar}>Confirmar campaña</Button>
                </div>
              </section>
            )}
          </>
        )
      )}
    </div>
  );
}
