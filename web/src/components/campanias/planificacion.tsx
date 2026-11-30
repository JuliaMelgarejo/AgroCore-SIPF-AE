"use client";

/** CUU13: planificación por lote y registro de siembra. */
import { useState } from "react";
import { Pencil, Sprout } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CULTIVARES, type Especie } from "@/datos/catalogo-demo";
import { HOY_DEMO } from "@/datos/demo";
import { numero } from "@/dominio/calculos";
import { aIso } from "@/dominio/fechas";
import type { Planificacion } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioModificarPlanificacion, type CambioPlanificacion } from "@/servicios/gestionar-campania";

type Tipo = "editar" | "siembra";

function DialogoPlanificacion({ tipo, planificacion: p, campania, alCerrar }: { tipo: Tipo; planificacion: Planificacion; campania: CampaniaVista; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const lote = lotePorId(p.loteId);
  const siembra = tipo === "siembra";
  const [cambio, setCambio] = useState<CambioPlanificacion>({ cultivar: p.cultivar, fecha: aIso(siembra ? HOY_DEMO : p.fechaPrevista), densidad: String(p.densidad), superficie: String(p.superficieHa) });
  const v = servicioModificarPlanificacion.validar(datos, p.id, cambio, lote.superficieHa, siembra);
  const cambia = !siembra && servicioModificarPlanificacion.cambia(p, cambio);
  const vigentes = datos.predicciones.filter((x) => x.planificacionId === p.id && x.version === p.version).length;

  const confirmar = () => {
    const servicio = siembra ? servicioModificarPlanificacion.registrarSiembra.bind(servicioModificarPlanificacion) : servicioModificarPlanificacion.modificar.bind(servicioModificarPlanificacion);
    const r = servicio(datos, p.id, cambio, lote.superficieHa);
    if (!r.ok) return;
    guardar(r.datos);
    alCerrar();
    if (siembra) toast.success(campania.estado === "En planificación" ? "Siembra registrada: la campaña pasó a En curso." : "Siembra registrada.");
    else if (cambia) toast.success(`Se guardó la versión ${p.version + 1} de la planificación.`);
    else toast.info("No había cambios para guardar.");
  };

  return (
    <Dialog open onOpenChange={(a) => !a && alCerrar()}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto rounded-2xl p-6 sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl">{siembra ? "Registrar siembra" : "Modificar planificación"} · {lote.nombre}</DialogTitle>
          <DialogDescription>{siembra ? "Al registrar la primera siembra, la campaña pasa a En curso." : "Cada cambio guarda una versión nueva. Las predicciones anteriores conservan sus entradas."}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {!siembra && <Seleccion etiqueta="Cultivar" value={cambio.cultivar} onChange={(e) => setCambio({ ...cambio, cultivar: e.target.value })} opciones={CULTIVARES[campania.especie as Especie].map((c) => ({ valor: c, texto: c }))} />}
          <Entrada etiqueta={siembra ? "Fecha real de siembra" : "Siembra prevista"} type="date" max={siembra ? aIso(HOY_DEMO) : undefined} value={cambio.fecha} onChange={(e) => setCambio({ ...cambio, fecha: e.target.value })} />
          <Entrada etiqueta={`Densidad (${p.unidadDensidad})`} type="number" min="0" value={cambio.densidad} onChange={(e) => setCambio({ ...cambio, densidad: e.target.value })} />
          <Entrada etiqueta={siembra ? "Superficie sembrada (ha)" : "Superficie a sembrar (ha)"} type="number" min="0" value={cambio.superficie} onChange={(e) => setCambio({ ...cambio, superficie: e.target.value })} />
        </div>
        {cambia && vigentes > 0 && <Mensaje tono="advertencia">{vigentes === 1 ? "La predicción vigente de este lote quedará como histórica." : `${vigentes} predicciones vigentes quedarán como históricas.`}</Mensaje>}
        {v.error && <Mensaje tono="error">{v.error}</Mensaje>}
        {v.advertencia && <Mensaje tono="advertencia">{v.advertencia}</Mensaje>}
        <DialogFooter>
          <Button variant="outline" onClick={alCerrar}>Cancelar</Button>
          <Button disabled={!!v.error} onClick={confirmar}>{siembra ? "Registrar siembra" : "Guardar versión nueva"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PestaniaPlanificacion({ campania, editable }: { campania: CampaniaVista; editable: boolean }) {
  const [abierto, setAbierto] = useState<{ tipo: Tipo; id: string } | null>(null);
  const planificaciones = campania.resumen.lotes.map((l) => l.planificacion);
  const enDialogo = planificaciones.find((p) => p.id === abierto?.id);

  return (
    <section aria-labelledby="t-plan" className="flex flex-col gap-4">
      <h2 id="t-plan" className="text-2xl text-titulo">Planificación por lote</h2>
      <ul className="grid gap-4 lg:grid-cols-2">
        {planificaciones.map((p) => {
          const nombre = lotePorId(p.loteId).nombre;
          return (
            <li key={p.id} className={cn(tarjetaClase, "flex flex-col gap-4")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg">{nombre}</h3>
                <span className="flex gap-1.5">
                  <Insignia tono={p.fechaSiembra ? "exito" : "advertencia"}>{p.fechaSiembra ? "Sembrado" : "Siembra prevista"}</Insignia>
                  <Insignia>Versión {p.version}</Insignia>
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {([
                  ["Cultivar", p.cultivar], [p.fechaSiembra ? "Fecha de siembra" : "Fecha prevista", p.fechaSiembra ?? p.fechaPrevista],
                  ["Densidad", `${numero(p.densidad)} ${p.unidadDensidad}`], ["Superficie", `${p.superficieHa} ha`], ["Antecesor", p.antecesor],
                ]).map(([dato, valor]) => (
                  <div key={dato}><dt className="text-xs text-texto-secundario">{dato}</dt><dd className="font-semibold">{valor}</dd></div>
                ))}
              </dl>
              {editable ? (
                <div className="mt-auto flex flex-wrap gap-2">
                  {/* TODO(CUU13): los casos no precisan si una planificación sembrada admite cambios; se bloquea. */}
                  {!p.fechaSiembra && (
                    <>
                      <Button onClick={() => setAbierto({ tipo: "siembra", id: p.id })} aria-label={`Registrar siembra de ${nombre}`}><Sprout aria-hidden="true" />Registrar siembra</Button>
                      <Button variant="outline" onClick={() => setAbierto({ tipo: "editar", id: p.id })} aria-label={`Modificar planificación de ${nombre}`}><Pencil aria-hidden="true" />Modificar</Button>
                    </>
                  )}
                </div>
              ) : (
                <p className="mt-auto text-[13px] text-texto-secundario">Solo lectura</p>
              )}
            </li>
          );
        })}
      </ul>
      {abierto && enDialogo && <DialogoPlanificacion key={`${abierto.tipo}-${abierto.id}`} tipo={abierto.tipo} planificacion={enDialogo} campania={campania} alCerrar={() => setAbierto(null)} />}
    </section>
  );
}
