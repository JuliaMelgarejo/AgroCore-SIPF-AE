"use client";

/** CUU24: actualizar los datos de una fuente externa. */
import { useState } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { proveedorExterno, type LoteCarga, type RespuestaProveedor } from "@/adaptadores/proveedor-externo";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { ControlDemo } from "@/components/comunes/demo";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { numero } from "@/dominio/calculos";
import { aIso, aTextoFecha } from "@/dominio/fechas";
import type { FuenteDatos } from "@/dominio/tipos";
import { servicioActualizarFuente } from "@/servicios/consola";
import { cn } from "@/lib/utils";

const RESPUESTA_INICIAL: Record<string, RespuestaProveedor> = { a3: "sin-respuesta", sg: "ya-incorporados", inta: "ya-incorporados" };

type Fase = { tipo: "pedido" } | { tipo: "obteniendo" } | { tipo: "resumen"; lote: LoteCarga } | { tipo: "sin-respuesta" } | { tipo: "sin-novedades"; cantidad: number };

function Actualizacion({ fuente, alCerrar }: { fuente: FuenteDatos; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const { rol } = useSesion();
  const [desde, setDesde] = useState(fuente.desde);
  const [hasta, setHasta] = useState(fuente.hasta);
  const [respuesta, setRespuesta] = useState<RespuestaProveedor>(RESPUESTA_INICIAL[fuente.id] ?? "novedades");
  const [fase, setFase] = useState<Fase>({ tipo: "pedido" });
  const [error, setError] = useState("");

  const obtener = async (e: React.FormEvent) => {
    e.preventDefault();
    const motivo = servicioActualizarFuente.validarPeriodo(desde, hasta);
    if (motivo) return setError(motivo);
    setError("");
    setFase({ tipo: "obteniendo" });
    const lote = await proveedorExterno.obtener(fuente.id, desde, hasta, respuesta);
    if (!lote) {
      guardar(servicioActualizarFuente.registrarSinRespuesta(datos, fuente.id));
      return setFase({ tipo: "sin-respuesta" });
    }
    setFase(lote.validos + lote.observados === 0 ? { tipo: "sin-novedades", cantidad: lote.yaIncorporados } : { tipo: "resumen", lote });
  };

  const incorporar = (lote: LoteCarga) => {
    const r = servicioActualizarFuente.confirmarIncorporacion(datos, rol, fuente.id, hasta, lote, "10:05");
    if (!r.ok) return setError(r.error);
    guardar(r.datos);
    toast.success(`${fuente.nombre}: se incorporaron ${numero(lote.validos + lote.observados)} registros con su procedencia.`);
    alCerrar();
  };

  return (
    <Ventana titulo={`Actualizar ${fuente.nombre}`} descripcion={`${fuente.datos}. Nada se incorpora hasta que lo confirmes.`} alCerrar={() => { if (fase.tipo !== "obteniendo") alCerrar(); }}>
      {fase.tipo === "pedido" && (
        <form noValidate onSubmit={obtener} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Entrada etiqueta="Desde" type="date" value={aIso(desde)} onChange={(e) => { setDesde(aTextoFecha(e.target.value)); setError(""); }} />
            <Entrada etiqueta="Hasta" type="date" value={aIso(hasta)} onChange={(e) => { setHasta(aTextoFecha(e.target.value)); setError(""); }} />
          </div>
          <ControlDemo titulo="el proveedor es simulado">
            <Seleccion etiqueta="Respuesta del proveedor" className="w-full" value={respuesta} onChange={(e) => setRespuesta(e.target.value as RespuestaProveedor)} opciones={[{ valor: "novedades", texto: "Datos nuevos con algunos rechazos" }, { valor: "sin-respuesta", texto: "Proveedor sin respuesta" }, { valor: "ya-incorporados", texto: "Registros ya incorporados" }]} />
          </ControlDemo>
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button>
            <Button type="submit">Obtener datos</Button>
          </div>
        </form>
      )}
      {fase.tipo === "obteniendo" && (
        <p role="status" className="flex items-center gap-2.5 rounded-xl bg-info-fondo p-4 text-info-texto"><LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />Obteniendo y validando los registros del proveedor…</p>
      )}
      {fase.tipo === "resumen" && (
        <>
          <dl className="grid grid-cols-3 gap-3 text-center">
            {([["Válidos", fase.lote.validos, "bg-exito-fondo text-exito-texto"], ["Observados", fase.lote.observados, "bg-advertencia-fondo text-advertencia-texto"], ["Rechazados", fase.lote.rechazados, "bg-error-fondo text-error-texto"]] as const).map(([nombre, valor, clase]) => (
              <div key={nombre} className={cn("flex flex-col-reverse rounded-xl p-3", clase)}>
                <dt className="text-[13px]">{nombre}</dt>
                <dd className="text-2xl font-bold tabular-nums">{numero(valor)}</dd>
              </div>
            ))}
          </dl>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm">{fase.lote.detalle.map((d) => <li key={d}>{d}</li>)}</ul>
          <p className="text-sm text-texto-secundario">Se incorporan los válidos y los observados. Los rechazados quedan registrados y no se usan.</p>
          {error && <Mensaje tono="error">{error}</Mensaje>}
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={alCerrar}>Cancelar</Button>
            <Button onClick={() => incorporar(fase.lote)}>Incorporar {numero(fase.lote.validos + fase.lote.observados)} registros</Button>
          </div>
        </>
      )}
      {(fase.tipo === "sin-respuesta" || fase.tipo === "sin-novedades") && (
        <>
          <Mensaje tono={fase.tipo === "sin-respuesta" ? "error" : "info"}>
            {fase.tipo === "sin-respuesta"
              ? `${fuente.nombre} no respondió (se agotó el tiempo de espera). Se conservan los últimos datos válidos (${fuente.ultimoDato}) y la fuente queda pendiente.`
              : `No hay novedades: los ${numero(fase.cantidad)} registros del período ya estaban incorporados. No se duplicó nada.`}
          </Mensaje>
          <Button variant="outline" className="justify-self-end" onClick={alCerrar}>Entendido</Button>
        </>
      )}
    </Ventana>
  );
}

export function SeccionFuentes() {
  const { datos } = useDatos();
  const [elegida, setElegida] = useState<string | null>(null);
  const fuente = datos.fuentes.find((f) => f.id === elegida);

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[75ch] text-texto-secundario">Cada actualización valida estructura, fechas, unidades, rangos y duplicados. Las predicciones ya generadas conservan los datos con los que se calcularon.</p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {datos.fuentes.map((f) => (
          <li key={f.id} className={cn(tarjetaClase, "flex flex-col gap-3")}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg text-titulo">{f.nombre}</h2>
                <p className="text-[13px] text-texto-secundario">{f.datos} · {f.frecuencia.toLowerCase()}</p>
              </div>
              <Insignia tono={f.pendiente ? "advertencia" : "exito"}>{f.pendiente ? "Pendiente" : "Al día"}</Insignia>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-texto-secundario">Último dato</dt><dd className="text-right font-semibold">{f.ultimoDato}</dd>
              <dt className="text-texto-secundario">Actualizado</dt><dd className="text-right">{f.actualizado}</dd>
            </dl>
            {f.nota && <p className="rounded-xl bg-advertencia-fondo px-3 py-2 text-[13px] text-advertencia-texto">{f.nota}</p>}
            <Button variant="outline" className="mt-auto" aria-label={`Actualizar ${f.nombre}`} onClick={() => setElegida(f.id)}><RefreshCw aria-hidden="true" />Actualizar</Button>
          </li>
        ))}
      </ul>
      {fuente && <Actualizacion fuente={fuente} alCerrar={() => setElegida(null)} />}
    </div>
  );
}
