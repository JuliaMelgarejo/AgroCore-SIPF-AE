/** CUU01 (iniciar sesión y restablecer la contraseña) y CUU02 (registrarse). La autenticación es simulada. */
import { SUSCRIPCION_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { cuitValido } from "@/dominio/cuit";
import { PERFIL_SIN_RESPONDER } from "@/dominio/perfil-uso";
import type { Resultado } from "./resultado";

const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const correoValido = (c: string) => CORREO.test(c.trim());

/** Requisito de contraseña tomado del prototipo. */
export const AYUDA_CLAVE = "Al menos 8 caracteres, con letras y números.";
export const claveValida = (c: string) => c.length >= 8 && /[A-Za-z]/.test(c) && /\d/.test(c);

/** Respuestas del sistema que en el producto real decide el servidor (CUU01 2b a 2e). */
export type RespuestaAcceso = "correcta" | "no-coincide" | "inhabilitado" | "otra-sesion" | "sin-empresarial";

export const MENSAJES_ACCESO: Record<Exclude<RespuestaAcceso, "correcta" | "otra-sesion">, { titulo: string; texto: string }> = {
  "no-coincide": { titulo: "No pudimos iniciar sesión", texto: "El correo o la contraseña no son correctos. Probá de nuevo o restablecé tu contraseña." },
  inhabilitado: { titulo: "Acceso no habilitado", texto: "Tu usuario o tu cuenta están inhabilitados. Comunicate con soporte de AgroCore desde el formulario de ayuda del sitio." },
  "sin-empresarial": { titulo: "La cuenta ya no tiene el plan Empresarial", texto: "Los miembros solo pueden ingresar mientras la cuenta tenga ese plan. Pedile al titular que lo contrate." },
};

export class ServicioIniciarSesion {
  /** CUU01 2a: informa el dato faltante. */
  faltantes(correo: string, clave: string) {
    return { correo: correo.trim() ? "" : "Ingresá tu correo electrónico.", password: clave ? "" : "Ingresá tu contraseña." };
  }

  /** CUU01 1a.4. Devuelve el motivo del rechazo o `null`. */
  nuevaClave(clave: string, repetida: string): string | null {
    if (!claveValida(clave)) return `La contraseña es débil. ${AYUDA_CLAVE}`;
    if (clave !== repetida) return "Las contraseñas no coinciden.";
    return null;
  }
}

export interface FormularioRegistro { nombre: string; apellido: string; cuit: string; correo: string; telefono: string; clave: string }
export type ErroresRegistro = Partial<Record<keyof FormularioRegistro, string>>;

export class ServicioRegistrarse {
  validar(f: FormularioRegistro): ErroresRegistro {
    const e: ErroresRegistro = {};
    if (!f.nombre.trim()) e.nombre = "Ingresá tu nombre.";
    if (!f.apellido.trim()) e.apellido = "Ingresá tu apellido.";
    if (!cuitValido(f.cuit)) e.cuit = "El CUIL o CUIT no es válido: revisá los 11 dígitos.";
    if (!correoValido(f.correo)) e.correo = "Ingresá un correo válido.";
    if (f.telefono.replace(/\D/g, "").length < 8) e.telefono = "Ingresá un teléfono con código de área.";
    if (!claveValida(f.clave)) e.clave = AYUDA_CLAVE;
    return e;
  }

  /** La demostración reemplaza la cuenta en memoria. La contraseña no se guarda. */
  registrar(datos: DatosDemo, f: FormularioRegistro, aceptaTyC: boolean): Resultado {
    if (!aceptaTyC) return { ok: false, error: "La aceptación de los términos y condiciones es obligatoria. No se creó ninguna cuenta." };
    if (Object.keys(this.validar(f)).length > 0) return { ok: false, error: "Hay datos incompletos o inválidos." };
    const correo = f.correo.trim().toLowerCase();
    // En la demostración, el CUIT de la titular de ejemplo es el único registrado.
    const duplicada = datos.usuarios.some((u) => u.correo.toLowerCase() === correo) || f.cuit.replace(/\D/g, "") === "27287654311";
    if (duplicada) return { ok: false, error: "Ya existe una cuenta con ese correo o CUIT. AgroCore admite una cuenta por CUIL o CUIT: iniciá sesión o restablecé tu contraseña." };
    const nombre = `${f.nombre.trim()} ${f.apellido.trim()}`;
    const digitos = f.cuit.replace(/\D/g, "");
    return {
      ok: true,
      datos: {
        ...datos,
        cuenta: { titular: nombre, correo: f.correo.trim(), telefono: f.telefono.trim(), cuit: `${digitos.slice(0, 2)}-•••••••-${digitos.slice(-1)}` },
        usuarios: [{ id: "u1", nombre, correo: f.correo.trim(), rol: "Titular", estado: "Activo" }],
        credenciales: [],
        suscripcion: SUSCRIPCION_DEMO,
        prediccionRapidaUsada: false,
        perfilUso: PERFIL_SIN_RESPONDER,
        // La cuenta nueva no hereda los campos ni la actividad de la cuenta de ejemplo.
        establecimientos: [], lotes: [], ambientes: [], analisis: [],
        campanias: [], planificaciones: [], predicciones: [], escenarios: [], seguimientos: [], observaciones: [], aplicaciones: [], recomendaciones: [],
        misAvisos: [], consultas: [], candidatos: [],
        avisos: datos.avisos.map((a) => ({ ...a, consulta: null, consultaEnviada: null, contacto: null })),
      },
    };
  }
}

export const servicioIniciarSesion = new ServicioIniciarSesion();
export const servicioRegistrarse = new ServicioRegistrarse();
