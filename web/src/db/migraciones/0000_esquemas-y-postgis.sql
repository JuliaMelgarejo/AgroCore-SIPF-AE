-- Tarea A-03: PostGIS y el esquema crudo.
-- El esquema limpio lo crea la migración siguiente (drizzle-kit lo genera desde pgSchema("limpio")).
CREATE EXTENSION IF NOT EXISTS postgis;
--> statement-breakpoint
CREATE SCHEMA IF NOT EXISTS crudo;
--> statement-breakpoint
COMMENT ON SCHEMA crudo IS 'Datos tal como llegan de cada fuente, sin tocar, con fecha de descarga.';
