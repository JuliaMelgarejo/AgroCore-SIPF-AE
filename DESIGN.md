---
name: AgroCore
description: Planificación de campañas agrícolas con rinde y margen por lote.
colors:
  bosque: "#10332f"
  bosque-suave: "#1b4742"
  bosque-borde: "#3c6b64"
  rocio: "#dcebe7"
  accion: "#14544a"
  titulo: "#10332f"
  ambar: "#e6cf9c"
  trigo: "#d9a441"
  corteza: "#3a2a1c"
  fondo: "#f7f7f3"
  superficie: "#ffffff"
  superficie-hundida: "#f0f1eb"
  texto: "#212529"
  texto-secundario: "#555d55"
  borde-control: "#bac1b2"
  divisor: "#e2e6dc"
  exito-fondo: "#e1f0dc"
  exito-texto: "#24502b"
  advertencia-fondo: "#f5e7b8"
  advertencia-texto: "#7a5a0c"
  error-fondo: "#f6dfd6"
  error-texto: "#a4442a"
  info-fondo: "#dce6ee"
  info-texto: "#3e5c76"
  campania-1: "#9bc53d"
  campania-2: "#f2b53a"
  campania-3: "#d9783f"
  campania-4: "#3fb5a9"
  campania-5: "#b9c2b3"
typography:
  body:
    fontFamily: "Poppins, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  heading:
    fontFamily: "Poppins, Arial, sans-serif"
    fontWeight: 600
rounded:
  control: "10px"
  card-inner: "16px"
  card: "24px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.accion}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.control}"
    height: "44px"
  button-highlight:
    backgroundColor: "{colors.ambar}"
    textColor: "{colors.texto}"
    rounded: "{rounded.pill}"
    height: "48px"
  input:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.control}"
    height: "48px"
  card:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: AgroCore

Describe el diseño implementado en `web/`. Los valores viven en `web/src/app/globals.css`; este archivo los explica. Reemplaza la paleta y la tipografía de la sección «Diseño visual» de `CLAUDE.md`, que quedaron anteriores al rediseño.

## Overview

Una herramienta de trabajo con presencia de campo: fondo claro, bloques en verde pino, acentos color arena y fotos de cultivos en los encabezados. La referencia aprobada por el equipo es la estética de nordheimer.com. El productor la usa tanto en la computadora como en el celular.

**Key Characteristics:**

- Encabezado con foto y título en dos tonos: la primera parte liviana y la última en negrita color arena.
- Tarjetas blancas muy redondeadas con sombra suave sobre fondo arena claro.
- Una cifra principal por tarjeta, en números tabulares.
- Mapa satelital como pantalla principal.
- La consola interna usa marrón para no confundirse con la cuenta de un cliente.

## Colors

Verde pino y arena (paleta A, elegida entre tres variantes probadas sobre la aplicación).

### Primary

- **Verde pino** (`bosque`, `titulo`): barra lateral, bloques destacados y títulos. `bosque-suave` y `bosque-borde` son sus estados y bordes; `rocio` es el texto secundario sobre él.
- **Verde de acción** (`accion`): botones primarios, enlaces y foco sobre fondos claros.

### Secondary

- **Arena** (`ambar`): acento sobre verde pino, la acción principal sobre fotos y el foco sobre fondos oscuros.
- **Trigo** (`trigo`): rangos de rinde y cupos completos.
- **Corteza** (`corteza`): barra de la consola interna. No se usa en la vista del cliente.

### Neutral

`fondo`, `superficie`, `superficie-hundida`, `texto`, `texto-secundario`, `borde-control` y `divisor`.

### Estados y campañas

Cada estado tiene un par de fondo y texto (éxito, advertencia, error e información) y siempre va acompañado de un texto o un ícono. Los colores `campania-1` a `campania-5` identifican campañas en el mapa.

**The Token Rule.** Los valores hexadecimales viven solo en `globals.css`; los componentes usan nombres de token.

## Typography

Poppins en 400, 500, 600 y 700 para todo. El cuerpo es de 15 px con interlineado 1,55 y nada baja de 12 px. Los títulos usan `text-wrap: balance`; los párrafos, `pretty`. Las cifras que se comparan usan números tabulares. No se ponen rótulos en mayúsculas encima de los títulos.

## Layout

- Contenido con ancho máximo de 1240 px.
- Escritorio: barra lateral flotante y angosta (104 px) con ícono y texto. Móvil: encabezado fijo y pestañas inferiores.
- Se parte de una columna y se suman columnas con `sm`, `md`, `lg` y `xl`. En grillas, la columna única se declara (`grid-cols-1`) para que el contenido pueda achicarse.
- Se verifica desde 320 px sin desplazamiento horizontal de la página. Las tablas anchas se desplazan dentro de su propio contenedor, con nombre accesible y foco.
- Objetivos táctiles de 44 px como mínimo.

## Elevation & Depth

Las tarjetas usan una sombra suave (`shadow-md`). La sombra `flotante` (`0 10px 30px`, texto al 16 %) queda para lo que flota sobre otra capa: paneles, el ejemplo de la portada y el selector de demostración. Sobre las fotos se aplica un degradado verde pino que asegura el contraste del texto; en la portada móvil el velo es parejo.

## Shapes

Controles de 10 px, bloques internos de 16 px, tarjetas de 24 px y píldoras para insignias, pestañas y acciones sobre fotos. No se usan franjas de color en un solo lado de una caja redondeada.

## Components

### Botones

Base de shadcn/ui con altura mínima de 44 px. Sobre fotos hay dos estilos compartidos en `components/comunes/estilos.ts`: `botonDestacado` (píldora arena) y `botonSobreFoto` (contorno claro). El texto puede pasar a dos líneas si no entra.

**The Focus Rule.** El foco es un contorno sólido de 3 px: verde de acción sobre claro y arena sobre `.sobre-oscuro`. Ningún componente lo anula.

### Tarjetas

Clase compartida `tarjetaClase`: superficie blanca, 24 px de radio, sombra suave y 20 a 24 px de relleno.

### Formularios

`Entrada` y `Seleccion`, con etiqueta visible, 48 px de alto y el error debajo del campo. Los textos de ejemplo empiezan con «Ej.:» o «Por ejemplo:».

### Estados comunes

`Cargando`, `ErrorEstado` (con «Reintentar»), `Vacio`, `Limite` (plan, permiso o campaña congelada) y `Confirmacion` (consecuencias antes de actuar).

### Movimiento

Poco y con propósito: el indicador de la barra lateral, la entrada única del ejemplo en la portada y respuestas al pasar el cursor. Con «reducir movimiento» se quitan desplazamientos y zooms, pero los indicadores de carga siguen girando.

## Do's and Don'ts

### Do:

- **Do** usar un token existente antes de crear un color.
- **Do** mostrar cada resultado como rango (P10, P50 y P90) y decir de dónde sale cada dato.
- **Do** aclarar cuando un dato, una foto o un proceso es simulado o de ejemplo.

### Don't:

- **Don't** escribir colores hexadecimales en componentes.
- **Don't** comunicar un estado solo con color.
- **Don't** usar caracteres Unicode como íconos: se usa Lucide.
- **Don't** usar el marrón de la consola en pantallas de clientes.
