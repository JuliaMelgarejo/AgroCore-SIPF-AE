"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { AVISOS_DEMO, ESTABLECIMIENTOS_DEMO, LOTES_DEMO } from "@/datos/demo";
import { AVISOS_GEO, aTexto, centro, ESTABLECIMIENTOS_GEO, LOTES_GEO, PARCELAS, type Caja } from "./geometria";
import { campaniasDeLote, estaOfrecido, loteDeAlerta, type CampaniaVista, type Seleccion } from "./modelo";

const MUNDO: Caja = { x: 60, y: -60, ancho: 900, alto: 670 };
const TONOS_PARCELA = ["var(--mapa-parcela-1)", "var(--mapa-parcela-2)", "var(--mapa-parcela-3)", "var(--mapa-parcela-4)"];

/** Amplía la caja hasta la proporción del contenedor, sin recortarla. */
function encuadrar(caja: Caja, proporcion: number, margen: number): Caja {
  let ancho = caja.ancho * margen;
  let alto = caja.alto * margen;
  if (ancho / alto < proporcion) ancho = alto * proporcion;
  else alto = ancho / proporcion;
  return { x: caja.x + caja.ancho / 2 - ancho / 2, y: caja.y + caja.alto / 2 - alto / 2, ancho, alto };
}

const alActivar = (accion: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    accion();
  }
};

export function MapaCampos({
  campanias, establecimiento, seleccion, verAlertas, verAlquiler, vacio, alElegir,
}: {
  campanias: CampaniaVista[]; establecimiento: string; seleccion: Seleccion; verAlertas: boolean; verAlquiler: boolean; vacio: boolean;
  alElegir: (s: NonNullable<Seleccion>) => void;
}) {
  const contenedor = useRef<HTMLDivElement>(null);
  const [tamanio, setTamanio] = useState({ ancho: 800, alto: 500 });
  const reducido = useReducedMotion();

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    const observador = new ResizeObserver(([e]) => setTamanio({ ancho: e.contentRect.width || 800, alto: e.contentRect.height || 500 }));
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const destino = encuadrar(ESTABLECIMIENTOS_GEO[establecimiento]?.caja ?? MUNDO, tamanio.ancho / tamanio.alto, establecimiento === "todos" ? 1.04 : 1.35);
  const [vista, setVista] = useState(destino);
  const actual = useRef(destino);

  useEffect(() => {
    const desde = actual.current;
    const hasta = destino;
    const control = animate(0, 1, {
      duration: reducido ? 0 : 0.55,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (t) => {
        const mezclar = (a: number, b: number) => a + (b - a) * t;
        actual.current = { x: mezclar(desde.x, hasta.x), y: mezclar(desde.y, hasta.y), ancho: mezclar(desde.ancho, hasta.ancho), alto: mezclar(desde.alto, hasta.alto) };
        setVista(actual.current);
      },
    });
    return () => control.stop();
  }, [destino.x, destino.y, destino.ancho, destino.alto, reducido]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Unidades del mapa que equivalen a un píxel: así textos y marcadores no cambian de tamaño con el zoom. */
  const px = vista.ancho / tamanio.ancho;
  const campaniaElegida = seleccion?.tipo === "campania" ? campanias.find((c) => c.id === seleccion.id) : undefined;
  const lotesConAlerta = new Set(verAlertas ? campanias.flatMap((c) => c.alertas.map(loteDeAlerta)) : []);
  const lejos = establecimiento === "todos";

  const rotulo = (x: number, y: number, texto: string, tamanioPx = 13) => (
    <text x={x} y={y} textAnchor="middle" fontSize={tamanioPx * px} strokeWidth={3.5 * px} className="pointer-events-none fill-texto stroke-superficie font-heading font-semibold [paint-order:stroke]">
      {texto}
    </text>
  );

  return (
    <div ref={contenedor} className="absolute inset-0">
      <svg viewBox={`${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`} role="group" aria-label="Mapa ilustrativo de los establecimientos con sus lotes coloreados según la campaña" className="size-full bg-mapa-base">
        <g aria-hidden="true">
          {PARCELAS.map((p) => (
            <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={p.ancho} height={p.alto} rx="3" fill={TONOS_PARCELA[p.tono]} />
          ))}
          <path d="M-700 520 C 40 470 220 330 480 215 S 880 250 1700 120" fill="none" className="stroke-mapa-camino" strokeWidth="9" strokeLinecap="round" />
          <path d="M330 -500 C 360 90 300 330 470 470 S 700 700 760 1200" fill="none" className="stroke-mapa-camino" strokeWidth="5" />
          <path d="M-700 40 C 80 130 120 260 90 360 S -40 640 -200 900" fill="none" className="stroke-mapa-agua" strokeWidth="14" />
        </g>

        {!vacio && ESTABLECIMIENTOS_DEMO.filter((e) => ESTABLECIMIENTOS_GEO[e.id]).map((e) => (
          <polygon key={e.id} points={aTexto(ESTABLECIMIENTOS_GEO[e.id].contorno)} fill="none" className="pointer-events-none stroke-bosque" strokeWidth="2" strokeDasharray="7 5" vectorEffect="non-scaling-stroke" opacity={lejos || establecimiento === e.id ? 0.9 : 0.35} />
        ))}

        {!vacio && LOTES_DEMO.filter((l) => LOTES_GEO[l.id]).map((l) => {
          const propias = campaniasDeLote(campanias, l.id);
          const resaltado = campaniaElegida?.lotes.includes(l.id);
          const elegido = seleccion?.tipo === "lote" && seleccion.id === l.id;
          const color = resaltado ? campaniaElegida!.color : propias[0]?.color;
          const ofrecido = !color && estaOfrecido(l.id);
          const elegir = () => alElegir({ tipo: "lote", id: l.id });
          return (
            <polygon
              key={l.id}
              points={aTexto(LOTES_GEO[l.id])}
              role="button"
              tabIndex={0}
              aria-label={`Lote ${l.nombre}, ${l.superficieHa} hectáreas. ${propias.length ? propias.map((c) => c.nombre).join(" y ") : ofrecido ? "Publicado en alquiler" : "Sin campaña"}${lotesConAlerta.has(l.id) ? ". Con alerta" : ""}`}
              aria-pressed={elegido}
              onClick={elegir}
              onKeyDown={alActivar(elegir)}
              fill={color ?? (ofrecido ? "var(--ambar)" : "var(--superficie)")}
              fillOpacity={campaniaElegida ? (resaltado ? 0.95 : 0.25) : color ? 0.85 : ofrecido ? 0.28 : 0.65}
              className={elegido ? "cursor-pointer stroke-texto" : "cursor-pointer stroke-bosque transition-[fill-opacity] hover:brightness-95 focus-visible:stroke-texto"}
              strokeWidth={elegido ? 3.5 : 1.4}
              strokeDasharray={ofrecido ? "6 4" : undefined}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        {!vacio && !lejos && LOTES_DEMO.filter((l) => l.establecimientoId === establecimiento).map((l) => {
          const [x, y] = centro(LOTES_GEO[l.id]);
          return <g key={l.id} aria-hidden="true">{rotulo(x, y - 2 * px, l.nombre, 14)}{rotulo(x, y + 14 * px, `${l.superficieHa} ha`, 12)}</g>;
        })}

        {!vacio && lejos && ESTABLECIMIENTOS_DEMO.map((e) => {
          const { caja } = ESTABLECIMIENTOS_GEO[e.id];
          return <g key={e.id} aria-hidden="true">{rotulo(caja.x + caja.ancho / 2, caja.y - 8 * px, e.nombre)}</g>;
        })}

        {!vacio && LOTES_DEMO.filter((l) => lotesConAlerta.has(l.id)).map((l) => {
          const [x, y] = centro(LOTES_GEO[l.id]);
          return (
            <g key={l.id} aria-hidden="true" className="pointer-events-none" transform={`translate(${x} ${y - (lejos ? 0 : 26 * px)}) scale(${px})`}>
              <circle r="9" className="fill-error-texto stroke-superficie" strokeWidth="2" />
              <path d="M0 -4.5v5M0 3.8v.4" className="stroke-superficie" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          );
        })}

        {verAlquiler && lejos && AVISOS_DEMO.map((a) => {
          const geo = AVISOS_GEO[a.id];
          const elegir = () => alElegir({ tipo: "aviso", id: a.id });
          const elegido = seleccion?.tipo === "aviso" && seleccion.id === a.id;
          return (
            <g key={a.id} role="button" tabIndex={0} aria-label={`Aviso de alquiler: ${a.titulo}, ${a.superficieUtilHa} hectáreas`} aria-pressed={elegido} onClick={elegir} onKeyDown={alActivar(elegir)} className="group cursor-pointer outline-none">
              <circle cx={geo.punto[0]} cy={geo.punto[1]} r={22 * px} fill="transparent" className="group-focus-visible:stroke-accion" strokeWidth={3 * px} />
              <g transform={`translate(${geo.punto[0]} ${geo.punto[1]}) scale(${px * (elegido ? 1.25 : 1)})`}>
                <path d="M0 -20C-9 -20 -13 -13 -13 -7C-13 2 0 13 0 13C0 13 13 2 13 -7C13 -13 9 -20 0 -20Z" className={elegido ? "fill-bosque stroke-superficie" : "fill-ambar stroke-bosque"} strokeWidth="1.8" />
                <circle cy="-7" r="4.5" className={elegido ? "fill-ambar" : "fill-bosque"} />
              </g>
              {rotulo(geo.punto[0], geo.punto[1] + 28 * px, tamanio.ancho < 520 ? `${a.superficieUtilHa} ha` : `${geo.rotulo} · ${a.superficieUtilHa} ha`, 12)}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
