// Configuración de drizzle-kit (tarea A-02).
// Lee DATABASE_URL de web/.env.local, igual que Next.js. Ver infra/README.md.
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("Falta DATABASE_URL en web/.env.local (ver web/.env.example e infra/README.md).");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/esquema/index.ts",
  out: "./src/db/migraciones",
  casing: "snake_case",
  dbCredentials: { url },
  // Las tablas internas de PostGIS (spatial_ref_sys) no son nuestras: drizzle-kit no las toca.
  extensionsFilters: ["postgis"],
  schemaFilter: ["public", "limpio", "crudo"],
  migrations: { table: "migraciones_drizzle", schema: "public" },
  strict: true,
  verbose: true,
});
