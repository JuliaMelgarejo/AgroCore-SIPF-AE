"use client";

/** Mapa satelital con respaldo ilustrativo si no hay clave o el proveedor no responde. */
import { useState } from "react";
import dynamic from "next/dynamic";
import { proveedorMapas } from "@/adaptadores/proveedor-mapas";
import { MapaCampos } from "./mapa-campos";
import type { PropsMapa } from "./mapa-satelital";

const MapaSatelital = dynamic(() => import("./mapa-satelital"), {
  ssr: false,
  loading: () => <p role="status" className="absolute inset-0 flex items-center justify-center bg-bosque text-superficie">Cargando el mapa satelital…</p>,
});

export function Mapa(props: PropsMapa) {
  const estilo = proveedorMapas.estiloSatelital();
  const [fallo, setFallo] = useState(false);

  if (!estilo || fallo) {
    return (
      <>
        <MapaCampos {...props} />
        <p role="status" className="absolute bottom-3 right-3 rounded-lg bg-superficie px-3 py-1.5 text-xs shadow-md">
          Mapa ilustrativo: {estilo ? "el satelital no respondió" : "falta la clave de MapTiler"}.
        </p>
      </>
    );
  }
  return <MapaSatelital {...props} estilo={estilo} alFallar={() => setFallo(true)} />;
}
