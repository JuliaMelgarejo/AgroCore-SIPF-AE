// Conexión a PostgreSQL con Drizzle (tarea A-02). Solo se usa del lado del servidor.
// La conexión se abre recién la primera vez que se pide, para que el prototipo
// siga funcionando con los datos simulados aunque no haya base configurada.
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as esquema from "./esquema";

export type BaseDeDatos = NodePgDatabase<typeof esquema>;

let instancia: BaseDeDatos | undefined;

export function obtenerDb(): BaseDeDatos {
  if (instancia) return instancia;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Falta DATABASE_URL en web/.env.local (ver infra/README.md).");
  }
  instancia = drizzle(new Pool({ connectionString: url }), { schema: esquema, casing: "snake_case" });
  return instancia;
}
