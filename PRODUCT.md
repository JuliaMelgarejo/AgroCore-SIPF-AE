# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js + TypeScript + Tailwind CSS 4, con shadcn/ui, Lucide React y Motion. La aplicación vive en `web/`. En esta etapa usa datos simulados; la API, Better Auth, PostgreSQL + PostGIS y Drizzle vienen después.

## Users

Productor agrícola que planifica campañas en la computadora y hace el seguimiento desde el celular en el campo: las dos situaciones pesan igual. Hay propietarios, productores que alquilan por fuera de la app y productores que buscan o ofrecen campos en el mercado de alquileres; un mismo productor puede ser varios a la vez. En el plan Empresarial se suman miembros de la cuenta. Hay dos roles internos: administrador de datos y responsable de modelos.

## Product Purpose

Planificar campañas por lote, predecir rendimiento y margen (P10, P50 y P90), hacer el seguimiento diario y publicar o buscar campos en alquiler.

## Positioning

Cada resultado se muestra como un rango con su rinde y precio de indiferencia, y cada dato que lo alimenta indica su procedencia.

## Operating Context

El trabajo sigue el orden campaña, lote, resultado. El mapa de campos es la pantalla principal. Interfaz en español rioplatense con voseo; qq/ha, kg/ha o t/ha sin mezclarlas (RN13); precios en USD/t, costos en USD/ha y fechas dd/mm/aaaa.

## Capabilities and Constraints

- Fuentes de verdad: `docs/` en el orden que define `CLAUDE.md`. Lo que no cubran queda como `TODO(CUUxx)`.
- Las reglas de plan (RN03 a RN09) se evalúan en una sola política del dominio; la interfaz solo las refleja.
- La entrega exige todo el prototipo. Si el tiempo no alcanza, pesan más los recorridos completos que el pulido visual.
- Proyecto Final de Ingeniería en Sistemas de Información (UTN FRRO).

## Brand Commitments

Nombre AgroCore (SIPF-AE). Paleta, tipografías y medidas según `DESIGN.md`.

## Evidence on Hand

Los datos de ejemplo son ficticios (cuenta de Martina Sosa, campos en Casilda, Firmat y Arequito). No hay fotos propias: las de la aplicación son de dominio público e ilustrativas (`web/public/fotos/CREDITOS.md`). El mapa satelital es de MapTiler y los límites de los campos son ficticios.

## Product Principles

- Mostrar riesgo, no un número único.
- Nunca anunciar éxito sin confirmación.
- Lo que el plan no incluye se muestra con el plan que lo habilita.

## Accessibility & Inclusion

Objetivos táctiles de 44 px como mínimo, foco visible y `aria-label` en los controles sin texto.
