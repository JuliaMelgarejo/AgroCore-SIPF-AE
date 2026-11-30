"use client";

/** CUU01 (ingresar y restablecer la contraseña) y CUU02 (registrarse). */
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleCheck, Mail } from "lucide-react";
import { Ventana } from "@/components/campanias/comunes";
import { useDatos } from "@/components/comunes/datos";
import { ControlDemo } from "@/components/comunes/demo";
import { Entrada, Mensaje, Seleccion } from "@/components/comunes/formulario";
import { Marca } from "@/components/comunes/marca";
import { useSesion } from "@/components/comunes/sesion";
import { Button } from "@/components/ui/button";
import { CUENTA_DEMO } from "@/datos/demo";
import { AYUDA_CLAVE, MENSAJES_ACCESO, correoValido, servicioIniciarSesion, servicioRegistrarse, type ErroresRegistro, type FormularioRegistro, type RespuestaAcceso } from "@/servicios/acceso";

type Vista = "ingresar" | "registro" | "registrado" | "recuperar" | "enviado" | "nueva";
interface Aviso { tono: "error" | "info" | "exito"; titulo: string; texto: string }

const REGISTRO_VACIO: FormularioRegistro = { nombre: "", apellido: "", cuit: "", correo: "", telefono: "", clave: "" };
/** Datos ficticios para recorrer el alta sin tipear. */
const REGISTRO_EJEMPLO: FormularioRegistro = { nombre: "Julián", apellido: "Pereyra", cuit: "20-30123456-3", correo: "julian.pereyra@ejemplo.com", telefono: "+54 3464 555-0199", clave: "Campo2026" };

const RESPUESTAS: { valor: RespuestaAcceso; texto: string }[] = [
  { valor: "correcta", texto: "Credenciales correctas" },
  { valor: "no-coincide", texto: "No coinciden (2b)" },
  { valor: "inhabilitado", texto: "Usuario inhabilitado (2c)" },
  { valor: "otra-sesion", texto: "Sesión en otro dispositivo (2d)" },
  { valor: "sin-empresarial", texto: "Miembro sin plan Empresarial (2e)" },
];

const enlace = "inline-flex min-h-11 cursor-pointer items-center font-semibold text-accion underline underline-offset-4";

export function PantallaAcceso({ registro }: { registro: boolean }) {
  const [vista, setVista] = useState<Vista>(registro ? "registro" : "ingresar");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [faltan, setFaltan] = useState({ correo: "", password: "" });
  const [respuesta, setRespuesta] = useState<RespuestaAcceso>("correcta");
  const [otraSesion, setOtraSesion] = useState(false);
  const [alta, setAlta] = useState(REGISTRO_VACIO);
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [acepta, setAcepta] = useState(false);
  const [nueva, setNueva] = useState({ una: "", otra: "" });
  const { datos, guardar } = useDatos();
  const { rol, capacidades, cambiar } = useSesion();
  const router = useRouter();
  const miembroSinPlan = rol === "miembro" && !capacidades.puedeIngresar;

  const ir = (v: Vista) => { setVista(v); setAviso(null); setFaltan({ correo: "", password: "" }); setErrores({}); };
  const error = (titulo: string, texto: string) => setAviso({ tono: "error", titulo, texto });

  const entrar = () => {
    if (capacidades.esPersonalInterno) return router.push("/consola");
    // Una cuenta recién creada empieza en Plano y sin registros.
    if (datos.cuenta.correo !== CUENTA_DEMO.correo) cambiar({ plan: "Plano", rol: "titular", modo: "normal" });
    router.push("/inicio");
  };

  const ingresar = (e: React.FormEvent) => {
    e.preventDefault();
    const f = servicioIniciarSesion.faltantes(correo, clave);
    setFaltan(f);
    if (f.correo || f.password) return error("Faltan datos", "Completá los campos marcados.");
    const resultado = miembroSinPlan ? "sin-empresarial" : respuesta;
    if (resultado === "otra-sesion") return setOtraSesion(true);
    if (resultado !== "correcta") return setAviso({ tono: "error", ...MENSAJES_ACCESO[resultado] });
    entrar();
  };

  const registrar = (e: React.FormEvent) => {
    e.preventDefault();
    const invalidos = servicioRegistrarse.validar(alta);
    setErrores(invalidos);
    if (Object.keys(invalidos).length > 0) return error("Revisá los datos marcados", "Hay datos incompletos o inválidos.");
    const r = servicioRegistrarse.registrar(datos, alta, acepta);
    if (!r.ok) return error("No se creó la cuenta", r.error);
    guardar(r.datos);
    setCorreo(alta.correo.trim());
    setClave("");
    setRespuesta("correcta");
    ir("registrado");
  };

  const pedirEnlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correoValido(correo)) return error("Correo no válido", "Ingresá el correo electrónico de tu cuenta.");
    ir("enviado");
  };

  const guardarClave = (e: React.FormEvent) => {
    e.preventDefault();
    const motivo = servicioIniciarSesion.nuevaClave(nueva.una, nueva.otra);
    if (motivo) return error("Revisá la contraseña", motivo);
    ir("ingresar");
    setClave("");
    setAviso({ tono: "exito", titulo: "Contraseña actualizada", texto: "Ya podés ingresar con tu contraseña nueva." });
  };

  const campo = (k: keyof FormularioRegistro) => ({
    value: alta[k],
    error: errores[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => { setAlta({ ...alta, [k]: e.target.value }); setErrores({ ...errores, [k]: undefined }); setAviso(null); },
  });

  const mensaje = aviso && <Mensaje tono={aviso.tono}><strong className="block">{aviso.titulo}</strong>{aviso.texto}</Mensaje>;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section aria-label="AgroCore" className="sobre-oscuro relative isolate flex min-h-52 flex-col justify-between gap-8 overflow-hidden bg-bosque p-5 text-superficie lg:sticky lg:top-0 lg:h-dvh lg:p-12">
        <Image src="/fotos/trigo-atardecer.jpg" alt="" fill preload sizes="(min-width: 1024px) 55vw, 100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-bosque via-bosque/70 to-bosque/30" />
        <Link href="/" className="flex min-h-11 items-center gap-2.5 self-start text-lg font-bold"><Marca />AgroCore</Link>
        <div>
          <p className="max-w-[18ch] text-3xl font-medium leading-tight lg:text-5xl">Planificá cada lote <strong className="font-bold text-ambar">antes de sembrar.</strong></p>
          <p className="mt-4 hidden max-w-[48ch] text-rocio lg:block">Predicciones de rendimiento y margen, escenarios, seguimiento diario y mercado de alquileres, en un solo lugar.</p>
        </div>
      </section>

      <main className="flex flex-col items-center px-5 py-8 lg:justify-center lg:py-12">
        <div className="flex w-full max-w-md flex-col gap-5">
          <Link href="/" className="flex min-h-11 items-center gap-1.5 self-start font-semibold text-accion hover:underline"><ArrowLeft aria-hidden="true" className="size-4" />Volver al inicio</Link>
          {miembroSinPlan && <Mensaje tono="info">Demo: el rol elegido es «miembro» y la cuenta no está en Empresarial, así que el ingreso se rechaza.</Mensaje>}

          {vista === "ingresar" && (
            <form noValidate onSubmit={ingresar} className="flex flex-col gap-4">
              <h1 className="text-4xl text-titulo">Ingresar</h1>
              {mensaje}
              <Entrada etiqueta="Correo electrónico" type="email" autoComplete="username" value={correo} error={faltan.correo} onChange={(e) => { setCorreo(e.target.value); setFaltan({ ...faltan, correo: "" }); setAviso(null); }} />
              <Entrada etiqueta="Contraseña" type="password" autoComplete="current-password" value={clave} error={faltan.password} onChange={(e) => { setClave(e.target.value); setFaltan({ ...faltan, password: "" }); setAviso(null); }} />
              <button type="button" onClick={() => ir("recuperar")} className={`${enlace} -my-2 self-end text-sm`}>Olvidé mi contraseña</button>
              <Button type="submit" size="lg" className="rounded-full">Ingresar</Button>
              <p className="flex flex-wrap items-center gap-x-2">¿No tenés cuenta?<button type="button" onClick={() => ir("registro")} className={enlace}>Registrate gratis</button></p>
              <p className="text-[13px] text-texto-secundario">Cada usuario puede tener una sola sesión abierta. El personal de AgroCore ingresa por este mismo acceso y su rol abre la consola interna.</p>
              <ControlDemo titulo="respuesta del sistema">
                <Seleccion etiqueta="Al ingresar" className="w-full" value={respuesta} onChange={(e) => { setRespuesta(e.target.value as RespuestaAcceso); setAviso(null); }} opciones={RESPUESTAS} />
                <Button type="button" variant="ghost" size="sm" onClick={() => { setCorreo(datos.cuenta.correo); setClave("Campo2026"); setAviso(null); setFaltan({ correo: "", password: "" }); }}>Completar datos de ejemplo</Button>
              </ControlDemo>
            </form>
          )}

          {vista === "registro" && (
            <form noValidate onSubmit={registrar} className="flex flex-col gap-4">
              <div>
                <h1 className="text-4xl text-titulo">Crear una cuenta</h1>
                <p className="text-texto-secundario">Empezás en el plan Plano, sin cargar un medio de pago.</p>
              </div>
              {mensaje}
              <div className="grid gap-4 sm:grid-cols-2">
                <Entrada etiqueta="Nombre" autoComplete="given-name" {...campo("nombre")} />
                <Entrada etiqueta="Apellido" autoComplete="family-name" {...campo("apellido")} />
              </div>
              <Entrada etiqueta="CUIL o CUIT" inputMode="numeric" placeholder="Ej.: 20-12345678-3" autoComplete="off" {...campo("cuit")} />
              <Entrada etiqueta="Correo electrónico" type="email" autoComplete="email" {...campo("correo")} />
              <Entrada etiqueta="Teléfono" type="tel" autoComplete="tel" {...campo("telefono")} />
              <Entrada etiqueta="Contraseña" type="password" autoComplete="new-password" ayuda={AYUDA_CLAVE} {...campo("clave")} />
              <label className="flex min-h-11 items-start gap-3 text-sm">
                <input type="checkbox" checked={acepta} onChange={(e) => { setAcepta(e.target.checked); setAviso(null); }} className="mt-0.5 size-5 shrink-0 accent-accion" />
                {/* TODO(CUU02): enlazar el texto de los términos y condiciones vigentes. */}
                Leí y acepto los términos y condiciones y la política de privacidad.
              </label>
              <Button type="submit" size="lg" className="rounded-full">Crear cuenta</Button>
              <button type="button" onClick={() => ir("ingresar")} className={`${enlace} self-center`}>Ya tengo cuenta</button>
              <ControlDemo titulo="alta">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setAlta(REGISTRO_EJEMPLO); setErrores({}); setAviso(null); }}>Completar datos de ejemplo</Button>
              </ControlDemo>
            </form>
          )}

          {vista === "registrado" && (
            <div className="flex flex-col items-start gap-4">
              <CircleCheck aria-hidden="true" className="size-12 text-accion" strokeWidth={1.6} />
              <h1 className="text-4xl text-titulo">Tu cuenta está lista</h1>
              <p>Creamos la cuenta en el plan Plano con vos como titular. Al iniciar sesión tenés disponible una predicción rápida y el mercado de alquileres.</p>
              <Button size="lg" className="rounded-full" onClick={() => ir("ingresar")}>Iniciar sesión</Button>
            </div>
          )}

          {vista === "recuperar" && (
            <form noValidate onSubmit={pedirEnlace} className="flex flex-col gap-4">
              <div>
                <h1 className="text-4xl text-titulo">Restablecer la contraseña</h1>
                <p className="text-texto-secundario">Te enviamos un enlace por correo.</p>
              </div>
              {mensaje}
              <Entrada etiqueta="Correo electrónico de la cuenta" type="email" autoComplete="email" value={correo} onChange={(e) => { setCorreo(e.target.value); setAviso(null); }} />
              <Button type="submit" size="lg" className="rounded-full">Enviar instrucciones</Button>
              <button type="button" onClick={() => ir("ingresar")} className={`${enlace} self-center`}>Volver a ingresar</button>
            </form>
          )}

          {vista === "enviado" && (
            <div className="flex flex-col items-start gap-4">
              <Mail aria-hidden="true" className="size-12 text-accion" strokeWidth={1.6} />
              <h1 className="text-4xl text-titulo">Revisá tu correo</h1>
              <p role="status">Si {correo.trim()} corresponde a una cuenta, vas a recibir un enlace para crear una contraseña nueva. Vence en 60 minutos.</p>
              <Button variant="outline" onClick={() => ir("ingresar")}>Volver a ingresar</Button>
              <ControlDemo titulo="el correo no se envía">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setNueva({ una: "", otra: "" }); ir("nueva"); }}>Abrir el enlace del correo</Button>
              </ControlDemo>
            </div>
          )}

          {vista === "nueva" && (
            <form noValidate onSubmit={guardarClave} className="flex flex-col gap-4">
              <h1 className="text-4xl text-titulo">Nueva contraseña</h1>
              {mensaje}
              <Entrada etiqueta="Contraseña nueva" type="password" autoComplete="new-password" ayuda={AYUDA_CLAVE} value={nueva.una} onChange={(e) => { setNueva({ ...nueva, una: e.target.value }); setAviso(null); }} />
              <Entrada etiqueta="Repetila" type="password" autoComplete="new-password" value={nueva.otra} onChange={(e) => { setNueva({ ...nueva, otra: e.target.value }); setAviso(null); }} />
              <Button type="submit" size="lg" className="rounded-full">Guardar contraseña</Button>
            </form>
          )}
        </div>
      </main>

      {otraSesion && (
        <Ventana titulo="Ya tenés una sesión abierta" descripcion="Hay una sesión iniciada desde Chrome en Windows, hoy a las 07:40. Cada usuario puede tener una sola: si continuás, se cierra la otra." alCerrar={() => { setOtraSesion(false); setAviso({ tono: "info", titulo: "No se inició la sesión", texto: "La otra sesión sigue abierta." }); }}>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Button variant="outline" onClick={() => { setOtraSesion(false); setAviso({ tono: "info", titulo: "No se inició la sesión", texto: "La otra sesión sigue abierta." }); }}>No, cancelar</Button>
            <Button onClick={() => { setOtraSesion(false); entrar(); }}>Cerrar la otra y entrar</Button>
          </div>
        </Ventana>
      )}
    </div>
  );
}
