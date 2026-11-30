"use client";

import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
import { useEffect, useRef, useState } from "react";
import { LngLatBounds, Map as MapaLibre, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { AVISOS_DEMO } from "@/datos/demo";
import { centroide, limites, POLIGONOS_LOTES, UBICACION_AVISOS, type LngLat } from "@/datos/geo-demo";

const anillo = (c: LngLat[]): LngLat[] => [...c, c[0]];
/** Vértices de un lote; si no tiene contorno propio no se dibuja. */
const puntosDeLote = (l: { contorno: LngLat[] | null }) => (l.contorno ? anillo(l.contorno) : []);
import { campaniasDeLote, estaOfrecido, loteDeAlerta, type CampaniaVista, type Seleccion } from "./modelo";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export interface PropsMapa {
  campanias: CampaniaVista[];
  establecimiento: string;
  seleccion: Seleccion;
  verAlertas: boolean;
  verAlquiler: boolean;
  vacio: boolean;
  alElegir: (s: NonNullable<Seleccion>) => void;
  alElegirEstablecimiento: (id: string) => void;
}

/** MapLibre no entiende variables CSS: se resuelven los tokens al dibujar. */
const token = (valor: string) => {
  const nombre = /^var\((--[\w-]+)\)$/.exec(valor)?.[1];
  return nombre ? getComputedStyle(document.documentElement).getPropertyValue(nombre).trim() : valor;
};

function datosLotes({ campanias, seleccion, vacio }: PropsMapa) {
  const elegida = seleccion?.tipo === "campania" ? campanias.find((c) => c.id === seleccion.id) : undefined;
  return {
    type: "FeatureCollection" as const,
    features: (vacio ? [] : repositorioBaseProductiva.lotes()).filter((l) => l.contorno).map((l) => {
      const propia = campaniasDeLote(campanias, l.id)[0];
      const resaltado = elegida?.lotes.includes(l.id);
      const color = resaltado ? elegida!.color : propia?.color;
      const ofrecido = !color && estaOfrecido(l.id);
      const elegido = seleccion?.tipo === "lote" && seleccion.id === l.id;
      return {
        type: "Feature" as const,
        properties: {
          id: l.id,
          color: token(color ?? (ofrecido ? "var(--ambar)" : "var(--superficie)")),
          opacidad: elegida ? (resaltado ? 0.75 : 0.12) : color ? 0.55 : ofrecido ? 0.25 : 0.12,
          borde: token(elegido || ofrecido ? "var(--ambar)" : "var(--superficie)"),
          grosor: elegido || resaltado ? 4 : 2,
        },
        geometry: { type: "Polygon" as const, coordinates: [puntosDeLote(l)] },
      };
    }),
  };
}

function boton(clase: string, etiqueta: string, html: string, alActivar: () => void) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = clase;
  el.setAttribute("aria-label", etiqueta);
  el.innerHTML = html;
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    alActivar();
  });
  return el;
}

const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const pildora = "flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 px-3.5 text-[13px] font-semibold shadow-lg";
const ALERTA = '<span aria-hidden="true" class="flex size-5 items-center justify-center rounded-full bg-error-texto text-xs font-bold text-superficie">!</span>';

export default function MapaSatelital({ estilo, alFallar, ...props }: PropsMapa & { estilo: string | StyleSpecification; alFallar: () => void }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLibre | null>(null);
  const marcadores = useRef<Marker[]>([]);
  const ultimas = useRef(props);
  const fallar = useRef(alFallar);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    ultimas.current = props;
    fallar.current = alFallar;
  });

  useEffect(() => {
    let cargado = false;
    const m = new MapaLibre({
      container: contenedor.current!,
      style: estilo,
      bounds: limites(Object.values(POLIGONOS_LOTES).flat()),
      fitBoundsOptions: { padding: 80 },
      cooperativeGestures: true,
      attributionControl: { compact: true },
    });
    mapa.current = m;
    m.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      cargado = true;
      m.addSource("lotes", { type: "geojson", data: datosLotes(ultimas.current) });
      m.addLayer({ id: "lotes-relleno", type: "fill", source: "lotes", paint: { "fill-color": ["get", "color"], "fill-opacity": ["get", "opacidad"] } });
      m.addLayer({ id: "lotes-borde", type: "line", source: "lotes", paint: { "line-color": ["get", "borde"], "line-width": ["get", "grosor"] } });
      m.on("click", "lotes-relleno", (e) => {
        const id = e.features?.[0]?.properties?.id as string | undefined;
        if (id) ultimas.current.alElegir({ tipo: "lote", id });
      });
      m.on("mouseenter", "lotes-relleno", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "lotes-relleno", () => (m.getCanvas().style.cursor = ""));
      setListo(true);
    });
    // Solo se abandona el mapa si el estilo nunca llegó a cargar (clave inválida o sin conexión).
    m.on("error", () => {
      if (!cargado && !m.isStyleLoaded()) fallar.current();
    });
    const observador = new ResizeObserver(() => m.resize());
    observador.observe(contenedor.current!);
    return () => {
      observador.disconnect();
      m.remove();
      mapa.current = null;
    };
  }, [estilo]);

  const { campanias, establecimiento, seleccion, verAlertas, verAlquiler, vacio } = props;

  // Encuadre: todos los campos (más los avisos si la capa está activa) o un establecimiento.
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    const lotes = repositorioBaseProductiva.lotes().filter((l) => establecimiento === "todos" || l.establecimientoId === establecimiento);
    const contornos = repositorioBaseProductiva.establecimientos().filter((e) => establecimiento === "todos" || e.id === establecimiento).flatMap((e) => e.contorno ?? []);
    const puntos: LngLat[] = [...lotes.flatMap(puntosDeLote), ...contornos];
    if (establecimiento === "todos" && verAlquiler) puntos.push(...Object.values(UBICACION_AVISOS).map((a) => a.punto));
    // Sin campos ni avisos a la vista se mantiene el encuadre inicial.
    if (puntos.length === 0) return;
    const [so, ne] = limites(puntos);
    const angosto = m.getContainer().clientWidth < 600;
    m.fitBounds(new LngLatBounds(so, ne), {
      padding: { top: angosto ? 130 : 110, bottom: 80, left: angosto ? 50 : 90, right: angosto ? 50 : 90 },
      maxZoom: 14.6,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1400,
    });
  }, [establecimiento, verAlquiler, listo]);

  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    (m.getSource("lotes") as GeoJSONSource).setData(datosLotes(ultimas.current));

    marcadores.current.forEach((x) => x.remove());
    marcadores.current = [];
    const poner = (el: HTMLElement, punto: LngLat, offset: [number, number] = [0, 0]) => marcadores.current.push(new Marker({ element: el, offset }).setLngLat(punto).addTo(m));
    // La Esperanza y El Tala están cerca: se separan en vertical para que no se tapen.
    const separacion: Record<string, [number, number]> = { e1: [18, 26], e3: [-18, -26] };
    const conAlerta = new Set(verAlertas ? campanias.flatMap((c) => c.alertas.map(loteDeAlerta)) : []);

    if (!vacio && establecimiento === "todos") {
      repositorioBaseProductiva.establecimientos().forEach((e) => {
        const lotes = repositorioBaseProductiva.lotes().filter((l) => l.establecimientoId === e.id);
        const [so, ne] = limites(e.contorno ?? lotes.flatMap(puntosDeLote));
        const alerta = lotes.some((l) => conAlerta.has(l.id));
        poner(
          boton(`${pildora} border-superficie bg-bosque text-superficie`, `Ver el establecimiento ${e.nombre}${alerta ? ", con alertas" : ""}`,
            `${alerta ? ALERTA : ""}<span>${escapar(e.nombre)}</span><span class="font-normal text-rocio">${e.superficieHa} ha</span>`,
            () => ultimas.current.alElegirEstablecimiento(e.id)),
          [(so[0] + ne[0]) / 2, (so[1] + ne[1]) / 2],
          separacion[e.id],
        );
      });
    }

    if (!vacio && establecimiento !== "todos") {
      repositorioBaseProductiva.lotes().filter((l) => l.establecimientoId === establecimiento && l.contorno).forEach((l) => {
        const campania = campaniasDeLote(campanias, l.id)[0];
        const elegido = seleccion?.tipo === "lote" && seleccion.id === l.id;
        poner(
          boton(`${pildora} ${elegido ? "border-ambar bg-ambar text-texto" : "border-superficie bg-superficie text-texto"}`,
            `Lote ${l.nombre}, ${l.superficieHa} hectáreas. ${campania ? campania.nombre : "Sin campaña"}${conAlerta.has(l.id) ? ". Con alerta" : ""}`,
            `${conAlerta.has(l.id) ? ALERTA : ""}<span>${escapar(l.nombre)}</span><span class="font-normal">${l.superficieHa} ha</span>`,
            () => ultimas.current.alElegir({ tipo: "lote", id: l.id })),
          centroide(puntosDeLote(l)),
        );
      });
    }

    if (verAlquiler && establecimiento === "todos") {
      AVISOS_DEMO.forEach((a) => {
        const { punto, rotulo } = UBICACION_AVISOS[a.id];
        const elegido = seleccion?.tipo === "aviso" && seleccion.id === a.id;
        poner(
          boton(`${pildora} ${elegido ? "border-superficie bg-bosque text-superficie" : "border-superficie bg-ambar text-texto"}`,
            `Aviso de alquiler: ${a.titulo}, ${a.superficieUtilHa} hectáreas`,
            `<span>${escapar(rotulo)}</span><span class="font-normal">${a.superficieUtilHa} ha</span>`,
            () => ultimas.current.alElegir({ tipo: "aviso", id: a.id })),
          punto,
        );
      });
    }
  }, [campanias, establecimiento, seleccion, verAlertas, verAlquiler, vacio, listo]);

  return (
    <div className="absolute inset-0">
      <div ref={contenedor} className="size-full" role="region" aria-label="Mapa satelital de los establecimientos con sus lotes coloreados según la campaña" />
      {!listo && (
        <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>
      )}
    </div>
  );
}
