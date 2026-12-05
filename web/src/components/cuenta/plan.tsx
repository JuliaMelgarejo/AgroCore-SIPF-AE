"use client";

/** CUU03 (cambiar de plan), CUU04 (cancelar) y CUU07 (contratar). */
import { useState } from "react";
import { Check, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { pasarelaPago, type EstadoPago } from "@/adaptadores/pasarela-pago";
import { PasarelaSimulada, RedireccionPago } from "./pasarela-simulada";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { ControlDemo } from "@/components/comunes/demo";
import { Mensaje, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import type { DatosDemo } from "@/datos/estado";
import { ORDEN_PLANES, RASGOS_PLAN } from "@/datos/planes-presentacion";
import { PLANES } from "@/dominio/politica-plan";
import type { NombrePlan } from "@/dominio/tipos";
import { campaniasSegunPlan, servicioCambiarPlan, servicioCancelarSuscripcion, servicioContratarSuscripcion, type TipoCambio } from "@/servicios/suscripcion";
import { cn } from "@/lib/utils";

type Paso =
  | { fase: "pago" | "redirigiendo" | "pasarela" | "procesando"; destino: NombrePlan; tipo: "contratar" | "subir" }
  | { fase: "bajar"; destino: NombrePlan }
  | { fase: "cancelar" }
  | { fase: "reactivar"; destino: NombrePlan };

const dolares = (n: number) => `USD ${n.toLocaleString("es-AR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

function ElegirCampanias({ opciones, elegidas, alCambiar }: { opciones: { id: string; nombre: string }[]; elegidas: string[]; alCambiar: (ids: string[]) => void }) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="sr-only">Campañas</legend>
      {opciones.map((c) => (
        <label key={c.id} className="flex min-h-12 items-center gap-3 rounded-xl border border-divisor px-3">
          <input type="checkbox" className="size-5 shrink-0 accent-accion" checked={elegidas.includes(c.id)} onChange={() => alCambiar(elegidas.includes(c.id) ? elegidas.filter((x) => x !== c.id) : [...elegidas, c.id])} />
          {c.nombre}
        </label>
      ))}
    </fieldset>
  );
}

export function PestaniaPlan() {
  const { datos, guardar } = useDatos();
  const { plan, cambiar } = useSesion();
  const [paso, setPaso] = useState<Paso | null>(null);
  const [acepta, setAcepta] = useState(false);
  const [errorPago, setErrorPago] = useState("");
  const [elegidas, setElegidas] = useState<string[]>([]);

  const s = datos.suscripcion;
  const actual = PLANES[plan];
  const pago = plan !== "Plano";
  const pendiente = s.pagoPendiente;
  // Si la demostración cambió de plan por fuera, un cambio programado que ya no baja deja de mostrarse.
  const programado = s.cambioProgramado && PLANES[s.cambioProgramado.plan].precioMensualUsd < actual.precioMensualUsd ? s.cambioProgramado : null;

  const cerrar = () => { setPaso(null); setAcepta(false); setErrorPago(""); setElegidas([]); };

  const elegir = (destino: NombrePlan, tipo: TipoCambio) => {
    setAcepta(false);
    setErrorPago("");
    if (tipo === "cancelar") return setPaso({ fase: "cancelar" });
    if (tipo === "bajar") {
      const cupo = PLANES[destino].limiteCampaniasActivas ?? Infinity;
      setElegidas(campaniasSegunPlan(datos, plan).activas.slice(0, cupo).map((c) => c.id));
      return setPaso({ fase: "bajar", destino });
    }
    setPaso({ fase: "pago", destino, tipo });
  };

  const importeDe = (destino: NombrePlan, tipo: "contratar" | "subir") =>
    tipo === "contratar" ? PLANES[destino].precioMensualUsd : servicioCambiarPlan.ajuste(s, plan, destino).importe;

  /** Aplica el plan pagado y, si quedaron campañas congeladas con lugar, ofrece reactivarlas (CUU07 4d). */
  const activar = (base: DatosDemo, destino: NombrePlan) => {
    const nuevos = servicioContratarSuscripcion.activar(base, plan);
    guardar(nuevos);
    cambiar({ plan: destino });
    toast.success(`Plan ${destino} activo. Se habilitaron sus prestaciones.`);
    const congeladas = campaniasSegunPlan(nuevos, destino).congeladas;
    const lugares = servicioContratarSuscripcion.lugares(nuevos, destino);
    if (congeladas.length === 0 || lugares === 0) return cerrar();
    setElegidas(congeladas.slice(0, lugares ?? congeladas.length).map((c) => c.id));
    setPaso({ fase: "reactivar", destino });
  };

  /** Primero se «sale» hacia la pasarela; el resultado lo elige la pantalla simulada. */
  const irAPasarela = () => {
    if (paso?.fase !== "pago") return;
    if (!acepta) return setErrorPago("Aceptá las condiciones para continuar.");
    const { destino, tipo } = paso;
    setErrorPago("");
    setPaso({ fase: "redirigiendo", destino, tipo });
    window.setTimeout(() => setPaso({ fase: "pasarela", destino, tipo }), 900);
  };

  /** Al volver, AgroCore espera la confirmación de la pasarela (en el producto real, el webhook). */
  const pagar = async (respuesta: EstadoPago) => {
    if (paso?.fase !== "pasarela") return;
    const { destino, tipo } = paso;
    const importe = importeDe(destino, tipo);
    setPaso({ fase: "procesando", destino, tipo });
    const { estado } = await pasarelaPago.solicitarPago(importe, respuesta);
    if (estado === "aprobado") return activar(datos, destino);
    if (estado === "pendiente") {
      guardar(servicioContratarSuscripcion.registrarPendiente(datos, { plan: destino, importe, tipo }));
      return cerrar();
    }
    setPaso({ fase: "pago", destino, tipo });
    setErrorPago("Mercado Pago rechazó el pago. Tu plan no cambió: probá con otro medio de pago.");
  };

  const programarBaja = (destino: NombrePlan) => {
    const r = servicioCambiarPlan.programarBaja(datos, destino, elegidas);
    if (!r.ok) return;
    guardar(r.datos);
    toast.success(`Cambio a ${destino} programado para el ${s.hasta}.`);
    cerrar();
  };

  const cancelar = () => {
    guardar(servicioCancelarSuscripcion.confirmar(datos));
    toast.warning(`Cancelación programada para el ${s.hasta}.`);
    cerrar();
  };

  const reactivar = (destino: NombrePlan) => {
    const r = servicioContratarSuscripcion.reactivar(datos, destino, elegidas);
    if (!r.ok) return;
    guardar(r.datos);
    toast.success(elegidas.length === 1 ? "1 campaña reactivada." : `${elegidas.length} campañas reactivadas.`);
    cerrar();
  };

  const finDePeriodo = () => {
    if (!programado) return;
    guardar(servicioCambiarPlan.aplicarFinDePeriodo(datos, plan));
    cambiar({ plan: programado.plan });
    toast.warning(`Fin del período simulado: la cuenta pasó a ${programado.plan}.`);
  };

  return (
    <div className="flex flex-col gap-5">
      {pendiente && (
        <section role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-advertencia-fondo p-5">
          <p className="text-advertencia-texto"><strong>Pago pendiente de conciliación.</strong> Mercado Pago todavía no confirmó el cobro de {dolares(pendiente.importe)} por el plan {pendiente.plan}. Seguís en {plan} y no se inicia otro cobro; te avisamos cuando se acredite.</p>
          <ControlDemo titulo="respuesta de la pasarela">
            <Button variant="ghost" size="sm" onClick={() => activar(datos, pendiente.plan)}>Acreditar el pago</Button>
          </ControlDemo>
        </section>
      )}

      {programado && (
        <section role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-advertencia-fondo p-5">
          <p className="text-advertencia-texto">
            {programado.plan === "Plano"
              ? <><strong>Cancelación programada.</strong> El {s.hasta} la cuenta pasa al plan Plano y las campañas activas se congelan.</>
              : <><strong>Cambio programado a {programado.plan}.</strong> Rige desde el {s.hasta}, sin cargo. Las campañas que no elegiste van a quedar congeladas.</>}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" onClick={() => { guardar(servicioCambiarPlan.anularProgramado(datos)); toast.success("Se anuló el cambio programado."); }}>Anular el cambio</Button>
            <ControlDemo titulo="fecha efectiva">
              <Button variant="ghost" size="sm" onClick={finDePeriodo}>Simular el fin del período</Button>
            </ControlDemo>
          </div>
        </section>
      )}

      <section aria-label="Plan vigente" className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-bosque p-6 text-superficie shadow-md">
        <div>
          <h2 className="text-sm font-normal text-rocio">Plan vigente</h2>
          <p className="text-3xl font-bold text-ambar">{plan}</p>
          <p className="text-rocio">{pago ? `${dolares(actual.precioMensualUsd)} por mes · período del ${s.desde} al ${s.hasta} · Mercado Pago` : "Gratis y sin suscripción. Con un plan pago guardás campañas, predecís y seguís tus lotes."}</p>
        </div>
        {pago && !programado && !pendiente && (
          <Button variant="outline" className="sobre-oscuro rounded-full border-superficie/60 bg-transparent text-superficie hover:bg-bosque-suave hover:text-superficie" onClick={() => elegir("Plano", "cancelar")}>Cancelar suscripción</Button>
        )}
      </section>

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ORDEN_PLANES.map((nombre) => {
          const tipo = servicioCambiarPlan.tipo(plan, nombre);
          const texto = tipo === "contratar" ? `Contratar ${nombre}` : tipo === "subir" ? `Pasar a ${nombre}` : tipo === "bajar" ? `Bajar a ${nombre}` : "Cancelar suscripción";
          return (
            <li key={nombre} aria-current={tipo === null ? "true" : undefined} className={cn(tarjetaClase, "flex flex-col gap-4", tipo === null && "ring-2 ring-accion")}>
              <div>
                <p className="flex items-center justify-between gap-2"><span className="text-lg font-semibold text-titulo">{nombre}</span>{tipo === null && <Insignia tono="exito">Tu plan</Insignia>}</p>
                <p><span className="text-3xl font-bold tabular-nums">{PLANES[nombre].precioMensualUsd ? dolares(PLANES[nombre].precioMensualUsd) : "Gratis"}</span> <span className="text-sm text-texto-secundario">{PLANES[nombre].precioMensualUsd ? "por mes" : ""}</span></p>
              </div>
              <ul className="flex flex-1 flex-col gap-2 text-sm">
                {RASGOS_PLAN[nombre].map((r) => <li key={r} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accion" />{r}</li>)}
              </ul>
              {tipo !== null && (
                <Button variant={tipo === "contratar" || tipo === "subir" ? "default" : "outline"} className="rounded-full" disabled={!!pendiente || (!!programado && programado.plan === nombre)} onClick={() => elegir(nombre, tipo)}>{texto}</Button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="max-w-[80ch] text-[13px] text-texto-secundario">Precios mensuales en dólares, sin impuestos. Se cobran por adelantado con Mercado Pago y se renuevan automáticamente. Subir de plan es inmediato y se cobra la diferencia proporcional; bajar rige al terminar el período.</p>

      {paso?.fase === "redirigiendo" && <RedireccionPago texto="Te llevamos a Mercado Pago para pagar. AgroCore no ve los datos de tu tarjeta." />}
      {paso?.fase === "pasarela" && (
        <PasarelaSimulada
          importe={`${dolares(importeDe(paso.destino, paso.tipo))} + impuestos`}
          concepto={paso.tipo === "contratar" ? `AgroCore · plan ${paso.destino}, primer mes` : `AgroCore · paso a ${paso.destino}, ajuste del período`}
          alElegir={pagar}
          alVolver={() => { setPaso({ fase: "pago", destino: paso.destino, tipo: paso.tipo }); setErrorPago(""); toast.info("Volviste sin pagar: no se hizo ningún cobro."); }}
        />
      )}
      {(paso?.fase === "pago" || paso?.fase === "procesando") && (() => {
        const { destino, tipo } = paso;
        const a = servicioCambiarPlan.ajuste(s, plan, destino);
        const procesando = paso.fase === "procesando";
        return (
          <Ventana titulo={tipo === "contratar" ? `Contratar el plan ${destino}` : `Pasar de ${plan} a ${destino}`} descripcion={tipo === "contratar" ? "El primer mes se cobra ahora y la suscripción se renueva sola." : "El cambio es inmediato y hoy pagás solo la diferencia."} alCerrar={() => { if (!procesando) cerrar(); }}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl bg-superficie-hundida p-4 text-sm">
              <dt className="text-texto-secundario">{tipo === "contratar" ? "Primer mes" : "A pagar hoy"}</dt>
              <dd className="text-right text-lg font-bold tabular-nums">{dolares(importeDe(destino, tipo))} + impuestos</dd>
              {tipo === "subir" && <><dt className="text-texto-secundario">Cálculo</dt><dd className="text-right">{dolares(a.diferencia)} × {a.restantes} días restantes ÷ {a.total} del período</dd></>}
              <dt className="text-texto-secundario">Medio de pago</dt><dd className="text-right">Tarjeta de crédito, débito u otro medio, en Mercado Pago</dd>
            </dl>
            {procesando ? (
              <p role="status" className="flex items-center gap-2.5 rounded-xl bg-info-fondo p-4 text-info-texto"><LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />Volviste a AgroCore. Esperando que Mercado Pago confirme el pago…</p>
            ) : (
              <>
                <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-5 shrink-0 accent-accion" checked={acepta} onChange={(e) => { setAcepta(e.target.checked); setErrorPago(""); }} />Acepto las condiciones de la suscripción y la renovación automática.</label>
                {errorPago && <Mensaje tono="error">{errorPago}</Mensaje>}
                <div className="flex flex-wrap justify-end gap-2.5">
                  <Button variant="outline" onClick={cerrar}>Cancelar</Button>
                  <Button onClick={irAPasarela}>Ir a Mercado Pago para pagar</Button>
                </div>
              </>
            )}
          </Ventana>
        );
      })()}

      {paso?.fase === "bajar" && (() => {
        const { destino } = paso;
        const activas = campaniasSegunPlan(datos, plan).activas;
        const cupo = PLANES[destino].limiteCampaniasActivas;
        const hayQueElegir = cupo !== null && activas.length > cupo;
        const excede = hayQueElegir && elegidas.length > cupo;
        return (
          <Ventana titulo={`Bajar a ${destino}`} descripcion={`El cambio rige el ${s.hasta}, al terminar el período pagado, sin ajuste a pagar.`} alCerrar={cerrar}>
            {hayQueElegir && (
              <>
                <p>{destino} admite {cupo} campañas activas y tenés {activas.length}. Elegí cuáles siguen activas: las demás van a quedar congeladas, en solo lectura.</p>
                <ElegirCampanias opciones={activas} elegidas={elegidas} alCambiar={setElegidas} />
                {excede && <Mensaje tono="error">Elegí como máximo {cupo}.</Mensaje>}
              </>
            )}
            <div className="flex flex-wrap justify-end gap-2.5">
              <Button variant="outline" onClick={cerrar}>Cancelar</Button>
              <Button disabled={excede} onClick={() => programarBaja(destino)}>Programar el cambio</Button>
            </div>
          </Ventana>
        );
      })()}

      {paso?.fase === "cancelar" && (
        <Ventana titulo="¿Cancelar la suscripción?" descripcion="No tiene penalidad y no se reembolsa el período en curso." alCerrar={cerrar}>
          <ul className="flex list-disc flex-col gap-1.5 pl-5">
            <li>La cancelación rige al terminar el período pagado, el {s.hasta}.</li>
            <li>Desde esa fecha la cuenta pasa al plan Plano y las campañas activas quedan congeladas, en solo lectura.</li>
            <li>Tus datos se conservan durante dos años y se reactivan al contratar un plan pago con cupo.</li>
          </ul>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={cerrar}>Mantener mi plan</Button>
            <Button className="bg-error-texto hover:bg-error-texto/90" onClick={cancelar}>Cancelar suscripción</Button>
          </div>
        </Ventana>
      )}

      {paso?.fase === "reactivar" && (() => {
        const { destino } = paso;
        const congeladas = campaniasSegunPlan(datos, destino).congeladas;
        const lugares = servicioContratarSuscripcion.lugares(datos, destino);
        const excede = lugares !== null && elegidas.length > lugares;
        return (
          <Ventana titulo="Elegí las campañas a reactivar" descripcion={`Tenés ${congeladas.length === 1 ? "1 campaña congelada" : `${congeladas.length} campañas congeladas`}. ${lugares === null ? `El plan ${destino} no tiene límite.` : `Con ${destino} podés reactivar hasta ${lugares}.`}`} alCerrar={cerrar}>
            <ElegirCampanias opciones={congeladas} elegidas={elegidas} alCambiar={setElegidas} />
            {excede && <Mensaje tono="error">Elegí como máximo {lugares}.</Mensaje>}
            <div className="flex flex-wrap justify-end gap-2.5">
              <Button variant="outline" onClick={cerrar}>Dejarlas congeladas</Button>
              <Button disabled={excede || elegidas.length === 0} onClick={() => reactivar(destino)}>Reactivar</Button>
            </div>
          </Ventana>
        );
      })()}
    </div>
  );
}
