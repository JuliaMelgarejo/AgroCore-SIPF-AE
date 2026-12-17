"""Corre ip_departamento.sql (tarea A-10, RN24) y lista los departamentos sin cobertura.

Uso (desde prediccion/): python -m pipeline.variables.ip_departamento
"""

import sys
from pathlib import Path

from pipeline.db import conectar

CONSULTA = (Path(__file__).parent / "ip_departamento.sql").read_text(encoding="utf-8")


def main() -> int:
    with conectar() as con:
        con.execute(CONSULTA)
        con_ip, sin_ip = con.execute(
            "select count(*) filter (where indice_productividad is not null), count(*) filter (where indice_productividad is null)"
            " from limpio.suelo_departamento"
        ).fetchone()
        print(f"{con_ip} departamentos con Índice de Productividad, {sin_ip} sin cobertura")
        sin_cobertura_ba = con.execute(
            """
            select d.codigo_indec, d.nombre from limpio.suelo_departamento s
            join public.departamento d on d.id = s.departamento_id
            join public.provincia p on p.id = d.provincia_id
            where s.indice_productividad is null and p.codigo_indec = '06'
            order by d.nombre
            """
        ).fetchall()
        if sin_cobertura_ba:
            print("Departamentos de Buenos Aires sin cobertura:")
            for codigo, nombre in sin_cobertura_ba:
                print(f"  {codigo} {nombre}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
