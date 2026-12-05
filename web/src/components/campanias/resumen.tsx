"use client";

import { Ayuda, ConAyuda } from "@/components/comunes/ayuda";
import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { useDatos } from "@/components/comunes/datos";
import { tarjetaClase } from "@/components/comunes/formulario";
import { useSesion } from "@/components/comunes/sesion";
import { lotePorId, plural, type CampaniaVista } from "@/components/inicio/modelo";
import { Button } from "@/components/ui/button";
import { numero, usd } from "@/dominio/calculos";
import { cn } from "@/lib/utils";

export function PestaniaResumen({ campania: c, editable }: { campania: CampaniaVista; editable: boolean }) {
  const { datos } = useDatos();
  const { capacidades } = useSesion();
  const lotes = c.resumen.lotes;
  const ids = new Set(lotes.map((l) => l.planificacion.id));
  const predicciones = datos.predicciones.filter((p) => ids.has(p.planificacionId)).length;
  const candidatos = datos.candidatos.filter((k) => k.campaniaId === c.id);

  const todos = (condicion: (l: (typeof lotes)[number]) => boolean) => lotes.length > 0 && lotes.every(condicion);
  const conSupuestos = todos((l) => !!l.planificacion.supuestos);
  const conPrediccion = todos((l) => !!l.prediccion);
  const sembrada = lotes.some((l) => l.planificacion.fechaSiembra);
  const cosechada = todos((l) => !!l.planificacion.cosecha?.final);
  const base = `/campanias/${c.id}`;

  const recorrido = [
    { listo: true, titulo: "Lotes planificados", detalle: `${plural(lotes.length, "lote", "lotes")} con cultivar, fecha y densidad.` },
    { listo: conSupuestos, titulo: "Supuestos económicos", detalle: conSupuestos ? "Definidos para todos los lotes." : "Falta definirlos en al menos un lote.", accion: "Definir", href: `${base}/supuestos` },
    { listo: conPrediccion, titulo: "Predicción vigente por lote", detalle: conPrediccion ? "Cada lote tiene una predicción de su versión actual." : "Hay lotes sin un resultado vigente.", accion: "Predecir", href: `${base}/predicciones` },
    { listo: sembrada, titulo: "Siembra registrada", detalle: sembrada ? "La campaña tiene siembras registradas." : "Al registrar la siembra empieza el seguimiento.", accion: "Registrar", href: `${base}/planificacion` },
    { listo: cosechada, titulo: "Cosecha final", detalle: cosechada ? "Todos los lotes cosechados." : "Se registra al cosechar cada lote.", accion: sembrada ? "Cargar" : undefined, href: `${base}/cosecha` },
  ];

  const margen = c.resumen.margen;
  const indicadores = [
    { etiqueta: "Predicciones guardadas", valor: String(predicciones), nota: "incluye históricas" },
    { etiqueta: "Alertas activas", valor: String(c.alertas.length), nota: !capacidades.tieneSeguimiento ? "tu plan no incluye seguimiento" : c.estado === "En curso" ? "seguimiento diario" : "empiezan con la siembra" },
    { etiqueta: "Rinde P50", valor: c.resumen.rindeP50 === null ? "—" : numero(c.resumen.rindeP50), nota: "kg/ha, ponderado por superficie" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Indicadores" className="grid gap-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col justify-center gap-1 rounded-3xl bg-bosque p-6 text-superficie shadow-md">
          <h2 className="text-sm font-normal text-rocio">Margen bruto P50 por hectárea<Ayuda termino="margen" /></h2>
          <p className="text-4xl font-bold tabular-nums text-ambar">{margen ? usd(margen.p50) : "—"}</p>
          <p className="text-[13px] text-rocio">
            {margen ? `Entre ${usd(margen.p10)} (P10) y ${usd(margen.p90)} (P90)${c.resumen.lotesConResultado < lotes.length ? " · parcial" : ""}` : "Sin predicciones vigentes"}
          </p>
        </div>
        {indicadores.map((k) => (
          <div key={k.etiqueta} className={cn(tarjetaClase, "flex flex-col justify-center gap-1")}>
            <h2 className="text-sm font-normal text-texto-secundario"><ConAyuda rotulo={k.etiqueta} /></h2>
            <p className="text-3xl font-bold tabular-nums">{k.valor}</p>
            <p className="text-xs text-texto-secundario">{k.nota}</p>
          </div>
        ))}
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-labelledby="t-lotes" className={cn(tarjetaClase, "flex flex-col gap-2")}>
          <h2 id="t-lotes" className="text-xl text-titulo">Lotes de la campaña</h2>
          <ul className="divide-y divide-divisor">
            {lotes.map(({ planificacion: p, prediccion, margen: m }) => (
              <li key={p.id} className="flex flex-col gap-1 py-3.5">
                <p className="flex justify-between gap-2"><strong>{lotePorId(p.loteId).nombre}</strong><span className="text-sm text-texto-secundario">{p.superficieHa} ha</span></p>
                <p className="text-sm">{p.cultivar} · {p.fechaSiembra ? `sembrado el ${p.fechaSiembra}` : `siembra prevista ${p.fechaPrevista}`}</p>
                <p className="flex flex-wrap gap-x-4 text-sm">
                  <span>Rinde P50: <strong>{prediccion ? `${numero(prediccion.p50)} kg/ha` : "sin predicción"}</strong></span>
                  <span>Margen P50: <strong>{m ? `${usd(m.p50)}/ha` : "—"}</strong></span>
                </p>
                {datos.predicciones.some((x) => x.planificacionId === p.id && x.version < p.version) && (
                  <p className="text-[13px] text-advertencia-texto">Hay predicciones de una versión anterior de la planificación (históricas).</p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-5">
          <section aria-labelledby="t-recorrido" className={cn(tarjetaClase, "flex flex-col gap-2")}>
            <h2 id="t-recorrido" className="text-xl text-titulo">Recorrido</h2>
            <ol className="divide-y divide-divisor">
              {recorrido.map((r) => (
                <li key={r.titulo} className="flex items-center gap-3 py-3">
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", r.listo ? "bg-accion text-superficie" : "bg-superficie-hundida text-texto-secundario")}>
                    {r.listo ? <Check aria-label="Completo" className="size-4.5" /> : <Circle aria-label="Pendiente" className="size-3" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col"><span className="font-semibold">{r.titulo}</span><span className="text-[13px] text-texto-secundario">{r.detalle}</span></span>
                  {!r.listo && editable && r.accion && <Button asChild variant="outline" size="sm"><Link href={r.href!} aria-label={`${r.accion}: ${r.titulo}`}>{r.accion}</Link></Button>}
                </li>
              ))}
            </ol>
          </section>

          {candidatos.map((k) => (
            <section key={k.avisoId} aria-label="Campo candidato a alquilar" className={cn(tarjetaClase, "flex flex-col items-start gap-2")}>
              <h2 className="text-xl text-titulo">Campo candidato a alquilar</h2>
              <p className="font-semibold">{k.nombre}</p>
              <p className="text-sm">Margen bruto total P50: <strong>{usd(k.margenTotal)}</strong> · {usd(k.margenHa)} por ha útil. Evaluado el {k.fecha}.</p>
              <p className="text-[13px] text-advertencia-texto">{k.lotesEnRiesgo} de {k.lotes} lotes con P10 por debajo del rinde de indiferencia.</p>
              <Button asChild variant="outline"><Link href={`/alquileres/evaluar?aviso=${k.avisoId}`}>Ver evaluación</Link></Button>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
