"use client";

/** CUU20: evaluar la viabilidad de un alquiler. En Plano consume la predicción rápida (RN25). */
import { ConAyuda } from "@/components/comunes/ayuda";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, MapPinned } from "lucide-react";
import { toast } from "sonner";
import { EditorPoligono } from "@/components/campos/editor-poligono";
import { useDatos } from "@/components/comunes/datos";
import { Confirmacion, Limite, Vacio } from "@/components/comunes/estados";
import { Entrada, Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { armarCampanias } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { CULTIVARES, DENSIDAD, type Especie } from "@/datos/catalogo-demo";
import { PRECIO_SOJA_DEMO } from "@/datos/demo";
import { DIBUJOS_DEMO } from "@/datos/geo-demo";
import { margenBruto, numero, quintalesAUsd, usd } from "@/dominio/calculos";
import type { LngLat } from "@/dominio/poligono";
import { LoteoManual } from "./loteo-manual";
import type { LoteAviso, SupuestoEconomico } from "@/dominio/tipos";
import { cn } from "@/lib/utils";
import { servicioEstimarLotes, servicioEvaluarAlquiler, servicioRegistrarCampoExterno } from "@/servicios/evaluacion-externa";
import { contornoAviso } from "@/datos/geo-demo";
import { partesSugeridas } from "@/dominio/subdivision";

/** `contorno` y `contornosLotes` se usan al pasar el campo a la cuenta (CUU20 6c). */
interface Candidato { id: string; titulo: string; zona: string; superficieHa: number; precio: number; unidad: "qq soja/ha" | "USD/ha"; lotes: LoteAviso[]; externo: boolean; contorno?: LngLat[]; contornosLotes?: (LngLat[] | null)[] }

export function PantallaEvaluacion({ avisoId }: { avisoId?: string }) {
  const { datos, guardar } = useDatos();
  const { capacidades } = useSesion();
  const esPlano = capacidades.tienePrediccionRapida;
  const [externo, setExterno] = useState<Candidato | null>(null);
  const [dibujando, setDibujando] = useState(false);
  // Contorno ya delimitado, a la espera de que el usuario delimite sus lotes (CUU20 1a.1).
  const [contorno, setContorno] = useState<LngLat[] | null>(null);
  const publicado = datos.avisos.find((a) => a.id === avisoId);
  // Aviso publicado sin lotear: se estiman lotes solo para esta evaluación; el loteo del aviso no cambia.
  const sinLotear = !!publicado && servicioEstimarLotes.sinLotear(publicado);
  const [partes, setPartes] = useState(() => (publicado && sinLotear ? partesSugeridas(publicado.lotes[0].superficieHa) : 1));
  const lotesAviso = publicado && sinLotear ? servicioEstimarLotes.estimar(contornoAviso(publicado.id, publicado.superficieUtilHa), publicado.lotes[0], partes) : publicado?.lotes ?? [];
  const candidato: Candidato | null = externo ?? (publicado ? { id: publicado.id, titulo: publicado.titulo, zona: publicado.zona, superficieHa: publicado.superficieUtilHa, precio: publicado.precio, unidad: publicado.unidad, lotes: lotesAviso, externo: false } : null);

  const campanias = useMemo(() => armarCampanias(capacidades, datos).filter((c) => c.activa && c.especie !== "Girasol"), [capacidades, datos]);
  const [campaniaId, setCampania] = useState("");
  const campania = campanias.find((c) => c.id === campaniaId) ?? campanias[0];
  const especie = (esPlano || !campania ? "Soja" : campania.especie) as Especie;

  const [f, setF] = useState(() => ({ precio: "300", gastoPorcentaje: "8", gastoPorTonelada: "12", costos: "420" }));
  const [sinPrecioSoja, setSinPrecioSoja] = useState(false);
  const [conversion, setConversion] = useState("");
  const [planificacion, setPlanificacion] = useState<Record<string, { cultivar?: string; fecha?: string; densidad?: string }>>({});
  const [fase, setFase] = useState<"datos" | "calculando" | "resultado">("datos");
  const [resultado, setResultado] = useState<ReturnType<typeof servicioEvaluarAlquiler.evaluar> | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [incorporado, setIncorporado] = useState(false);
  const [error, setError] = useState("");
  const alterar = () => { setFase("datos"); setResultado(null); setError(""); };

  if (avisoId && !publicado && !externo) {
    return (
      <Vacio titulo="Este aviso ya no está disponible" texto="Puede haber sido pausado o dado de baja.">
        <Button asChild><Link href="/alquileres">Ver campos en alquiler</Link></Button>
      </Vacio>
    );
  }

  if (dibujando) {
    const vecinos = datos.establecimientos.flatMap((e) => (e.contorno ? [e.contorno] : []));
    return (
      <EditorPoligono
        titulo="Delimitar el campo ofrecido"
        instruccion="Marcá el contorno del campo que te ofrecieron por fuera del sistema."
        nombreContenedor={null} contenedor={null} vecinos={vecinos} encuadre={[...(vecinos[0] ?? []), ...DIBUJOS_DEMO.establecimiento.valido]} ejemplos={DIBUJOS_DEMO.establecimiento}
        alVolver={() => setDibujando(false)}
        alConfirmar={(anillo) => { setContorno(anillo); setDibujando(false); window.scrollTo({ top: 0 }); }}
      />
    );
  }

  if (contorno) {
    return (
      <div className="flex flex-col gap-4">
        <button type="button" onClick={() => setContorno(null)} className="flex min-h-11 cursor-pointer items-center gap-1.5 self-start font-semibold text-accion hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" />Volver sin guardar
        </button>
        <LoteoManual
          contorno={contorno}
          alRedibujar={() => { setContorno(null); setDibujando(true); }}
          alConfirmar={(lotes) => { setExterno(servicioRegistrarCampoExterno.registrar(contorno, lotes)); setContorno(null); alterar(); window.scrollTo({ top: 0 }); }}
        />
      </div>
    );
  }

  const volver = (
    <Link href={candidato && !candidato.externo ? `/alquileres/${candidato.id}` : "/alquileres"} className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-accion hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" />Volver
    </Link>
  );

  if (!candidato) {
    return (
      <div className="flex flex-col gap-4">
        {volver}
        <h1 className="text-3xl font-medium text-titulo">Evaluar un <strong className="font-bold">campo no publicado</strong></h1>
        <section aria-labelledby="t-como" className={cn(tarjetaClase, "flex flex-col items-start gap-4")}>
          <h2 id="t-como" className="text-xl text-titulo">Te ofrecieron un campo por fuera de AgroCore</h2>
          <ol className="flex max-w-[70ch] list-decimal flex-col gap-2 pl-5">
            <li>Marcá el contorno sobre el mapa satelital o importalo desde un archivo KML.</li>
            <li>Delimitá sus lotes, o evaluálo como un solo lote si no está loteado. Cada lote toma su Índice de Productividad de las cartas de suelo.</li>
            <li>Cargás el alquiler pedido y tus costos, y obtenés el rinde y el margen de cada lote.</li>
          </ol>
          <Button size="lg" onClick={() => setDibujando(true)}><MapPinned aria-hidden="true" />Delimitar el campo</Button>
        </section>
      </div>
    );
  }

  const usaQuintales = candidato.unidad === "qq soja/ha";
  const precioSoja = sinPrecioSoja ? Number(conversion || 0) : PRECIO_SOJA_DEMO;
  const alquilerUsd = usaQuintales ? quintalesAUsd(candidato.precio, precioSoja) : candidato.precio;
  const supuestos: SupuestoEconomico = { precio: Number(f.precio), gastoProporcional: Number(f.gastoPorcentaje) / 100, gastoPorTonelada: Number(f.gastoPorTonelada), costosDirectos: Number(f.costos), costoAlquiler: alquilerUsd, fuentePrecio: "Informado" };
  const bloqueado = esPlano && datos.prediccionRapidaUsada && fase !== "resultado";

  const validar = () => {
    if (!(candidato.precio > 0)) return "Ingresá el alquiler pedido.";
    if (usaQuintales && !(precioSoja > 0)) return "Ingresá el precio de conversión de la soja.";
    if (!(supuestos.precio > 0) || supuestos.gastoProporcional < 0 || supuestos.gastoProporcional >= 1 || supuestos.costosDirectos < 0 || f.costos === "") return "Revisá el precio de venta, los gastos y los costos.";
    if (supuestos.precio * (1 - supuestos.gastoProporcional) <= supuestos.gastoPorTonelada) return "Con esos gastos, el precio de venta no cubre la comercialización.";
    return "";
  };

  const calcular = () => {
    setConfirmar(false);
    setFase("calculando");
    window.setTimeout(() => {
      if (!document.getElementById("calculando-evaluacion")) return;
      const r = servicioEvaluarAlquiler.evaluar(candidato.lotes, especie, candidato.superficieHa, supuestos);
      let nuevos = datos;
      if (esPlano) nuevos = { ...nuevos, prediccionRapidaUsada: true };
      else if (campania) nuevos = servicioEvaluarAlquiler.guardarCandidato(nuevos, campania.id, candidato.id, candidato.titulo, r);
      guardar(nuevos);
      setResultado(r);
      setFase("resultado");
    }, 1300);
  };

  const pedir = () => {
    const falla = validar();
    if (falla) return setError(falla);
    if (esPlano) setConfirmar(true);
    else calcular();
  };

  const conclusion = !resultado ? "" : resultado.total < 0 ? "Margen bruto negativo con estos supuestos"
    : resultado.enRiesgo === 0 ? "Viable: todos los lotes superan la indiferencia aun en P10" : `Viable en P50, con riesgo en ${resultado.enRiesgo} de ${resultado.filas.length} lotes`;

  return (
    <div className="flex flex-col gap-5">
      {volver}
      <div className="-mt-2 pr-14">
        <h1 className="text-3xl font-medium text-titulo">¿Conviene alquilar <strong className="font-bold">«{candidato.titulo}»</strong>?</h1>
        <p className="text-texto-secundario">{candidato.superficieHa} ha · {candidato.externo ? `${candidato.lotes.length === 1 ? "1 lote delimitado" : `${candidato.lotes.length} lotes delimitados`} por vos` : `${candidato.precio} ${candidato.unidad} · ${candidato.zona}`}</p>
      </div>

      {bloqueado ? (
        <Limite tipo="limite" titulo="Ya usaste tu predicción rápida" texto="En el plan Plano, evaluar un alquiler consume la única predicción rápida de la cuenta. Con un plan pago evaluás todos los campos y la evaluación se guarda en la campaña.">
          {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
        </Limite>
      ) : (
        <>
          <section aria-label="Campaña de destino" className={cn(tarjetaClase, "flex flex-col gap-3")}>
            {esPlano ? <Mensaje tono="info">Plan Plano: la evaluación se hace sin campaña, no se guarda y consume tu única predicción rápida, aunque el campo tenga varios lotes.</Mensaje>
              : campania ? <Seleccion etiqueta="Campaña de destino" value={campania.id} onChange={(e) => { setCampania(e.target.value); alterar(); }} opciones={campanias.map((c) => ({ valor: c.id, texto: c.nombre }))} />
              : <Mensaje tono="advertencia">No tenés campañas activas: la evaluación se calcula con soja y no se guarda.</Mensaje>}
            {!candidato.externo && <Button variant="link" className="self-start px-0" onClick={() => setDibujando(true)}>¿El campo no está publicado? Delimitalo vos</Button>}
          </section>

          <section aria-labelledby="t-economia" className={cn(tarjetaClase, "flex flex-col gap-4")}>
            <h2 id="t-economia" className="text-xl text-titulo">Supuestos económicos y alquiler</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {([["precio", "Precio de venta (USD/t)"], ["gastoPorcentaje", "Gastos de comerc. (%)"], ["gastoPorTonelada", "Gastos por t (USD/t)"], ["costos", "Costos directos (USD/ha)"]] as const).map(([clave, etiqueta]) => (
                <Entrada key={clave} etiqueta={etiqueta} type="number" min="0" value={f[clave]} onChange={(e) => { setF({ ...f, [clave]: e.target.value }); alterar(); }} />
              ))}
            </div>
            {candidato.externo && <Entrada etiqueta="Alquiler pedido (USD/ha)" type="number" min="0" value={candidato.precio || ""} onChange={(e) => { setExterno({ ...candidato, precio: Number(e.target.value) }); alterar(); }} />}
            <p className="text-sm">
              <strong>Alquiler: </strong>
              {!usaQuintales ? `USD ${numero(candidato.precio)}/ha.`
                : !(precioSoja > 0) ? `${candidato.precio} qq de soja/ha: falta el precio de conversión.`
                : `${candidato.precio} qq/ha × 100 kg × USD ${precioSoja}/t (${sinPrecioSoja ? "precio informado por vos" : "futuro de soja, A3 Mercados 12/10"}) = USD ${numero(alquilerUsd)}/ha.`}
            </p>
            {usaQuintales && <Button variant="ghost" size="sm" className="self-start border border-dashed border-borde-control" onClick={() => { setSinPrecioSoja(!sinPrecioSoja); alterar(); }}>Demo: {sinPrecioSoja ? "con" : "sin"} precio de soja</Button>}
            {sinPrecioSoja && usaQuintales && <Entrada etiqueta="No hay precio de soja disponible: ingresá el de conversión (USD/t)" type="number" min="0" value={conversion} onChange={(e) => { setConversion(e.target.value); alterar(); }} />}
          </section>

          <section aria-labelledby="t-lotes-eval" className={cn(tarjetaClase, "flex flex-col gap-3")}>
            <h2 id="t-lotes-eval" className="text-xl text-titulo">Planificación de los lotes agrícolas</h2>
            {sinLotear && publicado && (
              <div className="flex flex-col gap-3 rounded-2xl bg-info-fondo p-4 text-info-texto">
                <p><strong>Este campo se publicó sin lotear</strong>: un solo lote de {publicado.lotes[0].superficieHa} ha. Para predecir mejor, lo dividimos en lotes estimados de superficie pareja, cada uno con el Índice de Productividad de su suelo. El loteo del aviso no cambia.</p>
                <div role="group" aria-label="Cantidad de lotes estimados" className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4].map((n) => (
                    <button key={n} type="button" aria-pressed={partes === n} onClick={() => { setPartes(n); setPlanificacion({}); alterar(); }} className={cn("min-h-11 min-w-11 cursor-pointer rounded-full border px-4 text-sm font-semibold", partes === n ? "border-accion bg-accion text-superficie" : "border-borde-control bg-superficie text-texto hover:bg-superficie-hundida")}>
                      {n === 1 ? "Sin dividir" : `${n} lotes`}{n === partesSugeridas(publicado.lotes[0].superficieHa) && n !== 1 ? " (sugerido)" : ""}
                    </button>
                  ))}
                </div>
                <p className="text-[13px]">Estimación de demostración. Cuando el publicante acepte tu consulta vas a ver el campo y podés ajustar los lotes.</p>
              </div>
            )}
            {candidato.lotes.filter((l) => l.aptitud === "Agrícola").map((l) => {
              const x = planificacion[l.nombre] ?? {};
              const cambiar = (c: typeof x) => { setPlanificacion({ ...planificacion, [l.nombre]: { ...x, ...c } }); alterar(); };
              return (
                <fieldset key={l.nombre} className="grid gap-3 rounded-2xl border border-divisor p-4 sm:grid-cols-3">
                  <legend className="px-1 text-sm"><strong>Lote {l.nombre} · {l.superficieHa} ha</strong> <span className="text-texto-secundario">· antecesor {l.antecesor} · IP {l.indiceProductividad}</span></legend>
                  <Seleccion etiqueta="Cultivar" value={x.cultivar ?? CULTIVARES[especie][0]} onChange={(e) => cambiar({ cultivar: e.target.value })} opciones={CULTIVARES[especie].map((c) => ({ valor: c, texto: c }))} />
                  <Entrada etiqueta="Siembra prevista" type="date" value={x.fecha ?? (especie === "Trigo" ? "2027-06-05" : especie === "Maíz" ? "2027-09-20" : "2027-11-05")} onChange={(e) => cambiar({ fecha: e.target.value })} />
                  <Entrada etiqueta={`Densidad (${DENSIDAD[especie].unidad})`} type="number" min="0" value={x.densidad ?? String(DENSIDAD[especie].sugerida)} onChange={(e) => cambiar({ densidad: e.target.value })} />
                </fieldset>
              );
            })}
            {error && <Mensaje tono="error">{error}</Mensaje>}
            <Button size="lg" className="self-end" disabled={fase === "calculando"} onClick={pedir}>{esPlano ? "Evaluar con mi predicción rápida" : "Evaluar viabilidad"}</Button>
          </section>

          {fase === "calculando" && <p id="calculando-evaluacion" role="status" className="flex items-center gap-3"><LoaderCircle aria-hidden="true" className="size-6 animate-spin text-accion" />Obteniendo una predicción por lote…</p>}

          {fase === "resultado" && resultado && (
            <section aria-labelledby="t-resultado" aria-live="polite" className="flex flex-col gap-4">
              <div className="rounded-3xl bg-bosque p-6 text-superficie shadow-md">
                <h2 id="t-resultado" className="text-2xl">{conclusion}</h2>
                <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                  {([["Margen bruto total P50", usd(resultado.total)], ["Por ha útil", usd(resultado.porHa)], ["Rinde de indiferencia", `${numero(resultado.indiferencia)} kg/ha`]] as const).map(([dato, valor]) => (
                    <div key={dato}><dt className="text-sm text-rocio"><ConAyuda rotulo={dato} /></dt><dd className="text-3xl font-bold tabular-nums text-ambar">{valor}</dd></div>
                  ))}
                </dl>
                <p className="mt-3 text-sm text-rocio">{resultado.total < 0 ? "Es un resultado válido: con estos supuestos el alquiler no cubre los costos." : resultado.enRiesgo ? "En los lotes marcados, el P10 no alcanza la indiferencia: en un año malo el margen sería negativo." : "Incluso en el escenario bajo (P10) el margen es positivo."}</p>
              </div>
              <ul className="grid gap-4 lg:grid-cols-3">
                {resultado.filas.map((r) => (
                  <li key={r.lote.nombre} className={cn(tarjetaClase, "flex flex-col gap-2")}>
                    <p className="flex flex-wrap items-center justify-between gap-2"><strong>Lote {r.lote.nombre} · {r.lote.superficieHa} ha</strong><Insignia tono={r.enRiesgo ? "error" : "exito"}>{r.enRiesgo ? "P10 bajo la indiferencia" : "Riesgo bajo"}</Insignia></p>
                    <p className="text-sm">P10 {numero(r.p10)} · <strong>P50 {numero(r.p50)}</strong> · P90 {numero(r.p90)} kg/ha</p>
                    <p className="text-sm">Margen P50: <strong>{usd(r.margen)}/ha</strong> · total {usd(r.total)}</p>
                    <p className="text-[13px] text-texto-secundario">Margen P10 {usd(margenBruto(r.p10, supuestos))} · P90 {usd(margenBruto(r.p90, supuestos))}</p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>{esPlano ? "No se guardó: el plan Plano no guarda evaluaciones." : campania ? `Guardado en «${campania.nombre}» como establecimiento candidato.` : "No se guardó: no hay campaña de destino."}</p>
                {!esPlano && (
                  incorporado ? (
                    <Button asChild variant="outline"><Link href="/campos">Ver en Campos</Link></Button>
                  ) : (
                    <Button variant="outline" onClick={() => {
                      // Un aviso pasa con el loteo del publicante, no con los lotes estimados para evaluarlo.
                      const lotes = publicado && !candidato.externo
                        ? publicado.lotes.map((l) => ({ ...l, contorno: null }))
                        : candidato.lotes.map((l, i) => ({ ...l, contorno: candidato.contornosLotes?.[i] ?? null }));
                      const r = servicioEvaluarAlquiler.incorporar(datos, {
                        nombre: candidato.externo ? "Campo ofrecido por fuera" : candidato.titulo,
                        localidad: candidato.externo ? "Localidad sin informar" : candidato.zona,
                        superficieHa: candidato.superficieHa,
                        contorno: candidato.externo ? candidato.contorno ?? null : contornoAviso(candidato.id, candidato.superficieHa),
                        lotes,
                      });
                      guardar(r.datos);
                      setIncorporado(true);
                      toast.success(`El campo pasó a tu cuenta con ${lotes.length === 1 ? "1 lote" : `${lotes.length} lotes`}.`);
                    }}>
                      Lo alquilé: pasarlo a mi cuenta
                    </Button>
                  )
                )}
              </div>
              <p className="text-[13px] text-texto-secundario">Rendimientos de demostración según el Índice de Productividad: todavía no se ejecuta un modelo. Los márgenes se calculan con tus costos y gastos de comercialización.</p>
            </section>
          )}
        </>
      )}

      <Confirmacion abierto={confirmar} alCerrar={() => setConfirmar(false)} titulo="¿Usar tu predicción rápida?" consecuencias={["El plan Plano incluye una sola.", "Esta evaluación la consume aunque el campo tenga varios lotes.", "El resultado no se guarda."]} textoAccion="Usar y evaluar" alConfirmar={calcular} />
    </div>
  );
}
