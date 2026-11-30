# Prototipo de interfaz (exportado de Claude Design)

Estos archivos son la fuente del prototipo navegable (https://claude.ai/artifact/CPbeXYFS9hNNi8sNTy7qkW, privado). Son **mockups de referencia**: no se ejecutan en este proyecto. Hay que traducirlos a componentes React + Tailwind.

## Cómo leer un `.dc.html`

- Dentro de `<x-dc>` está el marcado de la pantalla, con estilos en línea.
- Los valores dinámicos van entre llaves dobles: `{{ nombre }}`.
- Elementos de control:
  - `<sc-if value="{{ cond }}">` es un condicional.
  - `<sc-for list="{{ lista }}" as="x">` es un bucle.
  - `<dc-import name="Otro">` inserta otro componente; sus atributos son props.
- El `<script type="text/x-dc">` del final tiene `class Component extends DCLogic`:
  - `renderVals()` devuelve los valores y los handlers que usa el marcado.
  - `this.state` / `this.setState` guardan el estado local.
  - `data-props` declara las props y sus valores por defecto.
- Los datos de ejemplo están en el script: la cuenta de Martina Sosa y los campos en Casilda, Firmat y Arequito son ficticios.
- Las rutas `/_blob/...` son imágenes ilustrativas que quedaron en el artefacto (mapa de la región, foto del hero y tarjetas de cultivos). Reemplazalas por imágenes propias o por un mapa real (MapTiler).
- `canvas.json` es la disposición de las pantallas en el lienzo de diseño; no hace falta para programar.

## Pantallas

| Archivo | Pantalla | Casos de uso |
|---|---|---|
| `Main.dc.html` | Contenedor: barra lateral, pestañas móviles, barra de demo (plan, rol, estado de datos) y ruteo entre pantallas. Las rutas internas son `landing`, `inicio`, `campanas`, `campana`, `predicciones`, `escenarios`, `seguimiento`, `campos`, `poligono`, `cultivares`, `alquileres`, `evaluar`, `avisos`, `cuenta`, `rapida`, `cobertura` y `acceso` | Navegación, \*t1 a \*t5 |
| `Landing.dc.html` | Landing pública con hero animado, cómo funciona, alquileres de ejemplo y planes | — |
| `Acceso.dc.html` | Ingresar, crear cuenta y restablecer contraseña. Incluye la validación del dígito verificador del CUIT | CUU01, CUU02 |
| `Inicio.dc.html` | Mapa de campos con las campañas, las capas de alertas y de campos en alquiler, la ficha lateral, la tabla de lotes y el gráfico P10–P90 | CUU06, CUU19 |
| `Campanas.dc.html` | Alta de campaña en un asistente por pasos | CUU05 |
| `CampanaCabecera.dc.html` | Cabecera del hub de campaña: estado, pestañas, Exportar, Finalizar y Eliminar | CUU23, CUU36, CUU37 |
| `Campana.dc.html` | Hub de campaña: Resumen, Planificación, Supuestos, Cosecha e historial | CUU06, CUU13, CUU15, CUU21, CUU22 |
| `Predicciones.dc.html` | Predicciones, comparación y recomendación externa | CUU16, CUU17, CUU26 |
| `Escenarios.dc.html` | Escenarios simulados y comparación | CUU27, CUU17 |
| `Seguimiento.dc.html` | Seguimiento diario, alertas, observaciones y aplicaciones | CUU34, CUU35, CUU14 |
| `Campos.dc.html` | Establecimientos, lotes, ambientes y análisis de suelo | CUU08 a CUU11 |
| `Poligono.dc.html` | Editor de polígonos, con validación RN21 | CUU38 |
| `Cultivares.dc.html` | Cultivares y ensayos | CUU12 |
| `Alquileres.dc.html` | Búsqueda de avisos con filtros y ficha del aviso | CUU19, CUU30 |
| `Evaluacion.dc.html` | Evaluar la viabilidad de un alquiler | CUU20 |
| `MisAvisos.dc.html` | Publicar y gestionar avisos, consultas recibidas y enviadas | CUU29, CUU39, CUU40 |
| `PrediccionRapida.dc.html` | Predicción rápida del plan Plano | CUU28 |
| `Cuenta.dc.html` | Plan y facturación, cambio y cancelación, miembros, credenciales de API y sesión | CUU03, CUU04, CUU07, CUU31, CUU32 |
| `Consola.dc.html` | Consola interna: fuentes de datos, modelos y registro del seguimiento diario | CUU24, CUU25, CUU33 |
| `Cobertura.dc.html` | Tabla de casos de uso por pantalla (herramienta de revisión, no es parte del producto) | — |
| `Estados.dc.html` | Catálogo del sistema visual y de los estados de pantalla | \*t1 a \*t5 |
| `Cargando`, `ErrorEstado`, `Vacio`, `Limite` | Componentes de estado compartidos | \*t2, \*t4, \*t5 |
| `Movil-*.dc.html` | Las mismas pantallas en viewport móvil (importan `Main` con otra ruta inicial) | — |

## Qué es simulado

- El cobro con Mercado Pago, el modelo predictivo (una fórmula de demostración), los proveedores de datos, los correos, la exportación de archivos y el mapa (una imagen) son simulados.
- Los datos viven en memoria en `Main.dc.html` (`vista(datos, plan, elegidas)`).
- En el producto real, ese estado central lo reemplazan el servidor y la base de datos.
