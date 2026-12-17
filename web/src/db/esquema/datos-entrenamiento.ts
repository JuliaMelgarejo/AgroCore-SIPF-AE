// Series limpias y dataset de entrenamiento (tarea A-05).
// Columnas según el diagrama del dataset (docs/plan-backend.md, 2.4 y 2.5).
// Son las tablas donde escriben los frentes B (clima y suelo) y C (rendimientos y dataset).
// Las claves únicas permiten correr las cargas dos veces sin duplicar (INSERT ... ON CONFLICT).
import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { departamento, especie } from "./catalogos";
import { fuenteDato, limpio } from "./fuentes";

// Campaña agrícola con el formato de MAGyP, por ejemplo "2022/23".
const campaniaValida = (col: unknown) => sql`${col} ~ '^[0-9]{4}/[0-9]{2}$'`;

// Rendimiento por departamento, campaña y especie (Estimaciones agrícolas de MAGyP). Frente C.
export const rendimientoDepartamental = limpio.table(
  "rendimiento_departamental",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    especieId: integer()
      .notNull()
      .references(() => especie.id),
    departamentoId: integer()
      .notNull()
      .references(() => departamento.id),
    campania: text().notNull(),
    supSembradaHa: numeric({ precision: 12, scale: 2 }),
    supCosechadaHa: numeric({ precision: 12, scale: 2 }),
    produccionT: numeric({ precision: 14, scale: 2 }),
    rendimientoKgHa: numeric({ precision: 8, scale: 1 }),
    fuenteDatoId: integer()
      .notNull()
      .references(() => fuenteDato.id),
  },
  (t) => [
    uniqueIndex("rendimiento_departamental_uq").on(t.departamentoId, t.especieId, t.campania),
    check("rendimiento_departamental_campania", campaniaValida(t.campania)),
    check("rendimiento_departamental_no_negativo", sql`coalesce(${t.rendimientoKgHa}, 0) >= 0
      and coalesce(${t.supSembradaHa}, 0) >= 0 and coalesce(${t.supCosechadaHa}, 0) >= 0 and coalesce(${t.produccionT}, 0) >= 0`),
  ],
);

// Clima diario en el centroide de cada departamento (NASA POWER). Frente B.
// TODO(T-05): el plan (1.2, punto 6) y el DER v2 proponen guardar el clima por celda de la
// grilla de NASA POWER (CELDA_CLIMATICA), no por departamento. Se deja por departamento,
// como en el diagrama del dataset, hasta que el equipo lo decida.
export const registroClimatico = limpio.table(
  "registro_climatico",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    departamentoId: integer()
      .notNull()
      .references(() => departamento.id),
    fecha: date().notNull(),
    tmaxC: numeric({ precision: 4, scale: 1 }),
    tminC: numeric({ precision: 4, scale: 1 }),
    lluviaMm: numeric({ precision: 6, scale: 1 }),
    radiacionMjM2: numeric({ precision: 5, scale: 2 }),
    humedadRelativaPct: numeric({ precision: 5, scale: 1 }),
    vientoMS: numeric({ precision: 5, scale: 2 }),
    fuenteDatoId: integer()
      .notNull()
      .references(() => fuenteDato.id),
  },
  (t) => [
    uniqueIndex("registro_climatico_uq").on(t.departamentoId, t.fecha),
    check("registro_climatico_lluvia", sql`${t.lluviaMm} is null or ${t.lluviaMm} >= 0`),
    check("registro_climatico_temperaturas", sql`${t.tminC} is null or ${t.tmaxC} is null or ${t.tminC} <= ${t.tmaxC}`),
  ],
);

// Suelo promedio por departamento: SoilGrids (frente B) e Índice de Productividad de las cartas del INTA (frente A, A-10).
export const sueloDepartamento = limpio.table(
  "suelo_departamento",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    departamentoId: integer()
      .notNull()
      .references(() => departamento.id),
    arcillaPct: numeric({ precision: 5, scale: 2 }),
    arenaPct: numeric({ precision: 5, scale: 2 }),
    materiaOrganicaPct: numeric({ precision: 5, scale: 2 }),
    ph: numeric({ precision: 4, scale: 2 }),
    // Promedio ponderado por superficie (RN24). Nulo si las cartas no cubren el departamento.
    indiceProductividad: numeric({ precision: 5, scale: 2 }),
    // Parte del departamento cubierta por cartas de suelo, en %.
    coberturaCartasPct: numeric({ precision: 5, scale: 2 }),
    fuenteDatoId: integer().references(() => fuenteDato.id),
  },
  (t) => [
    uniqueIndex("suelo_departamento_uq").on(t.departamentoId),
    check(
      "suelo_departamento_porcentajes",
      sql`(${t.arcillaPct} is null or ${t.arcillaPct} between 0 and 100)
      and (${t.arenaPct} is null or ${t.arenaPct} between 0 and 100)
      and (${t.materiaOrganicaPct} is null or ${t.materiaOrganicaPct} between 0 and 100)`,
    ),
    check("suelo_departamento_ph", sql`${t.ph} is null or ${t.ph} between 3 and 11`),
    check("suelo_departamento_ip", sql`${t.indiceProductividad} is null or ${t.indiceProductividad} between 0 and 100`),
  ],
);

// Filas que no pasaron una validación al ir de crudo a limpio, con la regla que fallaron.
export const rechazo = limpio.table(
  "rechazo",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    tablaDestino: text().notNull(),
    regla: text().notNull(),
    fila: jsonb().notNull(),
    fuenteDatoId: integer().references(() => fuenteDato.id),
    fecha: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("rechazo_tabla_idx").on(t.tablaDestino, t.regla)],
);

// Una fila por departamento (o lote) × campaña × especie, lista para entrenar. Frente C.
export const datasetEntrenamiento = pgTable(
  "dataset_entrenamiento",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    especieId: integer()
      .notNull()
      .references(() => especie.id),
    departamentoId: integer()
      .notNull()
      .references(() => departamento.id),
    campania: text().notNull(),
    nivel: text().notNull().default("departamento"),
    // Nulo en el nivel departamento.
    // TODO(T-05): agregar la clave foránea a lote cuando exista la tabla de la app (frente E / M2).
    loteId: integer(),
    // Variable objetivo.
    rendimientoKgHa: numeric({ precision: 8, scale: 1 }).notNull(),
    gdAcumulados: numeric({ precision: 7, scale: 1 }),
    lluviaPeriodoCriticoMm: numeric({ precision: 6, scale: 1 }),
    diasTmaxMayor35Floracion: smallint(),
    balanceHidricoMm: numeric({ precision: 7, scale: 1 }),
    arcillaPct: numeric({ precision: 5, scale: 2 }),
    materiaOrganicaPct: numeric({ precision: 5, scale: 2 }),
    ph: numeric({ precision: 4, scale: 2 }),
    indiceProductividad: numeric({ precision: 5, scale: 2 }),
    rindeTendencia5aKgHa: numeric({ precision: 8, scale: 1 }),
    particion: text(),
    versionDataset: text().notNull(),
    creado: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("dataset_entrenamiento_uq").on(t.departamentoId, t.especieId, t.campania, t.nivel, t.versionDataset),
    index("dataset_entrenamiento_version_idx").on(t.versionDataset, t.especieId),
    check("dataset_entrenamiento_campania", campaniaValida(t.campania)),
    check("dataset_entrenamiento_nivel", sql`${t.nivel} in ('departamento', 'lote')`),
    check(
      "dataset_entrenamiento_lote",
      sql`(${t.nivel} = 'departamento' and ${t.loteId} is null) or (${t.nivel} = 'lote' and ${t.loteId} is not null)`,
    ),
    check(
      "dataset_entrenamiento_particion",
      sql`${t.particion} is null or ${t.particion} in ('entrenamiento', 'prueba', 'validacion')`,
    ),
    check("dataset_entrenamiento_rinde", sql`${t.rendimientoKgHa} >= 0`),
  ],
);
