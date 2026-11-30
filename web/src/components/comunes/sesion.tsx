"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { useDatos } from "@/components/comunes/datos";
import { ALERTAS_DEMO, CICLO_DEMO, CUENTA_DEMO, PRIORIDAD_CUPO_DEMO } from "@/datos/demo";
import { politicaPlan, type Capacidades, type Cupo } from "@/dominio/politica-plan";
import type { ModoDatos, NombrePlan, Rol } from "@/dominio/tipos";

export interface Notificacion {
  id: string;
  titulo: string;
  detalle: string;
  tono: "grave" | "advertencia" | "info";
  destino: string;
}

interface Sesion {
  plan: NombrePlan;
  rol: Rol;
  modo: ModoDatos;
  capacidades: Capacidades;
  cupos: Cupo[];
  usuario: { nombre: string; iniciales: string; rolTexto: string };
  notificaciones: Notificacion[];
  cambiar: (cambios: Partial<{ plan: NombrePlan; rol: Rol; modo: ModoDatos }>) => void;
}

const Contexto = createContext<Sesion | null>(null);

/** Sesión simulada. Con la API real, el servidor entrega capacidades, cupos y notificaciones. */
export function ProveedorSesion({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<{ plan: NombrePlan; rol: Rol; modo: ModoDatos }>({
    plan: "Profesional",
    rol: "titular",
    modo: "normal",
  });

  const { datos } = useDatos();

  const sesion = useMemo<Sesion>(() => {
    const { plan, rol } = estado;
    const capacidades = politicaPlan.capacidades(plan, rol);
    const campanias = politicaPlan.aplicarCupo(datos.campanias, plan, PRIORIDAD_CUPO_DEMO);
    const nombre = rol === "datos" ? "Lucía Benítez" : rol === "modelos" ? "Tomás Ibarra" : rol === "miembro" ? CUENTA_DEMO.miembro : datos.cuenta.titular;
    const notificaciones: Notificacion[] = capacidades.tieneSeguimiento
      ? ALERTAS_DEMO.filter((a) => campanias.some((c) => c.id === a.campaniaId && c.activa)).map((a) => ({
          id: a.id,
          titulo: `${a.tipo} · ${a.lote}`,
          detalle: `${a.detalle} (${a.fecha})`,
          tono: a.grave ? "grave" : "advertencia",
          destino: `/campanias/${a.campaniaId}/seguimiento`,
        }))
      : [];
    for (const q of datos.consultas.filter((x) => x.estado === "pendiente")) {
      const aviso = datos.misAvisos.find((a) => a.id === q.avisoId);
      notificaciones.push({ id: q.id, titulo: `Consulta nueva sobre ${aviso?.titulo.split(" · ")[0] ?? "tu aviso"}`, detalle: `Recibida el ${q.fecha}. Aceptala para compartir los datos de contacto.`, tono: "info", destino: "/avisos?tab=recibidas" });
    }

    return {
      ...estado,
      capacidades,
      cupos: politicaPlan.cupos(plan, datos.campanias, CICLO_DEMO, PRIORIDAD_CUPO_DEMO),
      usuario: {
        nombre,
        iniciales: nombre.split(" ").map((p) => p[0]).join(""),
        rolTexto: rol === "datos" ? "Administración de datos" : rol === "modelos" ? "Responsable de modelos" : rol === "miembro" ? "Miembro de la cuenta" : "Titular de la cuenta",
      },
      notificaciones,
      cambiar: (cambios) => setEstado((previo) => ({ ...previo, ...cambios })),
    };
  }, [estado, datos]);

  return <Contexto.Provider value={sesion}>{children}</Contexto.Provider>;
}

export function useSesion() {
  const sesion = useContext(Contexto);
  if (!sesion) throw new Error("useSesion requiere ProveedorSesion");
  return sesion;
}
