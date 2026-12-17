"""Pasa las cartas de suelo 1:50.000 de Buenos Aires de crudo a public.carta_suelo (tarea A-09, RN24).

Antes hay que cargar la capa a crudo.suelos_ba_50k con ogr2ogr (ver infra/README.md).
Fuente: INTA, «Cartas de Suelos República Argentina - Provincia de Buenos Aires»,
https://zenodo.org/records/7837681

Nombres de campos: los de la capa del INTA tal como los usa su propio código
(github.com/INTA-Suelos/SuelosBA, code/BDS50.R), en minúsculas por ogr2ogr:
  objectid_1 = id del polígono, simbc = símbolo de la unidad, cap_uso = capacidad de uso,
  join_ip = Índice de Productividad, serie1 = serie dominante.
TODO(A-09): si la versión de Zenodo trae otros nombres, el script lo avisa y hay que
ajustar COLUMNAS.

Correrlo dos veces no duplica: la clave es (fuente, código de polígono).

Uso (desde prediccion/): python -m pipeline.ingesta.cartas_suelo
"""

import sys

from pipeline.db import conectar, registrar_fuente

FUENTE = "inta_cartas_suelo_ba"
URL = "https://zenodo.org/records/7837681"
TABLA_CRUDO = "suelos_ba_50k"
COLUMNAS = {"objectid_1", "simbc", "cap_uso", "join_ip", "serie1", "geom"}

PASAR = """
insert into public.carta_suelo
  (provincia_id, codigo_unidad, simbolo, serie, indice_productividad, capacidad_uso, contorno, fuente_dato_id)
select
  (select id from public.provincia where codigo_indec = '06'),
  c.objectid_1::text,
  nullif(trim(c.simbc), ''),
  nullif(trim(c.serie1), ''),
  -- TODO(RN24): hay unidades con IP 0 y capacidad de uso vacía; no está claro si 0 es
  -- un valor real o falta de dato. Se guarda tal cual viene; nulo si no viene.
  c.join_ip::numeric,
  nullif(nullif(trim(c.cap_uso), ''), 'falta'),
  st_multi(st_collectionextract(st_makevalid(c.geom), 3)),
  %(fuente_id)s
from crudo.suelos_ba_50k c
where c.geom is not null and not st_isempty(c.geom)
on conflict (fuente_dato_id, codigo_unidad) do update set
  simbolo = excluded.simbolo,
  serie = excluded.serie,
  indice_productividad = excluded.indice_productividad,
  capacidad_uso = excluded.capacidad_uso,
  contorno = excluded.contorno
"""


def main() -> int:
    with conectar() as con:
        try:
            columnas = {
                fila[0]
                for fila in con.execute(
                    "select column_name from information_schema.columns where table_schema = 'crudo' and table_name = %s",
                    (TABLA_CRUDO,),
                )
            }
            if not columnas:
                raise ValueError("No existe crudo.suelos_ba_50k: primero cargá la capa con ogr2ogr (infra/README.md)")
            faltan = COLUMNAS - columnas
            if faltan:
                raise ValueError(f"A crudo.suelos_ba_50k le faltan las columnas {sorted(faltan)}; tiene {sorted(columnas)}")

            # La fila de la fuente tiene que existir antes, porque carta_suelo la referencia.
            registrar_fuente(con, FUENTE, estado="pendiente", descripcion="INTA: cartas de suelo 1:50.000 de Buenos Aires", url=URL)
            fuente_id = con.execute("select id from limpio.fuente_dato where nombre = %s", (FUENTE,)).fetchone()[0]

            filas = con.execute(PASAR, {"fuente_id": fuente_id}).rowcount
            sin_ip = con.execute(
                "select count(*) from public.carta_suelo where fuente_dato_id = %s and indice_productividad is null", (fuente_id,)
            ).fetchone()[0]
            registrar_fuente(con, FUENTE, estado="ok", filas=filas)
            print(f"Cargadas {filas} unidades ({sin_ip} sin Índice de Productividad)")
            return 0
        except Exception as error:
            con.rollback()
            registrar_fuente(con, FUENTE, estado="error", detalle_error=str(error)[:1000])
            con.commit()
            print(f"Error: {error}", file=sys.stderr)
            return 1


if __name__ == "__main__":
    sys.exit(main())
