"use client";

/** CUU25: evaluar y habilitar una versión de modelo predictivo (RN20). */
import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia, type Tono } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { AMBITOS_HABILITABLES, CONJUNTOS_EVALUACION } from "@/datos/consola-demo";
import { ESPECIES } from "@/datos/catalogo-demo";
import { PRECISION_MINIMA, modeloHabilitado, porcentaje } from "@/dominio/modelos";
import type { EvaluacionModelo, VersionModelo } from "@/dominio/tipos";
import { servicioHabilitarModelo } from "@/servicios/consola";
import { cn } from "@/lib/utils";

const TONOS: Record<VersionModelo["estado"], Tono> = { Habilitada: "exito", Anterior: "neutro", Candidata: "info", "Evaluada sin habilitar": "advertencia", "Datos incompatibles": "error" };

type Fase = { tipo: "conjunto" } | { tipo: "evaluando" } | { tipo: "resultado"; evaluacion: EvaluacionModelo } | { tipo: "rechazo"; motivo: string };

function Metricas({ e }: { e: EvaluacionModelo }) {
  const filas = [
    ["Precisión", porcentaje(e.precision)],
    ["Error medio absoluto", e.errorMedio],
    ["Rindes reales entre P10 y P90", e.cobertura],
    ["Población", e.poblacion],
    ["Período de evaluación", e.periodo],
  ];
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-x-4 gap-y-2 rounded-xl bg-superficie-hundida p-4 text-sm">
      {filas.map(([nombre, valor]) => (
        <div key={nombre} className="col-span-2 grid grid-cols-subgrid">
          <dt className="text-texto-secundario">{nombre}</dt>
          <dd className="text-right font-semibold">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

function Evaluacion({ modelo, alCerrar }: { modelo: VersionModelo; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const { rol } = useSesion();
  const [conjunto, setConjunto] = useState(CONJUNTOS_EVALUACION[0].id);
  const [fase, setFase] = useState<Fase>({ tipo: "conjunto" });
  const [ambito, setAmbito] = useState(AMBITOS_HABILITABLES[0]);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(espera.current), []);

  const evaluar = () => {
    setFase({ tipo: "evaluando" });
    espera.current = setTimeout(() => {
      const r = servicioHabilitarModelo.evaluar(datos, rol, modelo.id, conjunto);
      guardar(r.datos);
      setFase(r.ok ? { tipo: "resultado", evaluacion: r.evaluacion } : { tipo: "rechazo", motivo: r.error });
    }, 1300);
  };

  const habilitar = () => {
    const r = servicioHabilitarModelo.habilitar(datos, rol, modelo.id, ambito);
    if (!r.ok) return setFase({ tipo: "rechazo", motivo: r.error });
    guardar(r.datos);
    toast.success(`${modelo.especie} ${modelo.version} habilitada para ${ambito}. La versión anterior se conserva.`);
    alCerrar();
  };

  const incumplido = fase.tipo === "resultado" ? servicioHabilitarModelo.criterioIncumplido(fase.evaluacion) : null;

  return (
    <Ventana titulo={`Evaluar ${modelo.especie} ${modelo.version}`} descripcion={`Para habilitarla necesita al menos ${PRECISION_MINIMA} % de precisión sobre datos que no se usaron para entrenarla.`} alCerrar={() => { if (fase.tipo !== "evaluando") alCerrar(); }}>
      {fase.tipo === "conjunto" && (
        <>
          <Seleccion etiqueta="Conjunto de evaluación" value={conjunto} onChange={(e) => setConjunto(e.target.value)} opciones={CONJUNTOS_EVALUACION.map((c) => ({ valor: c.id, texto: c.texto }))} />
          <p className="text-sm text-texto-secundario">Se valida que los datos sean compatibles con la versión y que estén separados de los de entrenamiento.</p>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={alCerrar}>Cancelar</Button>
            <Button onClick={evaluar}>Evaluar</Button>
          </div>
        </>
      )}
      {fase.tipo === "evaluando" && (
        <p role="status" className="flex items-center gap-2.5 rounded-xl bg-info-fondo p-4 text-info-texto"><LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />Evaluando la versión sobre el conjunto…</p>
      )}
      {fase.tipo === "resultado" && (
        <>
          <Metricas e={fase.evaluacion} />
          <p className="text-[13px] text-texto-secundario">La precisión es 100 % menos el error porcentual absoluto medio del P50.</p>
          {incumplido ? (
            <>
              <Mensaje tono="error">{incumplido}</Mensaje>
              <Button variant="outline" className="justify-self-end" onClick={alCerrar}>Cerrar</Button>
            </>
          ) : (
            <>
              <Seleccion etiqueta="Ámbito a habilitar" value={ambito} onChange={(e) => setAmbito(e.target.value)} opciones={AMBITOS_HABILITABLES.map((a) => ({ valor: a, texto: a }))} />
              <p className="text-sm">Al habilitarla se usa en las predicciones nuevas. La versión anterior y sus predicciones se conservan.</p>
              <div className="flex flex-wrap justify-end gap-2.5">
                <Button variant="outline" onClick={() => { toast.info("La evaluación quedó registrada sin habilitar la versión."); alCerrar(); }}>No habilitar</Button>
                <Button onClick={habilitar}>Habilitar versión</Button>
              </div>
            </>
          )}
        </>
      )}
      {fase.tipo === "rechazo" && (
        <>
          <Mensaje tono="error">{fase.motivo}</Mensaje>
          <Button variant="outline" className="justify-self-end" onClick={alCerrar}>Cerrar</Button>
        </>
      )}
    </Ventana>
  );
}

export function SeccionModelos() {
  const { datos } = useDatos();
  const [elegido, setElegido] = useState<string | null>(null);
  const modelo = datos.modelos.find((m) => m.id === elegido);
  const candidatas = datos.modelos.filter((m) => m.estado !== "Habilitada" && m.estado !== "Anterior");
  const anteriores = datos.modelos.filter((m) => m.estado === "Anterior");

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="t-habilitadas" className="flex flex-col gap-3">
        <h2 id="t-habilitadas" className="text-xl text-titulo">Versiones habilitadas</h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {ESPECIES.map((especie) => {
            const m = modeloHabilitado(datos.modelos, especie);
            return (
              <li key={especie} className={cn("flex flex-col gap-1 rounded-3xl p-5 shadow-md", m ? "bg-superficie" : "border border-dashed border-borde-control bg-superficie")}>
                <h3 className="text-base font-semibold text-titulo">{especie}</h3>
                {m ? (
                  <>
                    <p className="text-3xl font-bold tabular-nums">{porcentaje(m.precision!)}</p>
                    <p className="text-sm">Versión {m.version.slice(1)} · {m.ambito}</p>
                    <p className="text-[13px] text-texto-secundario">Habilitada desde el {m.desde}</p>
                  </>
                ) : <p className="text-sm text-texto-secundario">Sin versión habilitada: no se generan predicciones nuevas.</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="t-candidatas" className="flex flex-col gap-3">
        <h2 id="t-candidatas" className="text-xl text-titulo">Versiones candidatas</h2>
        {candidatas.length === 0 && <p className="text-texto-secundario">No hay versiones pendientes de habilitar.</p>}
        <ul className="grid gap-4 lg:grid-cols-3">
          {candidatas.map((m) => (
            <li key={m.id} className={cn(tarjetaClase, "flex flex-col gap-3")}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-lg text-titulo">{m.especie} {m.version}</h3>
                <Insignia tono={TONOS[m.estado]}>{m.estado}</Insignia>
              </div>
              <p className="text-sm">{m.detalle}</p>
              {m.evaluacion && <p className="text-[13px] text-texto-secundario">Evaluada el {m.evaluacion.fecha}: precisión {porcentaje(m.evaluacion.precision)}, error medio {m.evaluacion.errorMedio}.</p>}
              <Button variant={m.estado === "Candidata" ? "default" : "outline"} className="mt-auto" aria-label={`Evaluar ${m.especie} ${m.version}`} onClick={() => setElegido(m.id)}>{m.estado === "Candidata" ? "Evaluar" : "Volver a evaluar"}</Button>
            </li>
          ))}
        </ul>
      </section>

      {anteriores.length > 0 && (
        <section aria-labelledby="t-anteriores" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h2 id="t-anteriores" className="text-xl text-titulo">Versiones anteriores</h2>
          <ul className="divide-y divide-divisor">
            {anteriores.map((m) => (
              <li key={m.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                <span><strong>{m.especie} {m.version}</strong> · {m.ambito}</span>
                <span className="text-texto-secundario">Precisión {porcentaje(m.precision!)} · sus predicciones se conservan</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {modelo && <Evaluacion key={modelo.id} modelo={modelo} alCerrar={() => setElegido(null)} />}
    </div>
  );
}
