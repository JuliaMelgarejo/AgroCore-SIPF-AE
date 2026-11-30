"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { DATOS_INICIALES, type DatosDemo } from "@/datos/estado";

const Contexto = createContext<{ datos: DatosDemo; guardar: (datos: DatosDemo) => void } | null>(null);

export function ProveedorDatos({ children }: { children: React.ReactNode }) {
  const [datos, guardar] = useState<DatosDemo>(DATOS_INICIALES);
  const valor = useMemo(() => ({ datos, guardar }), [datos]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useDatos requiere ProveedorDatos");
  return contexto;
}
