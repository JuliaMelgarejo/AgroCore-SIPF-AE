# AgroCore · SIPF-AE

Plataforma web para productores agrícolas: planificar campañas por lote, predecir rendimiento y margen (P10, P50 y P90), hacer el seguimiento diario y publicar o buscar campos en alquiler. Es el proyecto final de Ingeniería en Sistemas de Información (UTN FRRO, cátedra Proyecto Final, comisión 502). El equipo es Lucio Mondelli, Julia Melgarejo y Francisco Vacs.

## Objetivo de esta etapa

Programar el prototipo como **base real del front-end**, no como maqueta descartable. Las pantallas, la navegación y los estados ya están diseñados en `docs/prototipo/`. Hay que llevarlos a componentes React reutilizables, con datos simulados primero y con la API real después.

## Stack

El stack puede variar; si algo no está decidido, se pregunta antes de agregar dependencias.

- Next.js + TypeScript (aplicación web y API REST).
- React + TypeScript + Tailwind CSS en el front-end.
- Better Auth para autenticación y sesiones.
- PostgreSQL + PostGIS con Drizzle ORM.
- Docker para la base de datos. Hay un servicio de predicción aparte en Python 3 (scikit-learn / XGBoost), que todavía no se implementa.
- Testing y manejo de errores: a definir.

## Fuentes de verdad

Consultalas antes de inventar algo, en este orden:

1. `docs/sipf-ae-v2/casos/`: casos de uso CUU01 a CUU40 (CUU18 vacante), recorridos CURS01 a CURS07 (`curs.tex`), reglas de negocio RN01 a RN26 (`catalogo-reglas.tex`) e inventario (`inventario.tex`).
2. `docs/prototipo/`: las pantallas. Ver `docs/prototipo/README.md` para leer el formato.
3. `docs/diseno-interfaz.md`: las decisiones de diseño, los roles y planes, los estados, los patrones, las 15 contradicciones resueltas y la tabla de casos de uso por pantalla.
4. `docs/sipf-ae-v2/diagramas/fuentes/datos/*.mmd`: el modelo de datos (Mermaid). `QQ@Id @GeneratedValueQQ` es un marcador de clave primaria autogenerada.
5. `docs/sipf-ae-v2/diagramas/fuentes/casos/*.mmd`: los diagramas de clases y de secuencia de diseño de cada caso de uso.
6. `docs/sipf-ae-v2/capitulos/13-despliegue.tex`: el despliegue (contenedores, puertos, servicios externos).
7. `docs/sipf-ae-v2/anexos/glosario.tex`: los términos del dominio.

Si un caso de uso o una regla no cubre algo, **no inventes la regla**: preguntá o dejá un `TODO(CUUxx)` explícito.

## Arquitectura

- Monolito modular con seis módulos: Cuenta y suscripción, Base productiva (establecimientos, lotes, ambientes, suelo), Campañas y predicción, Seguimiento, Alquileres y Administración interna.
- Las capas siguen los diagramas de secuencia: controladores (route handlers), `«Service»` (un servicio por caso de uso), `«Repository»` (acceso a datos con Drizzle) y `«Adapter»` (servicios externos). Los nombres tienen que coincidir con los de los diagramas, por ejemplo `ServicioRegistrarCampania` y `ProveedorClima`.
- Adaptadores externos: `ProveedorClima` (NASA POWER), `ProveedorPronostico` (OpenWeather), `ProveedorSuelo` (SoilGrids), `ProveedorCartasSuelo` (INTA), `ProveedorPrecios` (BCR y A3 Mercados), `ProveedorMapas` (MapTiler Cloud), `PasarelaPago` (Mercado Pago) y `ServicioCorreo` (Amazon SES). Mientras no estén integrados, se usan implementaciones simuladas con la misma interfaz.
- Las reglas de plan (RN03 a RN09) se evalúan en un solo lugar, una política de plan en el dominio. La interfaz recibe las capacidades y solo las refleja; nunca decide.
- El actor Temporizador (CUU33, seguimiento diario) se implementa como un endpoint interno invocado por cron.

## Diseño visual

- **Colores:**

  | Rol | Valor |
  |---|---|
  | Verde bosque (barra lateral, encabezados oscuros) | `#133019` |
  | Acción primaria | `#2E6B37` |
  | Títulos h1 | `#24502B` |
  | Acento ámbar | `#F2B53A` |
  | Fondo de la app | `#F6F7F3` |
  | Superficies | `#FFFFFF` |
  | Texto | `#1C2419` |
  | Texto secundario | `#5B6357` |
  | Bordes de controles | `#BAC1B2` |
  | Divisores | `#E2E6DC` |

- **Estados:**

  | Estado | Fondo | Texto |
  |---|---|---|
  | Éxito / en curso | `#E1F0DC` | `#24502B` |
  | Advertencia / en planificación | `#F5E7B8` | `#7A5A0C` |
  | Error | `#F6DFD6` | `#A4442A` |
  | Información | `#DCE6EE` | `#3E5C76` |

- **Colores por campaña en el mapa:** `#9BC53D`, `#F2B53A`, `#D9783F`, `#3FB5A9` y `#B9C2B3`.
- **Tipografía:** Poppins 600 para títulos y Source Sans 3 para el texto, base de 15 px.
- **Bordes y medidas:** radios de 10 px en controles, 12 a 16 px en tarjetas y 999 px en insignias. Ancho máximo del contenido: 1240 px.
- Pasalos a tokens de Tailwind (`theme.extend`) al armar el proyecto. No hardcodees hex en los componentes.

## Navegación

- **Pública:** Landing → Acceso (ingresar, crear cuenta, restablecer contraseña).
- **Cliente (escritorio):** barra lateral fija con Inicio (mapa de campos y campañas), Campos, Cultivares y Cuenta. El plan Plano suma Predicción rápida.
- **Cliente (móvil):** pestañas inferiores Inicio, Campos, Cultivares y «Más».
- **Hub de campaña:** pestañas Resumen, Planificación, Supuestos, Predicciones, Escenarios, Seguimiento y Cosecha e historial.
- **Alquileres:** no tienen un menú propio. Son una capa del mapa de Inicio, más «Mis avisos».
- **Consola interna:** para el administrador de datos y el responsable de modelos, con una barra marrón propia.

## Convenciones

- La interfaz está en español rioplatense con voseo («Registrá», «Elegí»). El código se escribe en español y sin tildes en los identificadores (`campania`, `prediccion`), siguiendo el modelo de datos.
- **Unidades:** rendimiento en qq/ha, kg/ha o t/ha, sin mezclarlas (RN13); precios en USD/t; costos en USD/ha; fechas dd/mm/aaaa.
- **Estados comunes:** toda pantalla con datos maneja cargando, error (con «Reintentar», sin anunciar éxito), vacío, límite del plan (dice qué plan lo habilita), sin permiso, campaña congelada (RN22) y confirmación con consecuencias. Están en `docs/prototipo/Estados.dc.html`.
- **Accesibilidad:** objetivos táctiles de 44 px como mínimo, foco visible y `aria-label` en los controles sin texto.
- En los commits y PR, referenciá el caso de uso o la regla (por ejemplo, `CUU05: alta de campaña con validación RN03/RN04`).

## Enlaces (privados, solo con la sesión de Juli en claude.ai)

- Prototipo navegable: https://claude.ai/artifact/CPbeXYFS9hNNi8sNTy7qkW
- Documento de diseño de interfaz: https://claude.ai/artifact/5WPzuW2VE8j6f4LdAguTE6

Claude Code no puede abrir esos enlaces. Sus contenidos están exportados en `docs/`.
