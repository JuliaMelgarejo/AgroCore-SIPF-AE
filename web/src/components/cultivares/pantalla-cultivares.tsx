"use client";

/** CUU12: consultar cultivares y sus ensayos. */
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, Search, Sprout, Zap } from "lucide-react";
import { useDatos } from "@/components/comunes/datos";
import { modeloHabilitado } from "@/dominio/modelos";
import { Ventana } from "@/components/campanias/comunes";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, ErrorEstado, Vacio } from "@/components/comunes/estados";
import { Entrada, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { fotoDeEspecie } from "@/components/inicio/tarjetas-campania";
import { Button } from "@/components/ui/button";
import { ESPECIES, cultivarDePlanificacion } from "@/datos/catalogo-demo";
import { CATALOGO_CULTIVARES, type FichaCultivar } from "@/datos/cultivares-demo";
import { numero } from "@/dominio/calculos";
import { cn } from "@/lib/utils";

const SIN_FILTROS = { especie: "", texto: "", localidad: "" };

export function PantallaCultivares() {
  const { modo, capacidades, cambiar } = useSesion();
  const { datos } = useDatos();
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [aplicados, setAplicados] = useState(SIN_FILTROS);
  const [ficha, setFicha] = useState<FichaCultivar | null>(null);

  const resultados = CATALOGO_CULTIVARES.filter((c) =>
    (!aplicados.especie || c.especie === aplicados.especie) &&
    (!aplicados.texto || `${c.nombre} ${c.registro}`.toLowerCase().includes(aplicados.texto.trim().toLowerCase())) &&
    (!aplicados.localidad || c.ensayos.some((e) => e.localidad === aplicados.localidad)),
  );
  const localidades = [...new Set(CATALOGO_CULTIVARES.flatMap((c) => c.ensayos.map((e) => e.localidad)))].sort();
  const limpiar = () => { setFiltros(SIN_FILTROS); setAplicados(SIN_FILTROS); };

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto foto="/fotos/maiz.jpg" titulo="Cultivares y" resaltado="ensayos" texto="Catálogo de ejemplo actualizado al 30/09/2026." />

      <form role="search" onSubmit={(e) => { e.preventDefault(); setAplicados(filtros); }} className={cn(tarjetaClase, "grid items-end gap-3 md:grid-cols-[1fr_1.4fr_1fr_auto]")}>
        <Seleccion etiqueta="Especie" value={filtros.especie} onChange={(e) => setFiltros({ ...filtros, especie: e.target.value })} opciones={[{ valor: "", texto: "Todas" }, ...ESPECIES.map((x) => ({ valor: x, texto: x }))]} />
        <Entrada etiqueta="Nombre o registro" type="search" placeholder="Por ejemplo: Pampa" value={filtros.texto} onChange={(e) => setFiltros({ ...filtros, texto: e.target.value })} />
        <Seleccion etiqueta="Con ensayos en" value={filtros.localidad} onChange={(e) => setFiltros({ ...filtros, localidad: e.target.value })} opciones={[{ valor: "", texto: "Cualquier localidad" }, ...localidades.map((x) => ({ valor: x, texto: x }))]} />
        <Button type="submit" size="lg"><Search aria-hidden="true" />Buscar</Button>
      </form>

      {modo === "cargando" ? <Cargando texto="Buscando cultivares…" />
        : modo === "error" ? <ErrorEstado titulo="No pudimos consultar el catálogo" texto="Volvé a intentar en unos segundos." alReintentar={() => cambiar({ modo: "normal" })} />
        : modo === "vacio" || resultados.length === 0 ? (
          <Vacio titulo="Ningún cultivar coincide" texto="Probá con otra especie, otro nombre o sin filtrar por localidad.">
            <Button onClick={limpiar}>Limpiar filtros</Button>
          </Vacio>
        ) : (
          <>
            <p role="status" className="text-sm text-texto-secundario">{resultados.length === 1 ? "1 cultivar" : `${resultados.length} cultivares`}. Las fotos ilustran la especie, no el cultivar.</p>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {resultados.map((c) => {
                const ultimo = c.ensayos.at(-1);
                return (
                  <li key={c.registro}>
                    <button type="button" onClick={() => setFicha(c)} className="group flex size-full cursor-pointer flex-col overflow-hidden rounded-3xl bg-superficie text-left shadow-md hover:shadow-xl">
                      <span className="relative flex h-28 w-full items-center justify-center overflow-hidden bg-bosque">
                        {c.especie === "Girasol" ? <Sprout aria-hidden="true" className="size-12 text-bosque-borde" /> : <Image src={fotoDeEspecie(c.especie)} alt="" fill sizes="(min-width: 1280px) 300px, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                      </span>
                      <span className="flex flex-1 flex-col items-start gap-2 p-4">
                        <span className="text-[13px] text-texto-secundario">{c.especie} · {c.ciclo}</span>
                        <span className="text-xl font-semibold text-titulo">{c.nombre}</span>
                        <span className="text-sm">{c.condicion}</span>
                        <span className="mt-auto pt-1">{ultimo ? <Insignia tono="exito">Último ensayo: {numero(ultimo.rindeKgHa)} kg/ha</Insignia> : <Insignia>Sin ensayos registrados</Insignia>}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

      {ficha && (
        <Ventana titulo={ficha.nombre} descripcion={`${ficha.especie} · registro ${ficha.registro}`} alCerrar={() => setFicha(null)}>
          <dl className="divide-y divide-divisor text-sm">
            {[["Condición genética", ficha.condicion], ["Ciclo", ficha.ciclo], ["Características", ficha.caracteristicas]].map(([dato, valor]) => (
              <div key={dato} className="py-2"><dt className="text-texto-secundario">{dato}</dt><dd className="font-semibold">{valor}</dd></div>
            ))}
          </dl>
          <h3 className="text-base">Ensayos</h3>
          {ficha.ensayos.length === 0 ? (
            <p className="text-sm text-texto-secundario">Este cultivar no tiene ensayos registrados; se muestran los datos disponibles.</p>
          ) : (
            <ul className="divide-y divide-divisor">
              {ficha.ensayos.map((e) => (
                <li key={`${e.localidad}-${e.ciclo}`} className="flex justify-between gap-3 py-2 text-sm">
                  <span>{e.localidad} · {e.ciclo}<span className="block text-xs text-texto-secundario">Red de ensayos (ejemplo)</span></span>
                  <strong className="tabular-nums">{numero(e.rindeKgHa)} kg/ha</strong>
                </li>
              ))}
            </ul>
          )}
          {(() => {
            const cultivar = cultivarDePlanificacion(ficha.especie, ficha.nombre);
            const consulta = `especie=${encodeURIComponent(ficha.especie)}${cultivar ? `&cultivar=${encodeURIComponent(cultivar)}` : ""}`;
            const conModelo = !!modeloHabilitado(datos.modelos, ficha.especie);
            if (capacidades.tienePrediccionRapida) {
              if (!conModelo) return <p className="rounded-xl bg-info-fondo p-3 text-sm text-info-texto">Todavía no hay un modelo habilitado para {ficha.especie.toLowerCase()}: no se puede predecir con este cultivar.</p>;
              if (datos.prediccionRapidaUsada) return <p className="rounded-xl bg-advertencia-fondo p-3 text-sm text-advertencia-texto">Ya usaste tu predicción rápida. Con un plan pago planificás campañas con este cultivar.</p>;
              return <Button asChild size="lg"><Link href={`/prediccion-rapida?${consulta}`}><Zap aria-hidden="true" />Usar en mi predicción rápida</Link></Button>;
            }
            return (
              <div className="flex flex-col gap-2">
                <Button asChild size="lg"><Link href={`/campanias/nueva?${consulta}`}><CalendarPlus aria-hidden="true" />Planificar una campaña con este cultivar</Link></Button>
                {!conModelo && <p className="text-[13px] text-texto-secundario">Todavía no hay un modelo habilitado para {ficha.especie.toLowerCase()}: vas a poder planificar, pero no predecir.</p>}
              </div>
            );
          })()}
        </Ventana>
      )}
    </div>
  );
}
