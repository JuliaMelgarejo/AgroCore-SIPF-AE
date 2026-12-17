// Catálogos de referencia (tareas A-04 y A-09). Esquema public.
// Nombres según el diagrama del dataset de entrenamiento y la planilla de tareas.
// TODO(T-05): confirmar nombres y tipos cuando el equipo apruebe el modelo; el DER v2
// (docs/der-agrocore-v2.drawio) usa además LOCALIDAD, que todavía no se carga.
import { sql } from "drizzle-orm";
import { check, index, integer, numeric, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { geometria } from "./tipos";
import { fuenteDato } from "./fuentes";

export const provincia = pgTable(
  "provincia",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    nombre: text().notNull(),
    // Código de la provincia en Georef/INDEC, por ejemplo "06" para Buenos Aires.
    codigoIndec: text().notNull(),
    contorno: geometria("MultiPolygon"),
    actualizado: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("provincia_codigo_indec_uq").on(t.codigoIndec),
    index("provincia_contorno_gix").using("gist", t.contorno),
  ],
);

export const departamento = pgTable(
  "departamento",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    provinciaId: integer()
      .notNull()
      .references(() => provincia.id),
    nombre: text().notNull(),
    // Código de cinco dígitos de Georef/INDEC, por ejemplo "06021".
    codigoIndec: text().notNull(),
    contorno: geometria("MultiPolygon"),
    // Punto representativo para pedir el clima del departamento (NASA POWER).
    centroide: geometria("Point"),
    actualizado: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("departamento_codigo_indec_uq").on(t.codigoIndec),
    index("departamento_provincia_idx").on(t.provinciaId),
    index("departamento_contorno_gix").using("gist", t.contorno),
    check("departamento_nombre_no_vacio", sql`length(trim(${t.nombre})) > 0`),
  ],
);

export const especie = pgTable(
  "especie",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    nombre: text().notNull(),
    // Temperatura base para los grados día, en °C.
    tempBaseC: numeric({ precision: 4, scale: 1 }),
    // Humedad de recibo de la norma de comercialización, en %.
    humedadBasePct: numeric({ precision: 4, scale: 1 }),
    // De dónde sale cada valor (bibliografía o norma, con página). Obligatorio si hay valores.
    fuenteTempBase: text(),
    fuenteHumedadBase: text(),
  },
  (t) => [
    uniqueIndex("especie_nombre_uq").on(t.nombre),
    check("especie_humedad_rango", sql`${t.humedadBasePct} is null or (${t.humedadBasePct} > 0 and ${t.humedadBasePct} < 100)`),
    check("especie_fuente_temp", sql`${t.tempBaseC} is null or ${t.fuenteTempBase} is not null`),
    check("especie_fuente_humedad", sql`${t.humedadBasePct} is null or ${t.fuenteHumedadBase} is not null`),
  ],
);

// Cartas de suelo del INTA, escala 1:50.000 (tarea A-09). Una fila por unidad cartográfica.
export const cartaSuelo = pgTable(
  "carta_suelo",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    provinciaId: integer().references(() => provincia.id),
    // Identificador de la unidad en la fuente (para recargar sin duplicar).
    codigoUnidad: text().notNull(),
    simbolo: text(),
    serie: text(),
    // Índice de Productividad (0 a 100). Nulo si la fuente no lo trae.
    indiceProductividad: numeric({ precision: 5, scale: 2 }),
    capacidadUso: text(),
    contorno: geometria("MultiPolygon").notNull(),
    fuenteDatoId: integer().references(() => fuenteDato.id),
  },
  (t) => [
    uniqueIndex("carta_suelo_unidad_uq").on(t.fuenteDatoId, t.codigoUnidad),
    index("carta_suelo_contorno_gix").using("gist", t.contorno),
    check(
      "carta_suelo_ip_rango",
      sql`${t.indiceProductividad} is null or (${t.indiceProductividad} >= 0 and ${t.indiceProductividad} <= 100)`,
    ),
  ],
);
