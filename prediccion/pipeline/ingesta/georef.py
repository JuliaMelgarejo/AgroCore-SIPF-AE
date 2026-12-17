"""Carga provincias y departamentos desde Georef (tarea A-07, CUU08).

Usa las descargas completas de Georef, que traen el polígono de cada unidad
(los endpoints normales solo devuelven el centroide):
  https://infra.datos.gob.ar/georef/provincias.geojson
  https://infra.datos.gob.ar/georef/departamentos.geojson

Pasos:
  1. Descarga cada GeoJSON y lo guarda tal cual en crudo.georef_descarga.
  2. Pasa la última descarga a public.provincia y public.departamento con
     INSERT ... ON CONFLICT (codigo_indec) DO UPDATE: correrlo dos veces no duplica.
  3. Calcula el centroide con PostGIS (ST_PointOnSurface si el centro cae afuera).
  4. Registra la corrida en limpio.fuente_dato con el nombre "georef".

Uso (desde prediccion/, con el entorno activado):
  python -m pipeline.ingesta.georef
"""

import sys

import requests
from psycopg.types.json import Jsonb

from pipeline.db import conectar, registrar_fuente

FUENTE = "georef"
BASE = "https://infra.datos.gob.ar/georef"
RECURSOS = ("provincias", "departamentos")

CREAR_CRUDO = """
create table if not exists crudo.georef_descarga (
  id bigint generated always as identity primary key,
  recurso text not null,
  url text not null,
  descargado timestamptz not null default now(),
  contenido jsonb not null
)
"""

# Toma la última descarga de cada recurso y la pasa a las tablas de catálogo.
# ST_MakeValid corrige anillos mal cerrados; ST_Multi unifica Polygon y MultiPolygon.
CARGAR_PROVINCIAS = """
with ultima as (
  select contenido from crudo.georef_descarga
  where recurso = 'provincias' order by descargado desc limit 1
), f as (
  select jsonb_array_elements(contenido -> 'features') as feature from ultima
)
insert into public.provincia (nombre, codigo_indec, contorno, actualizado)
select
  feature -> 'properties' ->> 'nombre',
  feature -> 'properties' ->> 'id',
  st_multi(st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(feature ->> 'geometry'), 4326)), 3)),
  now()
from f
on conflict (codigo_indec) do update set
  nombre = excluded.nombre,
  contorno = excluded.contorno,
  actualizado = excluded.actualizado
"""

CARGAR_DEPARTAMENTOS = """
with ultima as (
  select contenido from crudo.georef_descarga
  where recurso = 'departamentos' order by descargado desc limit 1
), f as (
  select
    feature -> 'properties' ->> 'id' as codigo,
    feature -> 'properties' ->> 'nombre' as nombre,
    feature -> 'properties' -> 'provincia' ->> 'id' as codigo_provincia,
    st_multi(st_collectionextract(st_makevalid(st_setsrid(st_geomfromgeojson(feature ->> 'geometry'), 4326)), 3)) as contorno
  from ultima, jsonb_array_elements(contenido -> 'features') as feature
)
insert into public.departamento (provincia_id, nombre, codigo_indec, contorno, centroide, actualizado)
select
  p.id,
  f.nombre,
  f.codigo,
  f.contorno,
  case
    when st_intersects(f.contorno, st_centroid(f.contorno)) then st_centroid(f.contorno)
    else st_pointonsurface(f.contorno)
  end,
  now()
from f
join public.provincia p on p.codigo_indec = f.codigo_provincia
on conflict (codigo_indec) do update set
  provincia_id = excluded.provincia_id,
  nombre = excluded.nombre,
  contorno = excluded.contorno,
  centroide = excluded.centroide,
  actualizado = excluded.actualizado
"""


def descargar(recurso: str) -> tuple[str, dict]:
    url = f"{BASE}/{recurso}.geojson"
    respuesta = requests.get(url, timeout=120)
    respuesta.raise_for_status()
    datos = respuesta.json()
    if datos.get("type") != "FeatureCollection" or not datos.get("features"):
        raise ValueError(f"{url} no devolvió un FeatureCollection con datos")
    return url, datos


def main() -> int:
    with conectar() as con:
        try:
            con.execute(CREAR_CRUDO)
            for recurso in RECURSOS:
                url, datos = descargar(recurso)
                con.execute(
                    "insert into crudo.georef_descarga (recurso, url, contenido) values (%s, %s, %s)",
                    (recurso, url, Jsonb(datos)),
                )
                print(f"{recurso}: {len(datos['features'])} unidades descargadas")

            provincias = con.execute(CARGAR_PROVINCIAS).rowcount
            departamentos = con.execute(CARGAR_DEPARTAMENTOS).rowcount

            # Todo departamento descargado tiene que haber encontrado su provincia.
            descargados = con.execute(
                """
                select jsonb_array_length(contenido -> 'features') from crudo.georef_descarga
                where recurso = 'departamentos' order by descargado desc limit 1
                """
            ).fetchone()[0]
            if departamentos != descargados:
                raise ValueError(f"Se cargaron {departamentos} de {descargados} departamentos: falta alguna provincia")

            registrar_fuente(
                con,
                FUENTE,
                estado="ok",
                filas=provincias + departamentos,
                descripcion="Georef (IGN): provincias y departamentos con polígono",
                url=BASE,
            )
            print(f"Cargadas {provincias} provincias y {departamentos} departamentos")
            return 0
        except Exception as error:  # se registra el fallo y se deshace la carga
            con.rollback()
            registrar_fuente(con, FUENTE, estado="error", detalle_error=str(error)[:1000])
            con.commit()
            print(f"Error: {error}", file=sys.stderr)
            return 1


if __name__ == "__main__":
    sys.exit(main())
