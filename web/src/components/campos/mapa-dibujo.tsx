"use client";

/** Mapa satelital del editor: contenedor punteado, vecinos oscuros y el contorno en edición. */
import { useEffect, useRef, useState } from "react";
import { LngLatBounds, Map as MapaLibre, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LngLat } from "@/dominio/poligono";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export interface PropsDibujo {
  puntos: LngLat[];
  contenedor: LngLat[] | null;
  vecinos: LngLat[][];
  encuadre: LngLat[];
  valido: boolean;
  conError: number[];
  alAgregar: (p: LngLat) => void;
  /** Rótulos sobre el mapa, por ejemplo el nombre de cada lote sugerido. */
  rotulos?: { punto: LngLat; texto: string }[];
  /** «sugerencia»: los vecinos se dibujan claros para que se vea la imagen satelital debajo. */
  vecinosComo?: "registrados" | "sugerencia";
  /** Nombre accesible cuando el mapa es solo de consulta. */
  etiqueta?: string;
}

const token = (nombre: string) => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
const poligono = (anillo: LngLat[]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [[...anillo, anillo[0]]] } });
const coleccion = <T,>(features: T[]) => ({ type: "FeatureCollection" as const, features });

function datosDibujo(puntos: LngLat[]) {
  if (puntos.length >= 3) return coleccion([poligono(puntos)]);
  return coleccion(puntos.length === 2 ? [{ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: puntos } }] : []);
}

export default function MapaDibujo({ estilo, alFallar, ...props }: PropsDibujo & { estilo: string; alFallar: () => void }) {
  const contenedorDom = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLibre | null>(null);
  const marcas = useRef<Marker[]>([]);
  const carteles = useRef<Marker[]>([]);
  const ultimas = useRef(props);
  const fallar = useRef(alFallar);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    ultimas.current = props;
    fallar.current = alFallar;
  });

  useEffect(() => {
    let cargado = false;
    const [primero, ...resto] = ultimas.current.encuadre;
    const limites = resto.reduce((l, p) => l.extend(p), new LngLatBounds(primero, primero));
    const m = new MapaLibre({ container: contenedorDom.current!, style: estilo, bounds: limites, fitBoundsOptions: { padding: 50, maxZoom: 15 }, attributionControl: { compact: true }, doubleClickZoom: false });
    mapa.current = m;
    m.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => {
      cargado = true;
      const { contenedor, vecinos, puntos, vecinosComo } = ultimas.current;
      const sugerencia = vecinosComo === "sugerencia";
      m.addSource("vecinos", { type: "geojson", data: coleccion(vecinos.map(poligono)) });
      m.addLayer({ id: "vecinos", type: "fill", source: "vecinos", paint: { "fill-color": token(sugerencia ? "--ambar" : "--bosque"), "fill-opacity": sugerencia ? 0.18 : 0.65 } });
      m.addLayer({ id: "vecinos-borde", type: "line", source: "vecinos", paint: { "line-color": token(sugerencia ? "--ambar" : "--superficie"), "line-width": sugerencia ? 2.5 : 1 } });
      m.addSource("contenedor", { type: "geojson", data: coleccion(contenedor ? [poligono(contenedor)] : []) });
      m.addLayer({ id: "contenedor", type: "line", source: "contenedor", paint: { "line-color": token("--superficie"), "line-width": 3, "line-dasharray": [2, 2] } });
      m.addSource("dibujo", { type: "geojson", data: datosDibujo(puntos) });
      m.addLayer({ id: "dibujo", type: "fill", source: "dibujo", paint: { "fill-color": token("--ambar"), "fill-opacity": 0.4 } });
      m.addLayer({ id: "dibujo-borde", type: "line", source: "dibujo", paint: { "line-color": token("--ambar"), "line-width": 3 } });
      m.on("click", (e) => ultimas.current.alAgregar([e.lngLat.lng, e.lngLat.lat]));
      if (!ultimas.current.etiqueta) m.getCanvas().style.cursor = "crosshair";
      setListo(true);
    });
    m.on("error", () => {
      if (!cargado && !m.isStyleLoaded()) fallar.current();
    });
    const observador = new ResizeObserver(() => m.resize());
    observador.observe(contenedorDom.current!);
    return () => {
      observador.disconnect();
      m.remove();
      mapa.current = null;
    };
  }, [estilo]);

  const { puntos, valido, conError } = props;
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    (m.getSource("dibujo") as GeoJSONSource).setData(datosDibujo(puntos));
    const hayError = puntos.length >= 3 && !valido;
    const color = token(hayError ? "--error-fondo" : "--ambar");
    m.setPaintProperty("dibujo", "fill-color", token(hayError ? "--error-texto" : "--ambar"));
    m.setPaintProperty("dibujo-borde", "line-color", color);
    marcas.current.forEach((x) => x.remove());
    marcas.current = puntos.map((p, i) => {
      const el = document.createElement("span");
      el.className = `flex size-6 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md ${conError.includes(i) ? "border-superficie bg-error-texto text-superficie" : "border-bosque bg-superficie text-texto"}`;
      el.textContent = String(i + 1);
      el.setAttribute("aria-hidden", "true");
      el.style.pointerEvents = "none";
      return new Marker({ element: el }).setLngLat(p).addTo(m);
    });
  }, [puntos, valido, conError, listo]);

  const { rotulos } = props;
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    carteles.current.forEach((x) => x.remove());
    carteles.current = (rotulos ?? []).map(({ punto, texto }) => {
      const el = document.createElement("span");
      el.className = "rounded-full bg-superficie px-2.5 py-1 text-sm font-bold text-texto shadow-md";
      el.textContent = texto;
      el.setAttribute("aria-hidden", "true");
      el.style.pointerEvents = "none";
      return new Marker({ element: el }).setLngLat(punto).addTo(m);
    });
  }, [rotulos, listo]);

  return (
    <div className="absolute inset-0">
      <div ref={contenedorDom} className="size-full" role="region" aria-label={props.etiqueta ?? "Mapa satelital: tocá para agregar vértices del polígono"} />
      {!listo && <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>}
    </div>
  );
}
