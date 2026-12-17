# Plan del back-end de AgroCore

Este plan ordena el trabajo del back-end en tres partes: los datos, la API con los modelos predictivos y de simulación, y la seguridad. Sigue el stack del repo: Next.js con TypeScript, PostgreSQL con PostGIS, Drizzle ORM, Better Auth, Docker y un servicio de predicción en Python.

La idea es que la parte de datos la hagan ustedes. En cada etapa hay una sección «Qué pueden pedirle a Claude» con tareas mecánicas que conviene delegar, para que el tiempo del equipo vaya a lo que requiere criterio.

> **Antes de empezar.** Las fuentes externas cambian: sitios que se mudan, datasets que dejan de actualizarse, normas que se modifican. Todo lo marcado con **(verificar)** hay que confirmarlo en la fuente oficial antes de depender de eso.

---

## Parte 1. Entender el modelo de datos antes de construirlo

El modelo de `docs/sipf-ae-v2/diagramas/fuentes/datos/` es provisional. No conviene pasarlo tal cual a tablas: primero hay que entenderlo y corregirlo. Esta parte explica cómo leerlo y propone un ejercicio para validarlo.

### 1.1 El modelo en palabras simples

Toda la información de AgroCore se puede agrupar según **de dónde viene**. Esa es la pregunta que más ayuda a entender cada tabla.

| Origen | Qué es | Ejemplos de entidades |
|---|---|---|
| **A. Lo carga el usuario** | Lo que el productor escribe o dibuja en la app | Establecimiento, Lote, Ambiente, Campania, Planificacion, SupuestoEconomico, AplicacionInsumo, Cosecha, ObservacionCampo, AvisoAlquiler, ConsultaContacto |
| **B. Catálogos de referencia** | Listas que cambian poco y se cargan una vez (y se actualizan cada tanto) | Provincia, Departamento, Localidad, Especie, Cultivar, Insumo, CartaSuelo, Plan |
| **C. Datos externos** | Datos que llegan solos desde otras instituciones: algunos todos los días, otros una vez por lote | AnalisisSuelo y HorizonteSuelo (de SoilGrids, corregibles por el usuario), RegistroClimatico, PrecioReferencia, FuenteDato |
| **D. Los calcula el sistema** | Resultados que AgroCore produce | Prediccion, EscenarioSimulado, Seguimiento, Alerta, Modelo, EvaluacionModelo |
| **E. Operación del servicio** | Lo necesario para que funcione como negocio | Cuenta, Usuario, Sesion, Suscripcion, Pago, CredencialApi |

Además hay un sexto grupo que **no está en el modelo** y es el más importante para los modelos predictivos:

| Origen | Qué es |
|---|---|
| **F. Datos de entrenamiento** | Rendimientos históricos de otros campos y años, con su clima y su suelo. Sin esto no hay modelo predictivo. Ver la sección 2.4. |

Las entidades **Ensayo** y **RecomendacionExterna** son dudosas. Más abajo se proponen preguntas para decidir qué hacer con ellas.

### 1.2 Problemas que ya se ven en el modelo actual

Son sugerencias para discutir en equipo, no decisiones tomadas.

1. **Usuario y Sesion chocan con Better Auth.** Better Auth crea y maneja sus propias tablas (`user`, `session`, `account`, `verification`), donde guarda la contraseña cifrada y los tokens de restablecimiento. Conviene sacar `password`, `tokenRestablecimiento` y `vencimientoToken` de Usuario y dejar en sus tablas solo los datos propios del negocio: `cuit`, `rol`, `fechaAceptacionTyC` y la cuenta a la que pertenece.
2. **Campos `String` que en realidad guardan estructuras.** `Prediccion.entradas`, `EscenarioSimulado.parametros`, `EvaluacionModelo.metricas` y `RecomendacionExterna.datosOriginales` guardan estructuras. En PostgreSQL van como `jsonb`.
3. **Montos y medidas como `Real`.** En la base, `real` es un número aproximado. Los montos en dinero (`precioMensualUsd`, `Pago.monto`, los USD/ha) van como `numeric(12,2)`. Las medidas agronómicas pueden quedar en `double precision`.
4. **Claves enteras autoincrementales.** Si un id aparece en la URL (`/campos/15`), es fácil probar con `/campos/16`. Se recomienda `uuid` (versión 7, que es ordenable) en todas las entidades expuestas por la API. Esto también ayuda a la seguridad (ver la Parte 3).
5. **`Prediccion.versionModelo : String`.** Duplica la relación con Modelo. Alcanza con la referencia a Modelo.
6. **RegistroClimatico guarda latitud y longitud sueltas.** NASA POWER entrega datos por celda de una grilla, no por punto. Conviene una entidad «celda climática» (un polígono o un centro) y que cada lote apunte a su celda. Así no se repite el clima de cada lote.
7. **Unidades (RN13).** Conviene guardar siempre en una unidad canónica (kg/ha, USD/t) y convertir solo al mostrar. Así no se mezclan unidades en la base.
8. **Falta la ubicación administrativa del lote.** Para entrenar con datos por departamento, cada establecimiento necesita su Departamento. Se puede calcular con PostGIS, cruzando el contorno con los límites oficiales.
9. **Falta auditoría.** No hay dónde registrar quién hizo qué (por ejemplo, quién eliminó una campaña). Ver la Parte 3.

### 1.3 Ejercicio para validar el modelo (una o dos reuniones)

1. Impriman o abran los recorridos `CURS01` a `CURS07` (`docs/sipf-ae-v2/casos/curs.tex`).
2. Para cada paso del recorrido, pregunten: **¿qué dato se lee o se guarda acá? ¿En qué tabla y en qué columna?**
3. Anoten tres listas:
   - datos que el recorrido necesita y el modelo no tiene;
   - columnas que ningún recorrido usa (candidatas a borrar);
   - columnas cuyo origen nadie sabe explicar.
4. Para cada entidad, completen esta ficha:

   | Entidad | ¿De qué grupo es (A a F)? | ¿Quién la crea? | ¿Cada cuánto cambia? | ¿Tiene datos personales? |
   |---|---|---|---|---|

5. Con esas fichas actualicen los `.mmd`. Recién entonces se pasa a código.

La columna «¿Tiene datos personales?» se usa después, en la Parte 3, para la Ley 25.326.

**Preguntas abiertas para el equipo:**

- **Ensayo.** ¿Para qué se usa? ¿Para mostrar el rendimiento de un cultivar en ensayos (CUU de cultivares), o como dato de entrenamiento? Si es lo primero, alcanza con cargar a mano unos pocos ensayos públicos.
- **RecomendacionExterna.** ¿Quién la genera? ¿Un asesor del productor? ¿Otra plataforma? Si nadie sabe, se puede posponer.
- **Establecimiento candidato dentro de la campaña.** El prototipo ya lo maneja como un establecimiento con `esCandidato = true`. ¿Se mantiene así?

### 1.4 Qué pueden pedirle a Claude en esta parte

- Que genere una versión explicada de cada `.mmd`, tabla por tabla, en lenguaje simple.
- Que contraste el modelo con los diagramas de secuencia (`fuentes/casos/*.mmd`) y liste las columnas que los casos usan y no están en el modelo, y al revés.
- Que pase los `.mmd` corregidos a esquemas de Drizzle (una vez que ustedes los aprueben).

---

## Parte 2. De dónde sale cada dato y cómo se obtiene

Esta es la parte central. Para cada grupo dice la fuente, cómo se obtiene, cada cuánto se actualiza y qué cuesta.

### 2.1 Grupo A: lo carga el usuario

Estas tablas se llenan desde la app, con los formularios que ya existen en el prototipo. El trabajo del back-end es guardar y validar.

| Entidad | Cómo se obtiene | Validaciones clave |
|---|---|---|
| Establecimiento, Lote, Ambiente | El usuario dibuja el contorno en el mapa (o importa KML/KMZ). La superficie la calcula PostGIS (`ST_Area` sobre `geography`). | RN21: polígono válido (`ST_IsValid`), contenido en el contenedor (`ST_Within`) y sin superposición con vecinos (`ST_Overlaps`). |
| Índice de Productividad del lote | Se calcula con PostGIS cruzando el lote con CartaSuelo, ponderado por superficie (RN24). Si no hay cobertura, el usuario lo declara. | `origenIndiceProductividad = 'carta'` o `'declarado'`. |
| AnalisisSuelo, HorizonteSuelo (solo la corrección) | **No se le piden al usuario.** Al registrar el lote, el sistema los completa con SoilGrids (ver 2.3). Si el usuario tiene un análisis de laboratorio, puede corregir los valores para ganar exactitud; es opcional. | `procedencia = 'soilgrids'` o `'usuario'`. Rangos plausibles (pH entre 3 y 11, porcentajes entre 0 y 100). Conservar el valor original de SoilGrids al corregir. |
| Campania, Planificacion, SupuestoEconomico, AplicacionInsumo | Formularios del hub de campaña. | Reglas de plan RN03 a RN09 en `PoliticaPlan`. |
| Cosecha, ObservacionCampo | El usuario las registra durante y al final de la campaña. | Unidad canónica kg/ha; humedad de base de la especie para el rinde base. |
| AvisoAlquiler, ConsultaContacto | Publicación y consultas del mercado de alquileres. | Declaración de titularidad obligatoria; ubicación exacta oculta hasta aceptar la consulta (RN18). |

**Decisión del equipo:** no se scrapean portales de alquiler (Agroads, Agrofy, Argenprop, Zonaprop, MercadoLibre, etc.). Los avisos solo los publica el productor dentro de la app (CUU29). El scraper de Agroads que estaba en la raíz del repo se quitó.

**Para desarrollo y pruebas:** los datos de demostración del prototipo (`web/src/datos/demo.ts` y `geo-demo.ts`) ya tienen establecimientos, lotes con polígonos, campañas y avisos coherentes. Se pueden convertir en un **script de semilla** (`seed`) que llene la base local. Así todos trabajan con los mismos datos.

### 2.2 Grupo B: catálogos de referencia

Se cargan una vez con un script y se actualizan cada tanto.

| Entidad | Fuente | Cómo se obtiene | Actualización | Costo |
|---|---|---|---|---|
| Provincia, Departamento, Localidad | **API Georef** del Estado nacional (`apis.datos.gob.ar/georef`), con datos del IGN | Script que llama a la API (o descarga los archivos completos) y guarda nombres, códigos y **polígonos** de provincias y departamentos. | Una vez; revisar cada año | Gratis |
| Especie | Carga manual | Son pocas filas (soja, maíz, trigo, girasol…). La temperatura base y la humedad de recibo salen de bibliografía agronómica y de las normas de comercialización. | Casi nunca | Gratis |
| Cultivar | **Catálogo Nacional de Cultivares del INASE** (RNC y RNPC), publicado en datos.gob.ar como CSV | Descargar el CSV, filtrar las especies de AgroCore y cargarlo. **(verificar)** En datos.gob.ar figura como actualizado hace años: puede faltar lo más nuevo. Ciclo, grupo de madurez y comportamiento se completan a mano con las fichas de los semilleros. | Una vez por campaña | Gratis |
| Insumo | Carga manual | Lista acotada de fertilizantes y fitosanitarios comunes, con su unidad. | Cada tanto | Gratis |
| CartaSuelo | **Cartas de suelo del INTA, escala 1:50.000** | Buenos Aires: descarga libre en Zenodo. Córdoba: geoportal MapasCórdoba (SHP, KML, JSON). Resto: visor GeoINTA. Se cargan a PostGIS con `ogr2ogr` o `shp2pgsql`. **(verificar)** Que el Índice de Productividad venga como atributo en cada provincia; si no, hay que unirlo desde las tablas de las cartas. | Una vez | Gratis |
| Plan | `docs/sipf-ae-v2/capitulos/06-precio.tex` | Se cargan los cuatro planes con sus límites en la semilla. | Al cambiar precios | Gratis |

### 2.3 Grupo C: series externas (los adaptadores)

Son los adaptadores que ya define la arquitectura. Cada uno tiene una versión simulada en el prototipo; ahora se reemplaza por la real. **FuenteDato** registra cuándo se actualizó cada fuente y si falló (lo que muestra la consola interna en CUU24).

| Adaptador | Fuente | Cómo se obtiene | Frecuencia | Costo y condiciones |
|---|---|---|---|---|
| `ProveedorClima` | **NASA POWER** (API de datos diarios) | Una llamada HTTP por punto y rango de fechas, sin clave. Devuelve temperatura máxima y mínima, lluvia, radiación, humedad y viento desde 1981, en una grilla de unos 50 km. Guardar por celda (ver 1.2, punto 6). | Diaria (los datos recientes llegan con unos días de demora) | Gratis |
| `ProveedorPronostico` | **OpenWeather** (One Call) | API con clave. **(verificar)** Cupo gratuito y si exige tarjeta. Para desarrollar sin gastar, Open-Meteo no pide clave, pero su uso gratuito es **no comercial**: sirve para pruebas, no para producción. | Diaria | Gratis con cupo |
| `ProveedorSuelo` | **SoilGrids** (ISRIC, API REST) | Consulta por coordenadas: arcilla, arena, materia orgánica y pH por profundidad, con resolución de 250 m. Al registrar un lote, se consulta su centro (o varios puntos dentro del contorno) y el resultado se guarda como AnalisisSuelo con sus HorizonteSuelo, con `procedencia = 'soilgrids'`. Es la fuente principal del suelo del lote. Tiene límite de consultas por minuto, así que la consulta va en segundo plano y el resultado queda guardado. | Una vez por lote | Gratis, licencia CC-BY |
| `ProveedorCartasSuelo` | Cartas del INTA ya cargadas en PostGIS (2.2) | No es una API externa: es una consulta espacial en la propia base. | — | Gratis |
| `ProveedorPrecios` | **Bolsa de Comercio de Rosario**: boletín diario de mercado de granos (PDF), que trae precios pizarra y futuros | No se encontró una API pública ni una descarga masiva. Opciones: (1) un script que descargue el boletín del día y extraiga la tabla con `pdfplumber`; (2) carga manual semanal desde la consola interna. **(verificar)** Que los términos de uso de BCR permitan extraer sus datos; si no, consultar a BCR o usar la carga manual. **Futuros: A3 Mercados** (ex Matba Rofex, fusionado con MAE). Tiene una API REST y WebSocket, con la librería `pyRofex` en Python. El entorno de prueba reMarkets da credenciales gratis, pero no sirve para precios reales. El acceso de producción se tramita con un agente o con A3 **(verificar)** costo. Para la historia de los precios de ajuste: los datos de mercado de A3 o pedirlos a investigacion@a3mercados.com.ar. Para el prototipo alcanzan los futuros del boletín de BCR. | Diaria | Gratis (con la salvedad anterior) |
| `ProveedorMapas` | MapTiler Cloud | Ya integrado en el front. | — | Plan gratuito con cupo |
| `PasarelaPago` | Mercado Pago | Credenciales de **prueba** (sandbox) y notificaciones por webhook. | — | Gratis en sandbox |
| `ServicioCorreo` | Amazon SES | **(verificar)** Cupo gratuito vigente. Para desarrollo alcanza con Mailpit (un contenedor local que atrapa los correos). | — | Casi gratis |

### 2.4 Grupo F: datos para entrenar los modelos (el problema más difícil)

Al lanzar, AgroCore **no tiene cosechas de usuarios**. Es el problema del arranque en frío: el modelo necesita datos históricos que todavía no existen en la base. Se resuelve en dos niveles.

**Nivel 1: departamento (disponible desde el día uno).**

- **Fuente:** «Estimaciones agrícolas» del Ministerio de Agricultura (MAGyP), en datos.gob.ar como CSV. Trae, por cultivo, campaña, provincia y departamento, la superficie sembrada y cosechada, la producción y el rendimiento. Hay varias décadas de historia.
- **Con qué se cruza:**
  - el clima de NASA POWER en el centro agrícola de cada departamento;
  - el suelo promedio de SoilGrids y de las cartas del INTA en ese departamento.
- **Resultado:** una tabla «departamento × campaña × especie» con el rendimiento (lo que se quiere predecir) y las variables de clima y suelo (con qué se predice). Con varias provincias y décadas, quedan miles de filas: suficiente para un primer modelo.
- **Limitación:** predice el rendimiento promedio de una zona, no el de un lote. El Índice de Productividad y los datos del lote ajustan esa base.

**Nivel 2: lote (se va construyendo).**

- Cosechas que registran los usuarios en la app. El consentimiento para usarlas de forma anónima en el entrenamiento tiene que estar en los términos y condiciones (ver la Parte 3).
- **Atajo para tener datos antes del lanzamiento:** pedir a productores conocidos, a cooperativas o a contactos de la cátedra el historial de rindes por lote de algunas campañas, con un acuerdo firmado de uso anónimo. Diez campos con cinco campañas ya son una validación valiosa.
- Ensayos comparativos de cultivares publicados por INTA y otras redes de ensayos: útiles para el efecto del cultivar. Están en PDF, así que la carga es manual. Elijan pocos y bien.

### 2.5 Cómo se organizan los datos en la base: tres capas

Para no mezclar datos crudos con datos listos para usar, conviene separar tres esquemas de PostgreSQL.

| Esquema | Qué guarda | Ejemplo |
|---|---|---|
| `crudo` | Lo que devolvió la fuente, sin tocar, con fecha de descarga | El JSON de NASA POWER tal como llegó; el CSV de MAGyP |
| `limpio` | Datos validados, en unidades canónicas, sin duplicados | `registro_climatico` por celda y día; `rendimiento_departamental` |
| `public` | Las tablas de la aplicación (las del modelo de datos) y las tablas de variables para entrenar | `lote`, `campania`, `dataset_entrenamiento` |

Reglas del proceso de carga (ETL):

1. **Idempotente:** correr dos veces el mismo script no duplica datos (`INSERT … ON CONFLICT`).
2. **Registrado:** cada corrida actualiza FuenteDato (fecha, estado, cantidad de filas).
3. **Validado:** controles de calidad antes de pasar de `crudo` a `limpio`. Por ejemplo:
   - lluvia mayor o igual a 0;
   - temperatura mínima menor o igual a la máxima;
   - rendimiento dentro de un rango plausible para la especie;
   - ningún departamento sin nombre.
4. **Variables derivadas** (en `limpio`):
   - grados día por etapa del cultivo, con la temperatura base de la especie;
   - lluvia acumulada en el período crítico;
   - días con temperatura mayor a 35 °C en floración;
   - balance hídrico simple.

### 2.6 Dónde vive cada pieza

Estructura de carpetas propuesta:

```text
infra/
  docker-compose.yml      PostGIS, Mailpit y (más adelante) predicción y Nginx
  .env.example            nombres de variables, nunca valores reales
web/src/
  db/esquema/             tablas en Drizzle, un archivo por área del modelo
  db/migraciones/         generadas por drizzle-kit
  db/semilla/             demo, planes, especies
  repositorios/           ya existe; pasa a usar Drizzle
  adaptadores/            ya existe; se reemplazan los simulados
prediccion/               servicio Python
  pipeline/               ingesta, limpieza, variables, entrenamiento
  app/                    API FastAPI (puerto 8000)
  notebooks/              exploración (no se usan en producción)
  tests/
```

**Reparto de trabajo entre lenguajes:**

- Los adaptadores que usa la app en tiempo real (clima de un lote, precio del día) van en **TypeScript** dentro de Next.js, como dice la arquitectura.
- La ingesta masiva para entrenar (décadas de clima, CSV de MAGyP, cartas de suelo) va en **Python** (`pandas`, `geopandas`, `psycopg`). Son las mismas herramientas del entrenamiento y es más simple para datos tabulares y geográficos.

### 2.7 Etapas de datos, en orden

Cada etapa termina con algo que se puede mostrar.

| Etapa | Qué hacen | Terminada cuando | Qué pueden pedirle a Claude |
|---|---|---|---|
| **D0. Modelo validado** | Ejercicio de 1.3; corregir los `.mmd` | Cada entidad tiene su ficha y el equipo aprueba el modelo | Explicaciones, contraste con los diagramas de secuencia |
| **D1. Base local** | Docker Compose con PostGIS; Drizzle configurado; primera migración con catálogos y cuentas | `docker compose up` levanta la base y `drizzle-kit migrate` crea las tablas | El `docker-compose.yml`, la configuración de Drizzle, el tipo personalizado para polígonos de PostGIS |
| **D2. Catálogos** | Scripts de Georef, especies, planes, cultivares del INASE, cartas de suelo | Las tablas de referencia tienen datos reales; una consulta devuelve el Índice de Productividad de un polígono | Esqueletos de los scripts; la consulta de RN24 |
| **D3. Datos de usuario** | Tablas del grupo A con sus validaciones (RN21); semilla con los datos demo | El prototipo puede leer y escribir en la base real | Pasar la semilla de `demo.ts` a la base; triggers o validaciones de RN21 |
| **D4. Series externas** | Ingesta de NASA POWER, SoilGrids y precios; FuenteDato | Hay clima diario de la zona demo y precios de las últimas semanas | Adaptadores en TypeScript con la misma interfaz que los simulados |
| **D5. Dataset de entrenamiento** | CSV de MAGyP + clima + suelo por departamento; variables derivadas; controles de calidad | Existe `dataset_entrenamiento` con miles de filas y un informe de calidad | Revisar el código de limpieza; sugerir controles |

---

## Parte 3. La API con los modelos predictivos y de simulación

Esta parte empieza cuando D5 está terminada.

### 3.1 Modelo predictivo (servicio Python)

1. **Línea de base.** Primero, un modelo muy simple: el rendimiento promedio de los últimos años del departamento, con su tendencia. Todo modelo posterior tiene que superarlo; si no, no sirve.
2. **Modelo de cuantiles.** XGBoost (o LightGBM) con objetivo de regresión por cuantiles, para predecir P10, P50 y P90 a la vez. Con XGBoost 2 o posterior se pueden pedir varios cuantiles en un solo modelo.
3. **División por tiempo, no al azar.** Se entrena con campañas viejas y se evalúa con las más recientes. Mezclarlas al azar da una precisión engañosa, porque el modelo «ve el futuro».
4. **RN20.** La precisión es 100 % menos el error porcentual absoluto medio del P50 en el conjunto de evaluación independiente. Solo se habilita la versión con al menos 80 %. También conviene medir la **cobertura**: en cuántos casos el rinde real cayó entre P10 y P90 (debería ser cerca de 80 %).
5. **Versionado.** Cada entrenamiento guarda:
   - el archivo del modelo, con su hash;
   - una fila en Modelo y otra en EvaluacionModelo;
   - el período y la población de datos que se usaron.

   Es lo que muestra la consola interna (CUU25).

### 3.2 Simulación de escenarios y margen

Hay dos fuentes de incertidumbre y conviene separarlas.

- **Clima: años análogos.** Para un lote sembrado hoy, se corre el modelo con el clima real de cada uno de los últimos 40 años. Resultado: 40 rendimientos posibles, de donde salen percentiles empíricos. En el seguimiento (CUU33), la parte de la campaña ya transcurrida usa el clima real y solo el resto se completa con los años análogos. Así la incertidumbre se achica a medida que avanza la campaña.
- **Economía: Monte Carlo simple.** Margen bruto = rendimiento × (precio − gastos de comercialización) − costos directos − alquiler. Se sortean precio y rinde dentro de sus rangos. Los rindes y precios de indiferencia salen de despejar margen = 0.

Un escenario simulado (CUU27) es la misma cuenta con supuestos modificados, guardada como EscenarioSimulado.

### 3.3 La API

- **Servicio de predicción (FastAPI, puerto 8000, solo en la red interna de Docker):**
  - `POST /predecir`
  - `POST /simular`
  - `POST /evaluar-version`
  - `GET /salud`

  FastAPI genera el contrato OpenAPI solo. En Next.js, un adaptador `ServicioPrediccion` lo consume.
- **API de Next.js (route handlers):** un controlador por caso de uso, que llama al servicio que ya existe en `web/src/servicios/`. Hoy esos servicios son funciones puras sobre `DatosDemo`. El cambio es pasarles un repositorio en lugar de los datos en memoria: la lógica y las reglas ya escritas se mantienen.
- **Orden sugerido**, según los recorridos:
  1. acceso con Better Auth;
  2. base productiva;
  3. campañas;
  4. predicción;
  5. seguimiento diario (cron);
  6. alquileres;
  7. suscripción con Mercado Pago en sandbox;
  8. consola interna.

---

## Parte 4. Seguridad con presupuesto cero

### 4.1 Marco legal argentino

| Norma | Qué exige para AgroCore | Qué hacer |
|---|---|---|
| **Ley 25.326** de Protección de Datos Personales y su Decreto 1558/2001 | Consentimiento informado, finalidad, seguridad y confidencialidad. Derechos de acceso, rectificación y supresión (los T&C ya lo prometen en 5.5). | Listar qué datos personales hay (la columna de 1.3): nombre, CUIT, correo, teléfono, ubicación exacta de campos. Implementar exportar y eliminar los datos de un usuario. |
| **Registro Nacional de Bases de Datos** (Agencia de Acceso a la Información Pública, AAIP) | Inscribir las bases con datos personales | Trámite gratuito a distancia. **(verificar)** Requisitos actuales en el sitio de la AAIP. |
| **Resolución AAIP 47/2018** (medidas de seguridad recomendadas) | Guía concreta de controles: accesos, copias de seguridad, registro de incidentes, etc. | Usarla como checklist (es gratuita y está en español). |
| **Transferencia internacional** (art. 12 de la Ley 25.326 y Disposición 60/2016) | Si los datos se guardan o procesan fuera del país (servidor en la nube, Amazon SES, MapTiler), hacen falta condiciones adecuadas o cláusulas contractuales. | Elegir la región del servidor con criterio; revisar los acuerdos de tratamiento de datos de cada proveedor. **(verificar)** |
| **Ley 27.483** (Convenio 108 del Consejo de Europa) | Refuerza los principios anteriores | Nada adicional si se cumple lo de arriba |
| **Ley 26.388** de delitos informáticos | Acceder sin autorización a un sistema es delito, aunque sea «para probar» | Las pruebas de hacking ético se hacen **solo sobre sistemas propios** y con autorización escrita (ver 4.5). **Nunca** sobre MapTiler, Mercado Pago, NASA ni BCR. |
| **Ley 24.240** de Defensa del Consumidor | Art. 10 ter: la baja de un servicio tiene que poder hacerse por el mismo medio por el que se contrató. Art. 34 y Resolución 424/2020: «botón de arrepentimiento» dentro de los 10 días. | La cancelación (CUU04) ya está en la app; agregar el arrepentimiento visible. **(verificar)** Vigencia tras las reformas de 2023 y 2024. |
| **Datos de pago** (estándar PCI DSS) | Quien maneja números de tarjeta tiene obligaciones muy pesadas | AgroCore **no** maneja tarjetas: redirige a Mercado Pago (como ya simula el prototipo). Eso reduce casi todo este alcance. |
| **Uso de las cosechas para entrenar** | Usar los datos de un usuario con otra finalidad requiere consentimiento | Cláusula explícita en los T&C: uso anónimo y agregado para mejorar los modelos, con opción de no participar. |

### 4.2 Normas ISO: cómo usarlas sin pagar una certificación

Certificar ISO 27001 cuesta miles de dólares. Para un proyecto final lo razonable es **adoptar el marco y documentarlo**, sin certificar. Las normas ISO son pagas, pero suele haber acceso desde la biblioteca de la universidad o con el IRAM. **(verificar)** Si la UTN tiene acceso.

| Norma | Para qué | Entregable concreto del equipo |
|---|---|---|
| **ISO/IEC 27001:2022** (sistema de gestión de seguridad de la información) | El marco general | Alcance del sistema, política de seguridad de una página, roles |
| **ISO/IEC 27005** (gestión de riesgos) | Cómo evaluar riesgos | Matriz de riesgos: activo, amenaza, probabilidad, impacto, control. Ya tienen riesgos en el documento: amplíenlos. |
| **ISO/IEC 27002:2022** (controles) | El catálogo de 93 controles | **Declaración de aplicabilidad**: qué controles aplican, cuáles no y por qué |
| **ISO/IEC 27701** (privacidad) | Extiende 27001 a datos personales y se alinea con la Ley 25.326 | Registro de tratamientos: qué dato, para qué, cuánto tiempo, quién accede |
| **ISO/IEC 27017 y 27018** | Seguridad en la nube y datos personales en la nube | Criterios para elegir el proveedor del servidor |
| **ISO 22301** (continuidad) | Recuperarse de un incidente (el Riesgo 06 del documento) | Plan de copias de seguridad y una **prueba de restauración** documentada |
| **ISO/IEC 25010** (calidad de software) | La seguridad como característica de calidad | Requisitos no funcionales medibles |

**Alternativas gratuitas que se cruzan con ISO 27001** (útiles cuando no tengan la norma a mano):

- **OWASP ASVS:** checklist de verificación de seguridad para aplicaciones web. Es la mejor herramienta práctica para este proyecto.
- **NIST Cybersecurity Framework 2.0.**
- **CIS Controls v8**, grupo de implementación 1: los controles mínimos para organizaciones chicas.

**Recomendación:** usen **OWASP ASVS nivel 2** como lista de requisitos técnicos y **ISO 27001/27002** como marco de gestión. En el informe, muestren la correspondencia entre ambos.

### 4.3 Controles técnicos, capa por capa

Todo lo que sigue es gratuito.

**Autenticación (Better Auth)**

- Contraseñas con hash fuerte. Better Auth ya lo hace; no guardar contraseñas en ningún otro lado.
- Límite de intentos de ingreso y verificación del correo.
- Sesión única por usuario, como pide el modelo.
- **Segundo factor obligatorio** para la consola interna (administrador de datos y responsable de modelos).
- Cookies con `HttpOnly`, `Secure` y `SameSite=Lax`.

**Autorización**

- Cada consulta a la base filtra por la cuenta del usuario. Así se evita el error más común: ver los datos de otro cambiando un id en la URL (OWASP lo llama «control de acceso roto», el número 1 de su Top 10).
- Como segunda barrera, **Row Level Security** de PostgreSQL por cuenta.
- Las reglas de plan se evalúan solo en el servidor (`PoliticaPlan`), nunca confiando en el front.

**Entradas**

- Validar todo lo que llega a la API con **zod**.
- Drizzle ya parametriza las consultas, lo que evita la inyección SQL.
- Limitar el tamaño de los polígonos (cantidad de vértices) y de los archivos KML/KMZ, para que nadie tumbe el servidor con un archivo gigante.

**Secretos**

- Nada de claves en el repo, que es **público**. Usar `.env.example` con los nombres de las variables y sin valores.
- Activar **secret scanning y push protection** de GitHub (gratis en repos públicos).
- **gitleaks** como control antes de cada commit.
- La clave de MapTiler se expone igual en el navegador: **restringirla por dominio** en el panel de MapTiler.

**Mercado Pago**

- Verificar la firma de cada webhook.
- Consultar el estado del pago a la API de Mercado Pago en lugar de confiar en el contenido de la notificación.
- Procesar cada notificación una sola vez (idempotencia).

**Credenciales de API (CUU32)**

- Guardar solo el hash (el modelo ya lo prevé), mostrar la clave una única vez y limitar las solicitudes por clave.

**Servidor**

- **Nginx:**
  - es el único puerto abierto;
  - certificado TLS gratuito con Let's Encrypt;
  - encabezados de seguridad: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options` y `frame-ancestors`.
- **Máquina:**
  - acceso SSH solo con clave (sin contraseña);
  - `ufw` como firewall;
  - `fail2ban` contra intentos de fuerza bruta.
- **Docker:**
  - contenedores sin usuario root;
  - imágenes con versión fija;
  - la base de datos y el servicio de predicción sin puertos publicados hacia afuera.
- **Servicio de predicción:** cargar solo archivos de modelo propios y con hash verificado. Los archivos `pickle` o `joblib` pueden ejecutar código al abrirse.

**Datos en reposo** (los T&C 5.6 lo prometen)

- Disco cifrado del proveedor.
- Copias de `pg_dump` cifradas con `age` o `gpg` antes de subirlas al almacenamiento externo.

**Registro y auditoría**

- Tabla de auditoría para las acciones sensibles: eliminar campañas, cambiar el plan, aceptar una consulta de alquiler, acciones de la consola.
- No escribir datos personales en los logs.

**Retención** (T&C 5.8 y RN11)

- Tarea programada que elimine o anonimice los datos de las cuentas canceladas hace más de dos años.

### 4.4 Herramientas gratuitas

| Para qué | Herramienta | Cuándo |
|---|---|---|
| Análisis estático del código (SAST) | **CodeQL** (gratis en repos públicos con GitHub Actions), **Semgrep** Community, **Bandit** para Python | En cada push |
| Dependencias vulnerables | **Dependabot**, `npm audit`, `pip-audit`, **OSV-Scanner** | En cada push y semanal |
| Secretos filtrados | **gitleaks** y push protection de GitHub | Antes de cada commit |
| Contenedores e infraestructura | **Trivy** (imágenes y configuración), **Hadolint** (Dockerfiles) | Al construir imágenes |
| Escaneo dinámico (DAST) | **OWASP ZAP**: escaneo base automático contra el entorno de prueba; escaneo activo a mano | Semanal y antes de cada entrega |
| Pruebas manuales | **Burp Suite Community**, **sqlmap**, **ffuf**, **nmap**, **Nuclei** | En el ejercicio de hacking ético |
| TLS y encabezados | **testssl.sh**, SSL Labs, Mozilla Observatory | Al publicar el servidor |
| Práctica previa | **OWASP Juice Shop**: aplicación vulnerable a propósito, para aprender a usar las herramientas | Antes de probar AgroCore |
| Monitoreo | `fail2ban` y Uptime Kuma. Wazuh es más completo, pero pesado para un servidor de USD 50. | Siempre |

GitHub Actions es gratuito para repos públicos, así que todo el control automático entra en un solo flujo de CI sin costo.

### 4.5 Cómo hacer el hacking ético

1. **Reglas del ejercicio**, firmadas por el equipo (y por la cátedra, si quieren que lo avale). Incluyen:
   - el alcance: solo el entorno de prueba de AgroCore, con su dirección;
   - las fechas;
   - lo excluido: todos los servicios de terceros;
   - quién prueba y cómo se reportan los hallazgos.

   Esto cubre lo que exige la Ley 26.388.
2. **Entorno de prueba** igual al de producción: el mismo `docker-compose`, con datos de semilla y **sin datos reales**. Puede ser la misma máquina en otro puerto, o una máquina local.
3. **Metodología:** la **guía de pruebas de OWASP (WSTG)**, recorrida con la checklist de **ASVS nivel 2**. Prioridades:
   - control de acceso entre cuentas (que el usuario A no vea los campos del usuario B);
   - autenticación y sesiones;
   - webhook de pagos;
   - carga de archivos KML/KMZ;
   - límites del plan forzados desde la API (saltear el front).
4. **Informe:** cada hallazgo con su severidad (CVSS), cómo reproducirlo, el impacto y la corrección.
5. **Corregir y volver a probar.** El informe final muestra el antes y el después. Eso es lo que más valor tiene para la cátedra.

Lo ideal es que pruebe alguien que no escribió esa parte del código. Pueden rotar: cada integrante ataca el módulo de otro.

### 4.6 Etapas de seguridad, en paralelo con las de datos

| Cuándo | Qué |
|---|---|
| Con D1 | `.env.example`, gitleaks, push protection, Dependabot y CodeQL activados |
| Con D3 | Filtro por cuenta en todos los repositorios; validación con zod; tabla de auditoría |
| Con la API | Better Auth con límites de intentos, segundo factor en la consola, webhook verificado |
| Antes de publicar el servidor | Nginx con TLS y encabezados, firewall, copias cifradas y una restauración de prueba |
| Antes de la entrega | ZAP más el ejercicio de hacking ético (4.5) e informe |
| Documental, en cualquier momento | Matriz de riesgos, declaración de aplicabilidad, registro de tratamientos, inscripción en la AAIP, actualización de los T&C |

---

## Decisiones que tiene que tomar el equipo

1. ¿Qué entidades del modelo se mantienen, cuáles se cambian y cuáles se posponen? (Parte 1)
2. ¿Qué es Ensayo y qué es RecomendacionExterna?
3. ¿Qué provincias cubre el primer modelo? Alcanzar Buenos Aires, Córdoba y Santa Fe ya es mucho trabajo de carga de suelos.
4. ¿Precios de BCR por script o por carga manual, según sus términos de uso?
5. ¿En qué región y proveedor va el servidor? Esto afecta la transferencia internacional de datos.
6. ¿Consiguen datos de lotes reales de productores conocidos para validar?
7. ¿La cátedra exige algún formato para el informe de seguridad o de hacking ético?
