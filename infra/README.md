# Cómo levantar la base de datos de AgroCore

Esta guía deja andando la base local desde cero, sin ayuda. Es PostgreSQL 16 con PostGIS 3.4 en Docker, con las tablas creadas y los catálogos cargados.

- Los comandos son para **PowerShell en Windows**.
- Todos se corren desde la **raíz del repo**, salvo que el paso diga otra cosa. La raíz es la carpeta `AgroCore-SIPF-AE`, la que tiene `infra`, `web` y `prediccion`.
- La primera vez lleva unos 20 minutos. Después alcanza con el paso 2.

## Índice

0. [Instalar las herramientas](#0-instalar-las-herramientas-una-sola-vez)
1. [Configurar la clave de la base](#1-configurar-la-clave-de-la-base-una-sola-vez)
2. [Prender la base](#2-prender-la-base)
3. [Crear las tablas](#3-crear-las-tablas)
4. [Preparar Python](#4-preparar-python-una-sola-vez)
5. [Cargar los datos](#5-cargar-los-datos)
6. [Mirar la base con DBeaver o pgAdmin](#6-mirar-la-base-con-dbeaver-o-pgadmin)
7. [Uso diario](#7-uso-diario)
8. [Problemas comunes](#8-problemas-comunes)
9. [Cómo está organizada la base](#9-cómo-está-organizada-la-base)

---

## 0. Instalar las herramientas (una sola vez)

| Herramienta | De dónde | Cómo verificar |
|---|---|---|
| Git | git-scm.com | `git --version` |
| Docker Desktop | docker.com | Abrilo y esperá a que diga «Engine running». Después: `docker --version` |
| Node.js (versión LTS) | nodejs.org | `node --version` |
| Python 3 | python.org. Tildá «Add python.exe to PATH» al instalar. | `py --version` |
| DBeaver Community (opcional, para mirar las tablas) | dbeaver.io | — |

Traé el código del frente A:

```powershell
git fetch origin
git switch frente-a-base-catalogos
```

## 1. Configurar la clave de la base (una sola vez)

```powershell
Copy-Item infra\.env.example infra\.env
notepad infra\.env
```

En el Bloc de notas, cambiá `cambiar-esta-clave` por una clave tuya, sin espacios, sin `@` y sin `:`. Guardá el archivo.

> `infra\.env` **no se sube al repo** (está en `.gitignore`). Cada uno tiene su propia clave.

**Importante:** la clave se fija la primera vez que se crea la base. Si después la cambiás en `infra\.env`, la base sigue con la vieja. Para resolverlo, ver «La contraseña no funciona» en [Problemas comunes](#8-problemas-comunes).

## 2. Prender la base

Con Docker Desktop abierto:

```powershell
docker compose -f infra/docker-compose.yml --env-file infra/.env up -d
docker ps
```

En `docker ps` tiene que aparecer `agrocore-db` con estado **`(healthy)`**. Si dice `(health: starting)`, esperá unos segundos y repetí `docker ps`.

La primera vez Docker baja la imagen de PostGIS, que pesa unos 600 MB.

## 3. Crear las tablas

```powershell
cd web
npm install
Copy-Item .env.example .env.local
notepad .env.local
```

En `.env.local`, completá `DATABASE_URL` con los datos de `infra\.env`. Por ejemplo, si tu clave es `miClave123`:

```
DATABASE_URL=postgres://agrocore:miClave123@localhost:5432/agrocore
```

`NEXT_PUBLIC_MAPTILER_KEY` es la clave del mapa del prototipo; pedila al equipo. La base no la necesita.

Guardá el archivo y creá las tablas:

```powershell
npm run db:migrar
cd ..
```

Tiene que terminar con `migrations applied successfully!`.

> **No corras `npm audit fix --force`**: rompe versiones del proyecto.
> **No uses `drizzle-kit push`**: borra las tablas del esquema `crudo`.

## 4. Preparar Python (una sola vez)

```powershell
cd prediccion
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

En `prediccion\.env` poné **el mismo** `DATABASE_URL` que en `web\.env.local`.

Cuando el entorno está activado, el prompt empieza con `(.venv)`. Cada vez que abras una consola nueva, activalo de nuevo con `.venv\Scripts\Activate.ps1` desde `prediccion`.

## 5. Cargar los datos

Desde `prediccion`, con el entorno activado. Los scripts se pueden correr las veces que haga falta: **actualizan, no duplican**.

### 5.1 Provincias y departamentos

```powershell
python -m pipeline.ingesta.georef
```

Resultado esperado: `Cargadas 24 provincias y 529 departamentos`.

Este script:

- Baja los polígonos de Georef.
- Guarda la descarga tal cual en `crudo.georef_descarga`.
- Carga `public.provincia` y `public.departamento`.
- Calcula el centroide de cada departamento.

### 5.2 Especies

```powershell
python -m pipeline.ingesta.especies
```

Resultado esperado: `Cargadas 4 especies`.

Carga soja, maíz, trigo y girasol con la humedad base de RN17. La temperatura base queda vacía hasta que el equipo elija la bibliografía.

### 5.3 Cartas de suelo de Buenos Aires

1. Entrá a https://zenodo.org/records/7837681, bajá la capa vectorial y descomprimila, por ejemplo en `C:\datos\suelos_ba`. Fijate cómo se llama el archivo `.shp`.
2. Cargala a la base con GDAL en Docker, así no hay que instalar nada. Antes de correrlo, reemplazá dos cosas en el comando: `ARCHIVO.shp` por el nombre real del archivo y `TU_CLAVE` por la clave de `infra\.env`.

   ```powershell
   docker run --rm --network agrocore_default -v "C:\datos\suelos_ba:/datos" ghcr.io/osgeo/gdal:ubuntu-small-latest `
     ogr2ogr -f PostgreSQL "PG:host=db dbname=agrocore user=agrocore password=TU_CLAVE" /datos/ARCHIVO.shp `
     -nln crudo.suelos_ba_50k -overwrite -t_srs EPSG:4326 -nlt PROMOTE_TO_MULTI -lco GEOMETRY_NAME=geom -lco FID=fid
   ```

   - El host es `db` y no `localhost` porque GDAL corre en otro contenedor, conectado a la red de la base (`agrocore_default`).
   - `-t_srs EPSG:4326` pasa las coordenadas a latitud y longitud. La proyección de origen la lee del archivo `.prj`.
3. Pasala a la tabla `carta_suelo`:

   ```powershell
   python -m pipeline.ingesta.cartas_suelo
   ```

   Resultado esperado: `Cargadas N unidades (M sin Índice de Productividad)`.

   El script espera las columnas `objectid_1`, `simbc`, `cap_uso`, `join_ip` y `serie1`, que son los nombres que usa el INTA. Si el archivo trae otros, el script lo avisa y lista los que encontró. En ese caso hay que ajustar `COLUMNAS` en `pipeline/ingesta/cartas_suelo.py`.

### 5.4 Índice de Productividad por departamento

Requiere haber hecho el paso 5.3.

```powershell
python -m pipeline.variables.ip_departamento
```

El script:

- Calcula el promedio del índice ponderado por superficie para cada departamento.
- Lo guarda en `limpio.suelo_departamento`.
- Lista los departamentos de Buenos Aires que quedaron sin cobertura. Esos quedan vacíos, no en cero.

### 5.5 Verificar que todo cargó

Cada script registra cómo terminó. Mirálo con:

```powershell
docker exec agrocore-db psql -U agrocore -d agrocore -c "select nombre, estado, filas_cargadas, fecha_descarga, detalle_error from limpio.fuente_dato;"
```

En `estado` tiene que decir `ok`. Si dice `error`, la columna `detalle_error` explica por qué.

Para probar el Índice de Productividad de un punto, ponés primero la longitud y después la latitud:

```powershell
docker exec agrocore-db psql -U agrocore -d agrocore -c "select simbolo, serie, indice_productividad from carta_suelo where st_intersects(contorno, st_setsrid(st_point(-60.0, -34.6), 4326));"
```

## 6. Mirar la base con DBeaver o pgAdmin

1. Abrí DBeaver y entrá a **Base de datos > Nueva conexión**. Elegí **PostgreSQL** y tocá **Siguiente**.
2. Completá los datos de la conexión:
   - **Host:** `localhost`
   - **Puerto:** `5432`, o el que pusiste en `POSTGRES_PORT`.
   - **Base de datos:** `agrocore`
   - **Usuario:** `agrocore`
   - **Contraseña:** la de `infra\.env`.
3. Tocá **Probar conexión**. La primera vez DBeaver ofrece bajar el driver: aceptá. Después tocá **Finalizar**.
4. En el árbol, abrí `agrocore > Esquemas`. Vas a ver `crudo`, `limpio` y `public`. Los esquemas `tiger` y `topology` son de PostGIS y se ignoran.
5. Para ver un polígono, abrí la tabla `departamento`, pasá a la pestaña **Datos** y seleccioná una celda de `contorno`. El panel de valores la dibuja sobre un mapa.

La base solo escucha en tu propia computadora: cada uno se conecta a la suya.

TODO(A-11): agregar capturas de DBeaver.

### Con pgAdmin

1. Hacé clic derecho en **Servers** y elegí **Register > Server…**.
2. En la pestaña **General**, poné `AgroCore local` como **Name**.
3. En la pestaña **Connection** completá:
   - **Host name/address:** `localhost`
   - **Port:** `5432`, o el que pusiste en `POSTGRES_PORT`.
   - **Maintenance database:** `agrocore`
   - **Username:** `agrocore`
   - **Password:** la de `infra\.env`.
4. Tocá **Save**. Las tablas están en `AgroCore local > Databases > agrocore > Schemas`.
5. Para ver los polígonos, abrí **Query Tool** y corré `select nombre, contorno from departamento;`. Después tocá el ícono del ojo en el encabezado de `contorno`, que abre el **Geometry Viewer**.

> Si instalaste pgAdmin junto con PostgreSQL para Windows (el instalador de EDB), ese PostgreSQL ya ocupa el puerto 5432. La base de Docker no va a poder levantar, o pgAdmin se va a conectar al PostgreSQL de Windows y no vas a ver las tablas.
>
> Para evitarlo, usá el puerto 5433. Ver «port is already allocated» en [Problemas comunes](#8-problemas-comunes).

## 7. Uso diario

| Qué | Comando (desde la raíz) |
|---|---|
| Prender la base | `docker compose -f infra/docker-compose.yml --env-file infra/.env up -d` |
| Apagarla (los datos quedan) | `docker compose -f infra/docker-compose.yml --env-file infra/.env down` |
| Ver si está prendida | `docker ps` |
| Ver los mensajes de la base | `docker logs agrocore-db --tail 50` |
| Abrir una consola SQL | `docker exec -it agrocore-db psql -U agrocore -d agrocore` (se sale con `\q`) |
| Aplicar migraciones nuevas (después de un `git pull`) | `cd web; npm run db:migrar; cd ..` |

Si alguien cambia el esquema en `web/src/db/esquema/`, tiene que generar la migración y subirla junto con el cambio. Se genera con `cd web; npm run db:generar` y se revisa con `npm run db:verificar`.

### Empezar de cero

**Esto borra todos los datos de tu base local.**

```powershell
docker compose -f infra/docker-compose.yml --env-file infra/.env down -v
docker compose -f infra/docker-compose.yml --env-file infra/.env up -d
cd web; npm run db:migrar; cd ..
```

Después hay que repetir el paso 5.

## 8. Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| `error during connect` o `cannot find the file specified`, que mencionan `docker` | Docker Desktop no está abierto. | Abrilo, esperá «Engine running» y repetí. |
| `required variable POSTGRES_PASSWORD is missing a value: Falta POSTGRES_PASSWORD en infra/.env` (o `POSTGRES_USER`) | No existe `infra\.env`, o le falta esa línea. | Hacé el paso 1. |
| `port is already allocated` o `address already in use` en el 5432 | Ya hay otro PostgreSQL instalado en tu compu. | Cambiá `POSTGRES_PORT=5433` en `infra\.env` y `:5433` en los dos `DATABASE_URL`. Después apagá y prendé la base. |
| `password authentication failed` | La clave de `DATABASE_URL` no coincide con la de la base. Pasa si cambiaste `infra\.env` después de crear la base. | Revisá que las tres claves sean iguales (`infra\.env`, `web\.env.local` y `prediccion\.env`). Si cambiaste la clave, hacé «Empezar de cero». |
| `Falta DATABASE_URL en web/.env.local` | No existe `web\.env.local`, o le falta esa línea. | Hacé el paso 3. |
| `Falta DATABASE_URL: copiá prediccion/.env.example…` | No existe `prediccion\.env`. | Hacé el paso 4. |
| `Activate.ps1 cannot be loaded because running scripts is disabled` | PowerShell bloquea los scripts. | Corré una vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y respondé `S`. |
| `No module named pipeline` | Corriste el script fuera de `prediccion`. | `cd prediccion` y repetí. |
| `No module named psycopg` o `requests` | El entorno de Python no está activado o no se instaló. | `.venv\Scripts\Activate.ps1` y `pip install -r requirements.txt`. |
| `npm run dev` falla en la raíz | Ese comando va dentro de `web`. | `cd web` y repetí. |
| `connection refused` en `localhost:5432` | La base está apagada o todavía está arrancando. | `docker ps` y esperá a que diga `(healthy)`. |

## 9. Cómo está organizada la base

| Esquema | Qué guarda |
|---|---|
| `crudo` | Lo que devolvió cada fuente, sin tocar. Sirve para reprocesar sin volver a descargar. |
| `limpio` | Datos validados y en unidades canónicas: `fuente_dato`, `rendimiento_departamental`, `registro_climatico`, `suelo_departamento` y `rechazo`. |
| `public` | Catálogos y tablas de la app: `provincia`, `departamento`, `especie`, `carta_suelo` y `dataset_entrenamiento`. |

`limpio.fuente_dato` tiene una fila por fuente: cuándo se cargó por última vez, cómo terminó y cuántas filas cargó.

| Dónde | Qué hay |
|---|---|
| `infra/docker-compose.yml` | El contenedor de la base. |
| `web/src/db/esquema/` | Las tablas, definidas con Drizzle. |
| `web/src/db/migraciones/` | El SQL que crea las tablas. Se genera con `db:generar`. |
| `prediccion/pipeline/ingesta/` | Los scripts de carga. |
| `prediccion/pipeline/variables/` | Los cálculos derivados, como el Índice de Productividad por departamento. |
