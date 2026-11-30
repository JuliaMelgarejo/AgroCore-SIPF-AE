"use client";

/** Tablas en escritorio y tarjetas en móvil, con los mismos datos. */
import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
import Link from "next/link";
import { InsigniaCampania } from "@/components/comunes/insignias";
import { Button } from "@/components/ui/button";

import { numero, usd } from "@/dominio/calculos";
import { campaniasDeLote, establecimientoPorId, estaOfrecido, lotePorId, plural, type CampaniaVista, type Seleccion } from "./modelo";
import { Punto } from "./paneles";

interface Fila {
  clave: string;
  titulo: string;
  color: string;
  celdas: React.ReactNode[];
  alElegir?: () => void;
  accion?: { texto: string; href: string };
}

function TablaAdaptable({ etiqueta, columnas, filas }: { etiqueta: string; columnas: string[]; filas: Fila[] }) {
  const nombre = (f: Fila) =>
    f.alElegir ? (
      <button type="button" onClick={f.alElegir} className="flex min-h-11 cursor-pointer items-center gap-2 text-left font-semibold text-titulo hover:underline">
        <Punto color={f.color} />
        {f.titulo}
      </button>
    ) : (
      <span className="flex min-h-11 items-center gap-2 font-semibold"><Punto color={f.color} />{f.titulo}</span>
    );

  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-divisor bg-superficie lg:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{etiqueta}</caption>
          <thead>
            <tr className="bg-superficie-hundida text-left text-[13px]">
              {columnas.map((c) => <th key={c} scope="col" className="px-3.5 py-3 font-semibold">{c}</th>)}
              {filas.some((f) => f.accion) && <th scope="col"><span className="sr-only">Abrir</span></th>}
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.clave} className="border-t border-divisor hover:bg-fondo">
                <th scope="row" className="px-3.5 py-1 text-left font-normal">{nombre(f)}</th>
                {f.celdas.map((c, i) => <td key={i} className="px-3.5 py-2">{c}</td>)}
                {f.accion && (
                  <td className="px-3.5 py-1 text-right">
                    <Button asChild variant="outline" size="sm"><Link href={f.accion.href} aria-label={`${f.accion.texto} ${f.titulo}`}>{f.accion.texto}</Link></Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={etiqueta} className="grid gap-2.5 sm:grid-cols-2 lg:hidden">
        {filas.map((f) => (
          <li key={f.clave} className="flex flex-col gap-1 rounded-xl border border-divisor bg-superficie p-3.5">
            {nombre(f)}
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {f.celdas.map((c, i) => (
                <div key={i}>
                  <dt className="text-xs text-texto-secundario">{columnas[i + 1]}</dt>
                  <dd>{c}</dd>
                </div>
              ))}
            </dl>
            {f.accion && <Button asChild variant="outline" className="mt-2 self-start"><Link href={f.accion.href}>{f.accion.texto}</Link></Button>}
          </li>
        ))}
      </ul>
    </>
  );
}

export function TablaLotes({ campanias, seleccion, establecimiento, vacio, alElegir }: { campanias: CampaniaVista[]; seleccion: Seleccion; establecimiento: string; vacio: boolean; alElegir: (s: NonNullable<Seleccion>) => void }) {
  if (vacio) return null;
  const elegida = seleccion?.tipo === "campania" ? campanias.find((c) => c.id === seleccion.id) : undefined;

  let titulo: string, nota: string, columnas: string[], filas: Fila[];
  if (elegida) {
    titulo = `Lotes de ${elegida.nombre}`;
    nota = "Predicción vigente de cada lote";
    columnas = ["Lote", "Superficie", "Cultivar", "Índice de Productividad", "Rinde P10 · P50 · P90 (kg/ha)", "Margen P50", "Riesgo"];
    filas = elegida.resumen.lotes.map(({ planificacion: p, prediccion, margen }) => {
      const l = lotePorId(p.loteId);
      return {
        clave: p.id, titulo: l.nombre, color: elegida.color, alElegir: () => alElegir({ tipo: "lote", id: l.id }),
        celdas: [
          `${p.superficieHa} ha`, p.cultivar, l.indiceProductividad ?? "—",
          prediccion ? `${numero(prediccion.p10)} · ${numero(prediccion.p50)} · ${numero(prediccion.p90)}` : "Sin predicción",
          margen ? `${usd(margen.p50)}/ha` : "—",
          !margen ? "—" : margen.p10 < 0 ? <span className="font-semibold text-error-texto">Pierde en un año malo</span> : "Cubre costos aun en un año malo",
        ],
      };
    });
  } else {
    const lotes = repositorioBaseProductiva.lotes().filter((l) => establecimiento === "todos" || l.establecimientoId === establecimiento);
    titulo = establecimiento === "todos" ? "Todos los lotes" : `Lotes de ${establecimientoPorId(establecimiento).nombre}`;
    nota = `${plural(lotes.length, "lote", "lotes")} · ${numero(lotes.reduce((a, l) => a + l.superficieHa, 0))} ha`;
    columnas = ["Lote", "Establecimiento", "Superficie", "Aptitud", "Índice de Productividad", "Campaña", "Estado"];
    filas = lotes.map((l) => {
      const propias = campaniasDeLote(campanias, l.id);
      return {
        clave: l.id, titulo: l.nombre, color: propias[0]?.color ?? (estaOfrecido(l.id) ? "var(--ambar)" : "var(--divisor)"),
        alElegir: () => alElegir({ tipo: "lote", id: l.id }),
        celdas: [
          establecimientoPorId(l.establecimientoId).nombre, `${l.superficieHa} ha`, l.aptitud,
          l.indiceProductividad === null ? "Sin cobertura" : `${l.indiceProductividad}${l.origenIndice === "Declarado" ? " (declarado)" : ""}`,
          propias.length ? propias.map((c) => c.nombre).join(" + ") : estaOfrecido(l.id) ? "Publicado en alquiler" : "Sin campaña",
          propias[0] ? <InsigniaCampania estado={propias[0].estado} congelada={propias[0].congelada} /> : "—",
        ],
      };
    });
  }

  return (
    <section aria-labelledby="t-lotes" className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="t-lotes" className="text-lg text-titulo">{titulo}</h2>
        <p className="text-[13px] text-texto-secundario">{nota}</p>
      </div>
      <TablaAdaptable etiqueta={titulo} columnas={columnas} filas={filas} />
    </section>
  );
}

export function TablaCampanias({ campanias }: { campanias: CampaniaVista[] }) {
  return (
    <TablaAdaptable
      etiqueta="Campañas"
      columnas={["Campaña", "Estado", "Lotes", "Superficie", "Rinde P50", "Margen P50", "Alertas"]}
      filas={campanias.map((c) => ({
        clave: c.id, titulo: c.nombre, color: c.color, accion: { texto: "Abrir", href: `/campanias/${c.id}/resumen` },
        celdas: [
          <InsigniaCampania key="e" estado={c.estado} congelada={c.congelada} />,
          c.lotes.map((l) => lotePorId(l).nombre).join(", "),
          `${numero(c.resumen.superficieHa)} ha`,
          c.resumen.rindeP50 === null ? "—" : `${numero(c.resumen.rindeP50)} kg/ha`,
          c.resumen.margen ? <strong key="m">{usd(c.resumen.margen.p50)}/ha</strong> : "Sin predicción",
          c.alertas.length ? plural(c.alertas.length, "alerta", "alertas") : "—",
        ],
      }))}
    />
  );
}
