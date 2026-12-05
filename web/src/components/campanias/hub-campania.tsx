"use client";

/** Cabecera y pestañas de la campaña: exportar (CUU23), finalizar (CUU36) y eliminar (CUU37). */
import { botonSobreFoto } from "@/components/comunes/estilos";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Download, FlagTriangleRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDatos } from "@/components/comunes/datos";
import { EncabezadoFoto } from "@/components/comunes/encabezado-foto";
import { Cargando, Confirmacion, ErrorEstado, Limite, Vacio } from "@/components/comunes/estados";
import { Mensaje, Seleccion } from "@/components/comunes/formulario";
import { InsigniaCampania } from "@/components/comunes/insignias";
import { useSesion } from "@/components/comunes/sesion";
import { armarCampanias, lotePorId, type CampaniaVista } from "@/components/inicio/modelo";
import { fotoDeEspecie } from "@/components/inicio/tarjetas-campania";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { numero } from "@/dominio/calculos";
import type { Formato } from "@/dominio/politica-plan";
import { cn } from "@/lib/utils";
import { servicioEliminarCampania, servicioFinalizarCampania } from "@/servicios/gestionar-campania";

const PESTANIAS = [
  ["resumen", "Resumen"], ["planificacion", "Planificación"], ["supuestos", "Supuestos"], ["predicciones", "Predicciones"],
  ["escenarios", "Escenarios"], ["seguimiento", "Seguimiento"], ["cosecha", "Cosecha e historial"],
];
const FORMATOS: Formato[] = ["PDF", "CSV", "JSON"];

/** Campaña con las reglas del plan aplicadas; se puede editar solo si está activa. */
export function useCampania(id: string) {
  const { datos } = useDatos();
  const { capacidades } = useSesion();
  const campania = useMemo(() => armarCampanias(capacidades, datos).find((c) => c.id === id), [capacidades, datos, id]);
  return { campania, editable: !!campania?.activa };
}

function DialogoExportar({ campania, abierto, alCerrar }: { campania: CampaniaVista; abierto: boolean; alCerrar: () => void }) {
  const { plan, capacidades } = useSesion();
  const habilitados = capacidades.plan.formatosHabilitados;
  const [elegido, setElegido] = useState<Formato>("PDF");
  const formato = habilitados.includes(elegido) ? elegido : habilitados[0];

  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && alCerrar()}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto rounded-2xl p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl">Exportar reporte</DialogTitle>
          <DialogDescription>Incluye resultados, unidades, fuentes, fechas, entradas y versión de modelo, y distingue datos observados de estimados.</DialogDescription>
        </DialogHeader>
        {habilitados.length === 0 ? (
          <Limite tipo="limite" titulo={`El plan ${plan} no incluye exportación`} texto="Profesional exporta PDF; Empresarial, PDF, CSV y JSON.">
            {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
          </Limite>
        ) : (
          <>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm font-semibold">Formato</legend>
              {FORMATOS.map((f) => {
                const disponible = habilitados.includes(f);
                return (
                  <label key={f} className={cn("flex min-h-12 items-center gap-3 rounded-xl border px-3", formato === f ? "border-accion" : "border-divisor", disponible ? "cursor-pointer" : "text-texto-secundario")}>
                    <input type="radio" name="formato" checked={formato === f} disabled={!disponible} onChange={() => setElegido(f)} className="size-4.5 accent-accion" />
                    <span className="font-semibold">{f}</span>
                    {!disponible && <span className="text-[13px]">Disponible en Empresarial</span>}
                  </label>
                );
              })}
            </fieldset>
            <Seleccion etiqueta="Contenido" opciones={["Predicciones y escenarios de todos los lotes", "Solo predicciones", "Historial y contraste con cosecha"].map((t) => ({ valor: t, texto: t }))} />
          </>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={alCerrar}>Cancelar</Button>
          {formato && (
            <Button onClick={() => { alCerrar(); toast.info(`Exportación simulada: todavía no se genera el archivo ${formato} de «${campania.nombre}».`); }}>
              Generar {formato}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogoFinalizar({ campania, abierto, alCerrar }: { campania: CampaniaVista; abierto: boolean; alCerrar: () => void }) {
  const { datos, guardar } = useDatos();
  const [motivos, setMotivos] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const cerrar = () => { setMotivos({}); setError(""); alCerrar(); };

  return (
    <Dialog open={abierto} onOpenChange={(a) => !a && cerrar()}>
      <DialogContent className="max-h-[92dvh] gap-4 overflow-y-auto rounded-2xl p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl">Finalizar «{campania.nombre}»</DialogTitle>
          <DialogDescription>La campaña pasa a Finalizada, se detiene el seguimiento y se libera el cupo de campaña activa. Queda en solo lectura.</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2">
          {campania.resumen.lotes.map(({ planificacion: p }) => (
            <li key={p.id} className="flex flex-col gap-2 rounded-xl bg-superficie-hundida p-3">
              <p className="flex flex-wrap justify-between gap-2">
                <strong>{lotePorId(p.loteId).nombre}</strong>
                <span className="text-[13px]">{p.cosecha?.final ? "Cosecha final registrada" : p.fechaSiembra ? "Sin cosecha final" : "Sin siembra registrada"}</span>
              </p>
              {!p.cosecha?.final && (
                <Seleccion etiqueta="Motivo sin cosecha final" value={motivos[p.id] ?? ""} onChange={(e) => { setMotivos({ ...motivos, [p.id]: e.target.value }); setError(""); }} opciones={[{ valor: "", texto: "Elegí un motivo" }, { valor: "perdido", texto: "Cultivo perdido" }, { valor: "nosembrado", texto: "No sembrado" }]} />
              )}
            </li>
          ))}
        </ul>
        {error && <Mensaje tono="error">{error}</Mensaje>}
        <DialogFooter>
          <Button variant="outline" onClick={cerrar}>No finalizar</Button>
          <Button
            onClick={() => {
              const r = servicioFinalizarCampania.finalizar(datos, campania.id, motivos);
              if (!r.ok) return setError(r.error);
              guardar(r.datos);
              cerrar();
              toast.success("Campaña finalizada. Se detuvo el seguimiento y se liberó el cupo.");
            }}
          >
            Finalizar campaña
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function HubCampania({ id, children }: { id: string; children: React.ReactNode }) {
  const ruta = usePathname();
  const router = useRouter();
  const { datos, guardar } = useDatos();
  const { plan, modo, capacidades, cambiar } = useSesion();
  const { campania: c, editable } = useCampania(id);
  const [dialogo, setDialogo] = useState<"exportar" | "finalizar" | "eliminar" | null>(null);
  const cerrar = () => setDialogo(null);

  if (!c) {
    return (
      <Vacio titulo="No encontramos esta campaña" texto="Puede haber sido eliminada. En esta demostración, las campañas nuevas se pierden al recargar la página.">
        <Button asChild><Link href="/inicio">Volver a Inicio</Link></Button>
      </Vacio>
    );
  }

  const accion = botonSobreFoto;
  const [titulo, resaltado] = c.nombre.endsWith(c.cicloAgricola) ? [c.nombre.slice(0, -c.cicloAgricola.length).trim(), c.cicloAgricola] : [c.nombre, ""];

  return (
    <div className="flex flex-col gap-5">
      <EncabezadoFoto
          volver={
            <Link href="/inicio" className="flex min-h-11 items-center gap-1.5 rounded-full bg-bosque/60 px-4 text-sm font-medium hover:bg-bosque">
              <ArrowLeft aria-hidden="true" className="size-4" />Inicio
            </Link>
          }
          foto={fotoDeEspecie(c.especie)}
          titulo={titulo}
          resaltado={resaltado}
          texto={`${c.especie} · ciclo ${c.cicloAgricola} · ${c.lotes.map((l) => lotePorId(l).nombre).join(", ")} · ${numero(c.resumen.superficieHa)} ha`}
          acciones={
            <>
              <Button variant="outline" className={accion} onClick={() => setDialogo("exportar")}><Download aria-hidden="true" />Exportar</Button>
              {editable && <Button variant="outline" className={accion} onClick={() => setDialogo("finalizar")}><FlagTriangleRight aria-hidden="true" />Finalizar</Button>}
            </>
          }
        >
          <InsigniaCampania estado={c.estado} congelada={c.congelada} />
      </EncabezadoFoto>

      {c.congelada && (
        <Limite tipo="congelada" titulo="Esta campaña está congelada" texto={plan === "Plano" ? "Se puede consultar, pero no editar, predecir, simular ni seguir. Se conserva durante dos años y se reactiva al contratar un plan pago con cupo." : `El plan ${plan} no tiene cupo para esta campaña. Se consulta, pero no se edita ni se sigue.`}>
          {capacidades.gestionaSuscripcion && <Button asChild><Link href="/cuenta">Ver planes</Link></Button>}
        </Limite>
      )}
      {c.estado === "Finalizada" && <Mensaje tono="info">Campaña finalizada: se consulta en solo lectura. Sus cosechas alimentan el historial productivo.</Mensaje>}

      <label className="flex flex-col gap-1.5 text-sm font-semibold md:hidden">
        Sección de la campaña
        <select value={PESTANIAS.find(([slug]) => ruta === `/campanias/${id}/${slug}`)?.[0] ?? ""} onChange={(e) => router.push(`/campanias/${id}/${e.target.value}`)} className="min-h-12 w-full rounded-full border border-borde-control bg-superficie px-4 text-base font-semibold shadow-sm">
          {PESTANIAS.map(([slug, texto]) => <option key={slug} value={slug}>{texto}</option>)}
        </select>
      </label>
      <nav aria-label="Secciones de la campaña" className="-mx-1 hidden overflow-x-auto px-1 py-1 [scrollbar-width:none] md:block">
        <ul className="flex min-w-max gap-2">
          {PESTANIAS.map(([slug, texto]) => {
            const activa = ruta === `/campanias/${id}/${slug}`;
            return (
              <li key={slug}>
                <Link href={`/campanias/${id}/${slug}`} aria-current={activa ? "page" : undefined} ref={activa ? (el) => el?.scrollIntoView({ block: "nearest", inline: "nearest" }) : undefined} className={cn("flex min-h-11 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium shadow-sm", activa ? "bg-bosque text-superficie" : "bg-superficie hover:bg-superficie-hundida")}>
                  {texto}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {modo === "cargando" ? (
        <Cargando texto="Cargando la campaña…" />
      ) : modo === "error" ? (
        <ErrorEstado titulo="No pudimos cargar esta campaña" texto="Los datos confirmados no se modificaron. Volvé a intentar." alReintentar={() => cambiar({ modo: "normal" })} />
      ) : (
        children
      )}

      {/* La acción irreversible va aparte, al final, lejos de las acciones habituales (CUU37). */}
      {!c.congelada && modo !== "cargando" && modo !== "error" && (
        <section aria-labelledby="t-eliminar" className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-divisor pt-5">
          <div className="max-w-[60ch]">
            <h2 id="t-eliminar" className="text-base">Eliminar campaña</h2>
            <p className="text-sm text-texto-secundario">Deja de estar disponible junto con sus predicciones y escenarios. No se puede deshacer.</p>
          </div>
          <Button variant="outline" className="border-error-texto text-error-texto hover:bg-error-fondo hover:text-error-texto" onClick={() => setDialogo("eliminar")}><Trash2 aria-hidden="true" />Eliminar campaña</Button>
        </section>
      )}

      <DialogoExportar campania={c} abierto={dialogo === "exportar"} alCerrar={cerrar} />
      <DialogoFinalizar campania={c} abierto={dialogo === "finalizar"} alCerrar={cerrar} />
      <Confirmacion
        abierto={dialogo === "eliminar"}
        alCerrar={cerrar}
        titulo={`¿Eliminar «${c.nombre}»?`}
        consecuencias={[
          "La campaña, sus predicciones y sus escenarios dejan de estar disponibles.",
          "Se detiene el seguimiento y se libera el cupo de campaña activa.",
          "El alta no se repone en el tope del ciclo agrícola.",
        ]}
        textoAccion="Eliminar campaña"
        irreversible
        destructiva
        alConfirmar={() => {
          const r = servicioEliminarCampania.eliminar(datos, c.id);
          if (!r.ok) return;
          router.push("/inicio");
          guardar(r.datos);
          toast.success("Campaña eliminada. El alta del ciclo no se repone.");
        }}
      />
    </div>
  );
}
