"""Semilla de la tabla especie (tarea A-08).

Cada valor va con su fuente; si no hay fuente verificada, el valor queda nulo.

Humedad base: RN17 (docs/sipf-ae-v2/casos/catalogo-reglas.tex), que la toma de las
normas de calidad para la comercialización de granos.
  - Soja 13,5 %: Norma XVII, Res. SAGPyA 151/2008 (verificado).
  - Maíz, trigo y girasol: TODO(RN17) confirmar el número de norma y el texto
    (Norma XII maíz, Norma XX trigo pan, Norma IX girasol) en la Cámara Arbitral de la BCR.

Temperatura base: TODO(A-08) queda nula hasta que el equipo elija la bibliografía.
Las fuentes consultadas no coinciden (por ejemplo, girasol 4 °C o 7 °C; maíz 6-7 °C o 10 °C).

Especies: las del glosario (soja, maíz, trigo, girasol). Sorgo y cebada aparecen en
el glosario como cultivos de gruesa y de fina, pero RN17 no les fija humedad base:
TODO(RN17) agregarlas cuando haya regla.

Uso (desde prediccion/): python -m pipeline.ingesta.especies
"""

import sys

from pipeline.db import conectar, registrar_fuente

FUENTE_RN17 = "RN17 · normas de calidad para la comercialización de granos"

ESPECIES = [
    # (nombre, temp_base_c, fuente_temp, humedad_base_pct, fuente_humedad)
    ("Soja", None, None, 13.5, "RN17 · Norma XVII de soja, Res. SAGPyA 151/2008"),
    ("Maíz", None, None, 14.5, FUENTE_RN17),
    ("Trigo", None, None, 14.0, FUENTE_RN17),
    ("Girasol", None, None, 11.0, FUENTE_RN17),
]

UPSERT = """
insert into public.especie (nombre, temp_base_c, fuente_temp_base, humedad_base_pct, fuente_humedad_base)
values (%s, %s, %s, %s, %s)
on conflict (nombre) do update set
  temp_base_c = excluded.temp_base_c,
  fuente_temp_base = excluded.fuente_temp_base,
  humedad_base_pct = excluded.humedad_base_pct,
  fuente_humedad_base = excluded.fuente_humedad_base
"""


def main() -> int:
    with conectar() as con:
        with con.cursor() as cur:
            cur.executemany(UPSERT, ESPECIES)
        registrar_fuente(con, "especies", estado="ok", filas=len(ESPECIES), descripcion="Semilla de especies (A-08)")
    print(f"Cargadas {len(ESPECIES)} especies")
    return 0


if __name__ == "__main__":
    sys.exit(main())
