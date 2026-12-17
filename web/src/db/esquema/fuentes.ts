// Esquemas de PostgreSQL de los datos (tarea A-03) y registro de fuentes (A-05).
//   crudo:  lo que devolvió cada fuente, sin tocar (lo crea la migración 0000).
//   limpio: datos validados, en unidades canónicas y sin duplicados.
//   public: tablas de la app y dataset de entrenamiento.
import { sql } from "drizzle-orm";
import { check, integer, pgSchema, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const limpio = pgSchema("limpio");

// Cada corrida de un script de carga actualiza su fila: cuándo, cómo terminó y cuántas filas cargó.
export const fuenteDato = limpio.table(
  "fuente_dato",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Nombre corto y estable, por ejemplo "georef", "magyp_estimaciones", "nasa_power".
    nombre: text().notNull(),
    descripcion: text(),
    url: text(),
    licencia: text(),
    fechaDescarga: timestamp({ withTimezone: true }),
    estado: text().notNull().default("pendiente"),
    filasCargadas: integer().notNull().default(0),
    detalleError: text(),
  },
  (t) => [
    uniqueIndex("fuente_dato_nombre_uq").on(t.nombre),
    check("fuente_dato_estado", sql`${t.estado} in ('pendiente', 'ok', 'error')`),
  ],
);
