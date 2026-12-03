/** CUU31 (miembros) y CUU32 (credenciales de API). El correo de invitación es simulado. */
import { HOY_DEMO } from "@/datos/demo";
import type { DatosDemo } from "@/datos/estado";
import { PLANES } from "@/dominio/politica-plan";
import type { Interes } from "@/dominio/perfil-uso";
import type { NombrePlan } from "@/dominio/tipos";
import { correoValido } from "./acceso";
import type { Resultado } from "./resultado";

export class ServicioGestionarMiembros {
  usados(datos: DatosDemo) {
    return datos.usuarios.filter((u) => u.estado !== "Inhabilitado").length;
  }

  invitar(datos: DatosDemo, plan: NombrePlan, f: { nombre: string; apellido: string; correo: string }): Resultado {
    if (plan !== "Empresarial") return { ok: false, error: "Los miembros requieren el plan Empresarial." };
    const maximo = PLANES[plan].maxUsuarios;
    if (this.usados(datos) >= maximo) return { ok: false, error: `Se alcanzó el máximo de ${maximo} usuarios.` };
    if (!f.nombre.trim() || !f.apellido.trim() || !correoValido(f.correo)) return { ok: false, error: "Completá el nombre, el apellido y un correo válido." };
    const correo = f.correo.trim();
    if (datos.usuarios.some((u) => u.correo.toLowerCase() === correo.toLowerCase())) return { ok: false, error: "Ese correo ya está registrado en otro usuario." };
    return {
      ok: true,
      datos: { ...datos, usuarios: [...datos.usuarios, { id: `u${datos.usuarios.length + 1}`, nombre: `${f.nombre.trim()} ${f.apellido.trim()}`, correo, rol: "Miembro", estado: "Invitación enviada" }] },
    };
  }

  /** CUU31 3a: se inhabilita el usuario; sus registros quedan en la cuenta. */
  darDeBaja(datos: DatosDemo, id: string): DatosDemo {
    return { ...datos, usuarios: datos.usuarios.map((u) => (u.id === id && u.rol !== "Titular" ? { ...u, estado: "Inhabilitado" } : u)) };
  }
}

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export class ServicioGestionarCredencialesApi {
  /** RN09: la clave completa se devuelve una sola vez; en los datos queda solo el prefijo. */
  generar(datos: DatosDemo, plan: NombrePlan, nombre: string): { ok: true; datos: DatosDemo; clave: string } | { ok: false; error: string } {
    if (plan !== "Empresarial") return { ok: false, error: "El acceso por API requiere el plan Empresarial." };
    if (!nombre.trim()) return { ok: false, error: "Ingresá un nombre para reconocer la credencial." };
    const azar = crypto.getRandomValues(new Uint8Array(40));
    const clave = `sipf_demo_${Array.from(azar, (b) => ALFABETO[b % ALFABETO.length]).join("")}`;
    return {
      ok: true,
      clave,
      datos: { ...datos, credenciales: [{ id: `k${datos.credenciales.length + 1}`, nombre: nombre.trim(), prefijo: clave.slice(0, 14), alta: HOY_DEMO, ultimoUso: "Sin uso", estado: "Activa" }, ...datos.credenciales] },
    };
  }

  revocar(datos: DatosDemo, id: string): DatosDemo {
    return { ...datos, credenciales: datos.credenciales.map((k) => (k.id === id ? { ...k, estado: "Revocada" } : k)) };
  }
}

/** Perfil de uso: solo cambia qué se destaca en la interfaz. */
export class ServicioDefinirPerfilUso {
  guardar(datos: DatosDemo, intereses: Interes[]): DatosDemo {
    return { ...datos, perfilUso: { intereses: [...new Set(intereses)], respondido: true } };
  }

  /** «Ahora no»: no se vuelve a preguntar; se puede completar desde Perfil. */
  saltear(datos: DatosDemo): DatosDemo {
    return { ...datos, perfilUso: { ...datos.perfilUso, respondido: true } };
  }
}

export const servicioGestionarMiembros = new ServicioGestionarMiembros();
export const servicioDefinirPerfilUso = new ServicioDefinirPerfilUso();
export const servicioGestionarCredencialesApi = new ServicioGestionarCredencialesApi();
