"""Conexión a la base del pipeline.

Lee DATABASE_URL del entorno o, si no está, de prediccion/.env (ver .env.example).
"""

import os
from pathlib import Path

import psycopg

RAIZ = Path(__file__).resolve().parents[1]


def _leer_env(ruta: Path) -> dict[str, str]:
    valores: dict[str, str] = {}
    if not ruta.exists():
        return valores
    for linea in ruta.read_text(encoding="utf-8").splitlines():
        linea = linea.strip()
        if not linea or linea.startswith("#") or "=" not in linea:
            continue
        clave, valor = linea.split("=", 1)
        valores[clave.strip()] = valor.strip().strip('"').strip("'")
    return valores


def url_base() -> str:
    url = os.environ.get("DATABASE_URL") or _leer_env(RAIZ / ".env").get("DATABASE_URL")
    if not url:
        raise RuntimeError("Falta DATABASE_URL: copiá prediccion/.env.example a prediccion/.env y completalo.")
    return url


def conectar() -> psycopg.Connection:
    return psycopg.connect(url_base())


def registrar_fuente(
    con: psycopg.Connection,
    nombre: str,
    *,
    estado: str,
    filas: int = 0,
    descripcion: str | None = None,
    url: str | None = None,
    detalle_error: str | None = None,
) -> None:
    """Actualiza la fila de la fuente en limpio.fuente_dato (una por fuente)."""
    con.execute(
        """
        insert into limpio.fuente_dato (nombre, descripcion, url, fecha_descarga, estado, filas_cargadas, detalle_error)
        values (%(nombre)s, %(descripcion)s, %(url)s, now(), %(estado)s, %(filas)s, %(error)s)
        on conflict (nombre) do update set
          descripcion = coalesce(excluded.descripcion, limpio.fuente_dato.descripcion),
          url = coalesce(excluded.url, limpio.fuente_dato.url),
          fecha_descarga = excluded.fecha_descarga,
          estado = excluded.estado,
          filas_cargadas = excluded.filas_cargadas,
          detalle_error = excluded.detalle_error
        """,
        {
            "nombre": nombre,
            "descripcion": descripcion,
            "url": url,
            "estado": estado,
            "filas": filas,
            "error": detalle_error,
        },
    )
