"use client";

/** CUU20 1a.1: el usuario delimita a mano los lotes del campo que le ofrecieron por fuera del sistema (CUU38). */
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { proveedorMapas } from "@/adaptadores/proveedor-mapas";
import { EditorPoligono } from "@/components/campos/editor-poligono";
import { Mensaje, Seleccion, tarjetaClase } from "@/components/comunes/formulario";
import { Button } from "@/components/ui/button";
import { numero } from "@/dominio/calculos";
import { areaHa, validarPoligono, type LngLat } from "@/dominio/poligono";
import { centroide, subdividir } from "@/dominio/subdivision";
import { servicioRegistrarCampoExterno, type LoteConContorno } from "@/servicios/evaluacion-externa";
import { cn } from "@/lib/utils";

const MapaDibujo = dynamic(() => import("@/components/campos/mapa-dibujo"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>,
});

const APTITUDES = ["Agrícola", "Mixta", "Ganadera", "No apta"];
const ANTECESORES = ["Sin dato", "Soja", "Maíz", "Trigo", "Girasol", "Pastura"];
const opciones = (v: string[]) => v.map((x) => ({ valor: x, texto: x }));

export function LoteoManual({ contorno, alConfirmar, alRedibujar }: { contorno: LngLat[]; alConfirmar: (lotes: LoteConContorno[]) => void; alRedibujar: () => void }) {
  const [lotes, setLotes] = useState<LoteConContorno[]>([]);
  const [dibujando, setDibujando] = useState(false);
  const [sinMapa, setSinMapa] = useState(false);
  const estilo = proveedorMapas.estiloSatelital();
  const total = areaHa(contorno);
  const loteada = lotes.reduce((a, l) => a + areaHa(l.anillo), 0);
  const rotulos = useMemo(() => lotes.map((l) => ({ punto: centroide(l.anillo), texto: l.nombre })), [lotes]);
  const agricolas = lotes.filter((l) => l.aptitud === "Agrícola");
  const cambiar = (i: number, c: Partial<LoteConContorno>) => setLotes(lotes.map((l, j) => (j === i ? { ...l, ...c } : l)));

  if (dibujando) {
    // Ejemplo para la demostración: la primera mitad libre del campo, si todavía cabe.
    const mitades = subdividir(contorno, 2);
    const vecinos = lotes.map((l) => l.anillo);
    const libre = mitades.find((m) => validarPoligono(m, contorno, vecinos).valido);
    return (
      <EditorPoligono
        titulo={`Delimitar el lote ${lotes.length + 1}`}
        instruccion="Marcá el lote dentro del contorno del campo, sin pisar los lotes que ya delimitaste."
        nombreContenedor="el campo" contenedor={contorno} vecinos={vecinos} encuadre={contorno}
        ejemplos={libre ? { valido: libre, invalido: contorno.map(([x, y]) => [x * 1.0004, y * 1.0004] as LngLat) } : undefined}
        alVolver={() => setDibujando(false)}
        alConfirmar={(anillo) => { setLotes([...lotes, servicioRegistrarCampoExterno.lote(anillo, String(lotes.length + 1))]); setDibujando(false); window.scrollTo({ top: 0 }); }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="pr-14">
        <h1 className="text-3xl font-medium text-titulo">Lotes del <strong className="font-bold">campo</strong></h1>
        <p className="max-w-[70ch] text-texto-secundario">El campo tiene {numero(total)} ha. Delimitá cada lote: la porción manejada como una unidad, separada por alambrados, caminos o aguadas. Si no está loteado, evaluálo como un solo lote.</p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section aria-label="Mapa del campo y sus lotes" className="flex flex-col gap-3">
          <div className="relative h-[52dvh] min-h-[340px] overflow-hidden rounded-3xl bg-bosque shadow-md">
            {estilo && !sinMapa ? (
              <MapaDibujo estilo={estilo} alFallar={() => setSinMapa(true)} puntos={[]} contenedor={contorno} vecinos={lotes.map((l) => l.anillo)} encuadre={contorno} valido conError={[]} alAgregar={() => {}} rotulos={rotulos} vecinosComo="sugerencia" etiqueta="Mapa satelital con el contorno del campo y los lotes delimitados" />
            ) : (
              <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-superficie">El mapa satelital no está disponible. Los lotes figuran en la lista.</p>
            )}
          </div>
          <p className="text-[13px] text-texto-secundario">Línea punteada blanca: contorno del campo. Líneas arena: lotes delimitados. {numero(loteada)} de {numero(total)} ha loteadas.</p>
        </section>

        <section aria-labelledby="t-lotes-campo" className={cn(tarjetaClase, "flex flex-col gap-4")}>
          <h2 id="t-lotes-campo" className="text-xl text-titulo">Lotes</h2>
          {lotes.length === 0 && <p className="text-texto-secundario">Todavía no delimitaste lotes.</p>}
          <ul className="flex flex-col gap-3">
            {lotes.map((l, i) => (
              <li key={l.nombre} className="flex flex-col gap-3 rounded-2xl bg-superficie-hundida p-4">
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <strong>Lote {l.nombre} · {l.superficieHa} ha</strong>
                  <span className="flex items-center gap-2 text-sm">Índice de Productividad <strong>{l.indiceProductividad}</strong>
                    <Button variant="ghost" size="icon-sm" aria-label={`Quitar el lote ${l.nombre}`} onClick={() => setLotes(lotes.filter((_, j) => j !== i).map((x, j) => ({ ...x, nombre: String(j + 1) })))}><Trash2 aria-hidden="true" /></Button>
                  </span>
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Seleccion etiqueta="Aptitud" value={l.aptitud} onChange={(e) => cambiar(i, { aptitud: e.target.value })} opciones={opciones(APTITUDES)} />
                  <Seleccion etiqueta="Antecesor" value={l.antecesor} onChange={(e) => cambiar(i, { antecesor: e.target.value })} opciones={opciones(ANTECESORES)} />
                </div>
              </li>
            ))}
          </ul>
          <Button variant="outline" className="self-start" onClick={() => setDibujando(true)}><Plus aria-hidden="true" />Delimitar un lote</Button>
          {lotes.length > 0 && agricolas.length === 0 && <Mensaje tono="error">Marcá al menos un lote como agrícola para poder evaluar.</Mensaje>}
          <div className="flex flex-wrap gap-2.5 border-t border-divisor pt-4">
            {lotes.length > 0
              ? <Button disabled={agricolas.length === 0} onClick={() => alConfirmar(lotes)}>Continuar con {lotes.length === 1 ? "1 lote" : `${lotes.length} lotes`}<ArrowRight aria-hidden="true" /></Button>
              : <Button onClick={() => alConfirmar([servicioRegistrarCampoExterno.lote(contorno, "Único")])}>No está loteado: evaluar como un solo lote</Button>}
            <Button variant="outline" onClick={alRedibujar}>Volver a dibujar el contorno</Button>
          </div>
        </section>
      </div>
    </div>
  );
}
