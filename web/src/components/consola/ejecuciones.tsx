/**
 * Registro de CUU33. El temporizador no tiene pantalla en el caso de uso: la consola muestra qué quedó pendiente.
 * TODO(CUU33): endpoint interno invocado por cron (ControladorActualizarSeguimiento), junto con la API.
 */
import { tarjetaClase } from "@/components/comunes/formulario";
import { Insignia } from "@/components/comunes/insignias";
import { EJECUCIONES_DEMO } from "@/datos/consola-demo";
import { numero } from "@/dominio/calculos";
import { cn } from "@/lib/utils";

export function SeccionEjecuciones() {
  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-[75ch] text-texto-secundario">Una ejecución por día. Si un proveedor no responde se usan sus datos anteriores, y los correos sin confirmar se reintentan en la ejecución siguiente.</p>
      <div className={cn(tarjetaClase, "overflow-x-auto")} tabIndex={0} role="region" aria-label="Ejecuciones del seguimiento diario">
        <table className="w-full min-w-170 border-collapse text-left text-sm">
          <caption className="sr-only">Ejecuciones del seguimiento diario</caption>
          <thead>
            <tr className="border-b border-divisor text-texto-secundario">
              {["Ejecución", "Planificaciones", "Alertas", "Fuentes pendientes", "Resultado"].map((c) => <th key={c} scope="col" className="px-2 py-3 font-semibold">{c}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-divisor">
            {EJECUCIONES_DEMO.map((x) => (
              <tr key={x.fecha}>
                <th scope="row" className="whitespace-nowrap px-2 py-3.5 font-semibold">{x.fecha}</th>
                <td className="px-2 py-3.5 tabular-nums">{numero(x.planificaciones)}</td>
                <td className="px-2 py-3.5">{x.alertas}</td>
                <td className="px-2 py-3.5">{x.pendientes}</td>
                <td className="px-2 py-3.5"><Insignia tono={x.completa ? "exito" : "advertencia"}>{x.resultado}</Insignia></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[13px] text-texto-secundario">Registro de ejemplo, de todas las cuentas. No muestra datos de ningún cliente.</p>
    </div>
  );
}
