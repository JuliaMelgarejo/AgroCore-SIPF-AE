"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { repositorioBaseProductiva } from "@/repositorios/base-productiva";
import { DATOS_INICIALES, type DatosDemo } from "@/datos/estado";

const Contexto = createContext<{ datos: DatosDemo; guardar: (datos: DatosDemo) => void } | null>(null);

export function ProveedorDatos({ children }: { children: React.ReactNode }) {
  const [datos, setDatos] = useState<DatosDemo>(DATOS_INICIALES);
  const guardar = useCallback((nuevos: DatosDemo) => {
    repositorioBaseProductiva.sincronizar(nuevos);
    setDatos(nuevos);
  }, []);
  const valor = useMemo(() => ({ datos, guardar }), [datos, guardar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("useDatos requiere ProveedorDatos");
  return contexto;
}
