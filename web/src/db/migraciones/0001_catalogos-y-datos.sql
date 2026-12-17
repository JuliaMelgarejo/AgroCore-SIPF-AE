CREATE SCHEMA "limpio";
--> statement-breakpoint
CREATE TABLE "limpio"."fuente_dato" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "limpio"."fuente_dato_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"descripcion" text,
	"url" text,
	"licencia" text,
	"fecha_descarga" timestamp with time zone,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"filas_cargadas" integer DEFAULT 0 NOT NULL,
	"detalle_error" text,
	CONSTRAINT "fuente_dato_estado" CHECK ("limpio"."fuente_dato"."estado" in ('pendiente', 'ok', 'error'))
);
--> statement-breakpoint
CREATE TABLE "carta_suelo" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "carta_suelo_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"provincia_id" integer,
	"codigo_unidad" text NOT NULL,
	"simbolo" text,
	"serie" text,
	"indice_productividad" numeric(5, 2),
	"capacidad_uso" text,
	"contorno" geometry(MultiPolygon, 4326) NOT NULL,
	"fuente_dato_id" integer,
	CONSTRAINT "carta_suelo_ip_rango" CHECK ("carta_suelo"."indice_productividad" is null or ("carta_suelo"."indice_productividad" >= 0 and "carta_suelo"."indice_productividad" <= 100))
);
--> statement-breakpoint
CREATE TABLE "departamento" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "departamento_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"provincia_id" integer NOT NULL,
	"nombre" text NOT NULL,
	"codigo_indec" text NOT NULL,
	"contorno" geometry(MultiPolygon, 4326),
	"centroide" geometry(Point, 4326),
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "departamento_nombre_no_vacio" CHECK (length(trim("departamento"."nombre")) > 0)
);
--> statement-breakpoint
CREATE TABLE "especie" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "especie_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"temp_base_c" numeric(4, 1),
	"humedad_base_pct" numeric(4, 1),
	"fuente_temp_base" text,
	"fuente_humedad_base" text,
	CONSTRAINT "especie_humedad_rango" CHECK ("especie"."humedad_base_pct" is null or ("especie"."humedad_base_pct" > 0 and "especie"."humedad_base_pct" < 100)),
	CONSTRAINT "especie_fuente_temp" CHECK ("especie"."temp_base_c" is null or "especie"."fuente_temp_base" is not null),
	CONSTRAINT "especie_fuente_humedad" CHECK ("especie"."humedad_base_pct" is null or "especie"."fuente_humedad_base" is not null)
);
--> statement-breakpoint
CREATE TABLE "provincia" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "provincia_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"nombre" text NOT NULL,
	"codigo_indec" text NOT NULL,
	"contorno" geometry(MultiPolygon, 4326),
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dataset_entrenamiento" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "dataset_entrenamiento_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"especie_id" integer NOT NULL,
	"departamento_id" integer NOT NULL,
	"campania" text NOT NULL,
	"nivel" text DEFAULT 'departamento' NOT NULL,
	"lote_id" integer,
	"rendimiento_kg_ha" numeric(8, 1) NOT NULL,
	"gd_acumulados" numeric(7, 1),
	"lluvia_periodo_critico_mm" numeric(6, 1),
	"dias_tmax_mayor35_floracion" smallint,
	"balance_hidrico_mm" numeric(7, 1),
	"arcilla_pct" numeric(5, 2),
	"materia_organica_pct" numeric(5, 2),
	"ph" numeric(4, 2),
	"indice_productividad" numeric(5, 2),
	"rinde_tendencia5a_kg_ha" numeric(8, 1),
	"particion" text,
	"version_dataset" text NOT NULL,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dataset_entrenamiento_campania" CHECK ("dataset_entrenamiento"."campania" ~ '^[0-9]{4}/[0-9]{2}$'),
	CONSTRAINT "dataset_entrenamiento_nivel" CHECK ("dataset_entrenamiento"."nivel" in ('departamento', 'lote')),
	CONSTRAINT "dataset_entrenamiento_lote" CHECK (("dataset_entrenamiento"."nivel" = 'departamento' and "dataset_entrenamiento"."lote_id" is null) or ("dataset_entrenamiento"."nivel" = 'lote' and "dataset_entrenamiento"."lote_id" is not null)),
	CONSTRAINT "dataset_entrenamiento_particion" CHECK ("dataset_entrenamiento"."particion" is null or "dataset_entrenamiento"."particion" in ('entrenamiento', 'prueba', 'validacion')),
	CONSTRAINT "dataset_entrenamiento_rinde" CHECK ("dataset_entrenamiento"."rendimiento_kg_ha" >= 0)
);
--> statement-breakpoint
CREATE TABLE "limpio"."rechazo" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "limpio"."rechazo_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"tabla_destino" text NOT NULL,
	"regla" text NOT NULL,
	"fila" jsonb NOT NULL,
	"fuente_dato_id" integer,
	"fecha" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "limpio"."registro_climatico" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "limpio"."registro_climatico_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"departamento_id" integer NOT NULL,
	"fecha" date NOT NULL,
	"tmax_c" numeric(4, 1),
	"tmin_c" numeric(4, 1),
	"lluvia_mm" numeric(6, 1),
	"radiacion_mj_m_2" numeric(5, 2),
	"humedad_relativa_pct" numeric(5, 1),
	"viento_ms" numeric(5, 2),
	"fuente_dato_id" integer NOT NULL,
	CONSTRAINT "registro_climatico_lluvia" CHECK ("limpio"."registro_climatico"."lluvia_mm" is null or "limpio"."registro_climatico"."lluvia_mm" >= 0),
	CONSTRAINT "registro_climatico_temperaturas" CHECK ("limpio"."registro_climatico"."tmin_c" is null or "limpio"."registro_climatico"."tmax_c" is null or "limpio"."registro_climatico"."tmin_c" <= "limpio"."registro_climatico"."tmax_c")
);
--> statement-breakpoint
CREATE TABLE "limpio"."rendimiento_departamental" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "limpio"."rendimiento_departamental_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"especie_id" integer NOT NULL,
	"departamento_id" integer NOT NULL,
	"campania" text NOT NULL,
	"sup_sembrada_ha" numeric(12, 2),
	"sup_cosechada_ha" numeric(12, 2),
	"produccion_t" numeric(14, 2),
	"rendimiento_kg_ha" numeric(8, 1),
	"fuente_dato_id" integer NOT NULL,
	CONSTRAINT "rendimiento_departamental_campania" CHECK ("limpio"."rendimiento_departamental"."campania" ~ '^[0-9]{4}/[0-9]{2}$'),
	CONSTRAINT "rendimiento_departamental_no_negativo" CHECK (coalesce("limpio"."rendimiento_departamental"."rendimiento_kg_ha", 0) >= 0
      and coalesce("limpio"."rendimiento_departamental"."sup_sembrada_ha", 0) >= 0 and coalesce("limpio"."rendimiento_departamental"."sup_cosechada_ha", 0) >= 0 and coalesce("limpio"."rendimiento_departamental"."produccion_t", 0) >= 0)
);
--> statement-breakpoint
CREATE TABLE "limpio"."suelo_departamento" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "limpio"."suelo_departamento_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"departamento_id" integer NOT NULL,
	"arcilla_pct" numeric(5, 2),
	"arena_pct" numeric(5, 2),
	"materia_organica_pct" numeric(5, 2),
	"ph" numeric(4, 2),
	"indice_productividad" numeric(5, 2),
	"cobertura_cartas_pct" numeric(5, 2),
	"fuente_dato_id" integer,
	CONSTRAINT "suelo_departamento_porcentajes" CHECK (("limpio"."suelo_departamento"."arcilla_pct" is null or "limpio"."suelo_departamento"."arcilla_pct" between 0 and 100)
      and ("limpio"."suelo_departamento"."arena_pct" is null or "limpio"."suelo_departamento"."arena_pct" between 0 and 100)
      and ("limpio"."suelo_departamento"."materia_organica_pct" is null or "limpio"."suelo_departamento"."materia_organica_pct" between 0 and 100)),
	CONSTRAINT "suelo_departamento_ph" CHECK ("limpio"."suelo_departamento"."ph" is null or "limpio"."suelo_departamento"."ph" between 3 and 11),
	CONSTRAINT "suelo_departamento_ip" CHECK ("limpio"."suelo_departamento"."indice_productividad" is null or "limpio"."suelo_departamento"."indice_productividad" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "carta_suelo" ADD CONSTRAINT "carta_suelo_provincia_id_provincia_id_fk" FOREIGN KEY ("provincia_id") REFERENCES "public"."provincia"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "carta_suelo" ADD CONSTRAINT "carta_suelo_fuente_dato_id_fuente_dato_id_fk" FOREIGN KEY ("fuente_dato_id") REFERENCES "limpio"."fuente_dato"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "departamento" ADD CONSTRAINT "departamento_provincia_id_provincia_id_fk" FOREIGN KEY ("provincia_id") REFERENCES "public"."provincia"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dataset_entrenamiento" ADD CONSTRAINT "dataset_entrenamiento_especie_id_especie_id_fk" FOREIGN KEY ("especie_id") REFERENCES "public"."especie"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dataset_entrenamiento" ADD CONSTRAINT "dataset_entrenamiento_departamento_id_departamento_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."rechazo" ADD CONSTRAINT "rechazo_fuente_dato_id_fuente_dato_id_fk" FOREIGN KEY ("fuente_dato_id") REFERENCES "limpio"."fuente_dato"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."registro_climatico" ADD CONSTRAINT "registro_climatico_departamento_id_departamento_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."registro_climatico" ADD CONSTRAINT "registro_climatico_fuente_dato_id_fuente_dato_id_fk" FOREIGN KEY ("fuente_dato_id") REFERENCES "limpio"."fuente_dato"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."rendimiento_departamental" ADD CONSTRAINT "rendimiento_departamental_especie_id_especie_id_fk" FOREIGN KEY ("especie_id") REFERENCES "public"."especie"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."rendimiento_departamental" ADD CONSTRAINT "rendimiento_departamental_departamento_id_departamento_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."rendimiento_departamental" ADD CONSTRAINT "rendimiento_departamental_fuente_dato_id_fuente_dato_id_fk" FOREIGN KEY ("fuente_dato_id") REFERENCES "limpio"."fuente_dato"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."suelo_departamento" ADD CONSTRAINT "suelo_departamento_departamento_id_departamento_id_fk" FOREIGN KEY ("departamento_id") REFERENCES "public"."departamento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "limpio"."suelo_departamento" ADD CONSTRAINT "suelo_departamento_fuente_dato_id_fuente_dato_id_fk" FOREIGN KEY ("fuente_dato_id") REFERENCES "limpio"."fuente_dato"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "fuente_dato_nombre_uq" ON "limpio"."fuente_dato" USING btree ("nombre");--> statement-breakpoint
CREATE UNIQUE INDEX "carta_suelo_unidad_uq" ON "carta_suelo" USING btree ("fuente_dato_id","codigo_unidad");--> statement-breakpoint
CREATE INDEX "carta_suelo_contorno_gix" ON "carta_suelo" USING gist ("contorno");--> statement-breakpoint
CREATE UNIQUE INDEX "departamento_codigo_indec_uq" ON "departamento" USING btree ("codigo_indec");--> statement-breakpoint
CREATE INDEX "departamento_provincia_idx" ON "departamento" USING btree ("provincia_id");--> statement-breakpoint
CREATE INDEX "departamento_contorno_gix" ON "departamento" USING gist ("contorno");--> statement-breakpoint
CREATE UNIQUE INDEX "especie_nombre_uq" ON "especie" USING btree ("nombre");--> statement-breakpoint
CREATE UNIQUE INDEX "provincia_codigo_indec_uq" ON "provincia" USING btree ("codigo_indec");--> statement-breakpoint
CREATE INDEX "provincia_contorno_gix" ON "provincia" USING gist ("contorno");--> statement-breakpoint
CREATE UNIQUE INDEX "dataset_entrenamiento_uq" ON "dataset_entrenamiento" USING btree ("departamento_id","especie_id","campania","nivel","version_dataset");--> statement-breakpoint
CREATE INDEX "dataset_entrenamiento_version_idx" ON "dataset_entrenamiento" USING btree ("version_dataset","especie_id");--> statement-breakpoint
CREATE INDEX "rechazo_tabla_idx" ON "limpio"."rechazo" USING btree ("tabla_destino","regla");--> statement-breakpoint
CREATE UNIQUE INDEX "registro_climatico_uq" ON "limpio"."registro_climatico" USING btree ("departamento_id","fecha");--> statement-breakpoint
CREATE UNIQUE INDEX "rendimiento_departamental_uq" ON "limpio"."rendimiento_departamental" USING btree ("departamento_id","especie_id","campania");--> statement-breakpoint
CREATE UNIQUE INDEX "suelo_departamento_uq" ON "limpio"."suelo_departamento" USING btree ("departamento_id");