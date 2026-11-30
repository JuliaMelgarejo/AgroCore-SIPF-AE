"use client";

/** Mapa satelital para marcar un único punto. Las coordenadas también se pueden escribir en el formulario. */
import { useEffect, useRef, useState } from "react";
import { Map as MapaLibre, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { LngLat } from "@/dominio/poligono";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

/** Casilda, Santa Fe. */
const CENTRO: LngLat = [-61.168, -33.044];

export default function MapaPunto({ estilo, punto, alElegir, alFallar }: { estilo: string; punto: LngLat | null; alElegir: (p: LngLat) => void; alFallar: () => void }) {
  const dom = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaLibre | null>(null);
  const marca = useRef<Marker | null>(null);
  const avisos = useRef({ alElegir, alFallar });
  const [listo, setListo] = useState(false);

  useEffect(() => {
    avisos.current = { alElegir, alFallar };
  });

  useEffect(() => {
    let cargado = false;
    const m = new MapaLibre({ container: dom.current!, style: estilo, center: CENTRO, zoom: 11.5, attributionControl: { compact: true } });
    mapa.current = m;
    m.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    m.on("load", () => { cargado = true; m.getCanvas().style.cursor = "crosshair"; setListo(true); });
    m.on("click", (e) => avisos.current.alElegir([e.lngLat.lng, e.lngLat.lat]));
    m.on("error", () => { if (!cargado && !m.isStyleLoaded()) avisos.current.alFallar(); });
    const observador = new ResizeObserver(() => m.resize());
    observador.observe(dom.current!);
    return () => { observador.disconnect(); m.remove(); mapa.current = null; marca.current = null; };
  }, [estilo]);

  const lng = punto?.[0];
  const lat = punto?.[1];
  useEffect(() => {
    const m = mapa.current;
    if (!m || !listo) return;
    marca.current?.remove();
    marca.current = null;
    if (lng === undefined || lat === undefined) return;
    const el = document.createElement("span");
    el.className = "block size-5 rounded-full border-4 border-superficie bg-error-texto shadow-lg";
    el.setAttribute("aria-hidden", "true");
    el.style.pointerEvents = "none";
    marca.current = new Marker({ element: el }).setLngLat([lng, lat]).addTo(m);
    if (!m.getBounds().contains([lng, lat])) m.jumpTo({ center: [lng, lat] });
  }, [lng, lat, listo]);

  return (
    <div className="absolute inset-0">
      <div ref={dom} className="size-full" role="region" aria-label="Mapa satelital: tocá para marcar la ubicación del lote" />
      {!listo && <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>}
    </div>
  );
}
