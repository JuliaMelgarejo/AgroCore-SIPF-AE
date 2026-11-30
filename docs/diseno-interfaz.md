# AgroCore SIPF-AE · Diseño de interfaz

2026-10-22 · @juli

El [prototipo navegable](https://claude.ai/artifact/CPbeXYFS9hNNi8sNTy7qkW) cubre los 39 casos de uso vigentes de SIPF-AE v2, los 7 recorridos y las reglas RN01 a RN26, en escritorio, móvil y consola interna. Este documento explica las decisiones, los patrones y lo que falta implementar.


## Fuentes y supuestos

- **Funcionalidad y reglas:** SIPF-AE v2, que confirmaste como la Entrega Etapa 3. Incluye CUU01 a CUU40 (CUU18 vacante), CURS01 a CURS07, RN01 a RN26 y las extensiones transversales *t1 a *t5.
- **Identidad visual:** estética de Nordheimer y organización de Nidera Asista, las dos referencias que pasaron. Verde bosque #133019, acción #2E6B37, acento ámbar #F2B53A, fondo blanco, títulos en Poppins e ilustraciones de lotes vistos desde arriba. La primera versión usaba la paleta crema y oliva de DISENO-Y-PATRONES.md.
- **Archivos que no llegaron:** AgroCore-version-final.pptx y AgroCore-diseno.zip. Si sus colores o tipografías difieren, se ajustan los tokens sin cambiar la estructura.
- **Texto corrido:** Source Sans 3, alternativa abierta a Calibri, que no se puede cargar como fuente web.
- **Fecha del prototipo:** 22/10/2026, ciclo agrícola 2026/27 y período de facturación del 01/10 al 31/10/2026.
- **Datos de ejemplo:** la cuenta de Martina Sosa, campos en Casilda, Firmat y Arequito, cultivares, métricas de modelos y respuestas de proveedores son ficticios. Las fórmulas RN13 a RN17 sí se calculan con los valores cargados.


## Arquitectura de información y navegación

La navegación sigue el orden en que trabaja el productor: campaña, lote, resultado. Hay cuatro destinos para todos los planes (Inicio, Campos, Cultivares y Cuenta) y uno extra en Plano. Inicio es un mapa: ahí se eligen las campañas y se activa la capa de campos en alquiler.

[diagrama embebido omitido]

- **Escritorio:** barra lateral fija con los destinos, los cupos del plan y el usuario. Dentro de la campaña, ruta de migas y pestañas.
- **Móvil:** tres pestañas inferiores (Inicio, Campos y Cultivares) y «Más» para Cuenta y Predicción rápida. Las tablas pasan a tarjetas y los diálogos ocupan el ancho completo.
- **Rutas directas:** cada pestaña de campaña tiene su propia dirección, así una alerta o un correo abren justo el lote afectado.
- **Consola interna:** misma entrada, barra marrón propia. Un cliente nunca la ve y el personal no ve cuentas de clientes.


## Roles, planes y permisos

Cada prestación se muestra siempre: si el plan no la incluye, aparece con el estado «limite» y el plan que la habilita (*t5), en lugar de ocultarse. Así el usuario entiende qué gana al cambiar de plan.

| Prestación | Plano | Básico | Profesional | Empresarial | Dónde se ve |
|---|---|---|---|---|---|
| Precio (USD por mes, sin impuestos) | 0 | 25 | 60 | 150 | Cuenta y plan |
| Campañas activas (RN03) | Ninguna: quedan congeladas | 2 | Sin límite | Sin límite | Medidor de cupos en la barra lateral |
| Altas por ciclo (RN04) | Ninguna | 4 | Sin límite | Sin límite | Paso 1 del asistente de campaña |
| Predicciones | 1 rápida, sin guardar (RN02) | Guardadas y comparables | Igual | Igual | Predicciones; Predicción rápida en Plano |
| Escenarios por campaña (RN05) | No | 1 | 5 | Sin límite | Medidor en Escenarios |
| Comparar escenarios (RN06) | No | No | Sí | Sí | Escenarios · Comparar |
| Exportar reportes (RN07) | No | No | PDF | PDF, CSV y JSON | Campaña · Exportar |
| Seguimiento diario y alertas (RN12) | No | Sí | Sí | Sí | Seguimiento e Inicio |
| Usuarios (RN08) | 1 | 1 | 1 | Hasta 5 | Cuenta · Miembros |
| API (RN09) | No | No | No | Sí | Cuenta · Credenciales |
| Mercado de alquileres | Sí; evaluar consume la rápida (RN25) | Sí | Sí | Sí | Capa del mapa de Inicio y Mis avisos |

| Rol | Qué hace | Qué ve bloqueado |
|---|---|---|
| Titular | Todo lo que incluye el plan, más suscripción, miembros y API | Nada propio del plan |
| Miembro (solo Empresarial) | Campañas, campos, seguimiento y alquileres | Plan, miembros y API, con estado «permiso» (*t2). Si la cuenta deja Empresarial, no puede ingresar (CUU01 2e) |
| Administrador de datos (interno) | Fuentes externas (CUU24) y registro del seguimiento diario | Modelos predictivos |
| Responsable de modelos (interno) | Evaluar y habilitar versiones (CUU25) y registro del seguimiento diario | Fuentes externas |

Los roles internos usan la misma pantalla de acceso, pero entran a una consola con otra barra (marrón) para que nunca se confunda con la cuenta de un cliente.


## Pantallas y flujos principales

La campaña es el centro: casi todos los casos de uso productivos viven en sus pestañas, y las demás áreas alimentan o consultan esa campaña.

- **Landing pública.** Presenta el producto con una animación de lotes que se colorean, qué hace, cómo funciona, avisos de ejemplo y planes. Desde ahí se inicia sesión o se crea la cuenta.
- **Inicio (mapa de campos).** Une las antiguas pantallas Inicio y Campañas. Arriba, pestañas por establecimiento; el mapa muestra los lotes coloreados por campaña y se acerca al establecimiento elegido. Al costado van las alertas, la lista de campañas y, al elegir una, su ficha con el origen de cada dato, el margen P10 a P90 y el próximo paso. Debajo, la tabla de lotes. Un botón sobre el mapa abre el gráfico de rinde P10 a P90 por lote y otro cambia a la vista de lista.
- **Capa «Campos en alquiler».** Los avisos aparecen como marcadores en el mapa de Inicio, con su ficha al costado, «Publicar mi campo» y la búsqueda con filtros.
- **Hub de la campaña.** Pestañas Resumen, Planificación, Supuestos, Predicciones, Escenarios, Seguimiento y Cosecha e historial. La cabecera concentra Exportar, Finalizar y Eliminar, y vuelve a Inicio.
- **Campos.** Establecimientos con su mapa, lotes con procedencia del Índice de Productividad (INTA o declarado), ambientes y análisis de suelo. Todo polígono pasa por el mismo editor (CUU38), que valida RN21 mientras se dibuja.
- **Cuenta y plan.** Planes, pago, cambio y cancelación, miembros, credenciales de API y sesión.
- **Acceso.** Ingresar, crear cuenta y restablecer contraseña en una sola pantalla.
- **Consola interna.** Fuentes de datos, modelos predictivos y registro del seguimiento diario.

Flujo de punta a punta que muestra el prototipo (CURS01 + CURS03 + CURS07):

1. Alta de la campaña con sus lotes.
2. Supuestos económicos por lote, con margen en vivo.
3. Predicción P10, P50 y P90 con margen y rinde de indiferencia.
4. Escenarios de precio, costo, densidad y fecha.
5. Registro de siembra: la campaña pasa a En curso y empieza el seguimiento.
6. Seguimiento diario con alertas, observaciones y aplicaciones.
7. Cosecha a humedad base, desvío contra la predicción y finalización.


## Estados de interfaz

Siete estados comunes cubren las extensiones *t1 a *t5 y los caminos alternativos de los casos de uso. Son componentes compartidos, así que se ven igual en todas las pantallas. En el prototipo se fuerzan con el control «Datos» de la barra de demo o con los botones «Demo» de cada flujo.

| Estado | Cuándo aparece | Qué ofrece | Dónde probarlo |
|---|---|---|---|
| Carga | Mientras llegan los datos | Esqueleto con la forma del contenido | Datos → Cargando |
| Error (*t4) | Falla la lectura o no se confirma un guardado | Explica qué se conservó y ofrece Reintentar; nunca anuncia éxito | Datos → Error de conexión |
| Lista vacía | No hay registros todavía | Qué es la sección y el primer paso | Datos → Sin registros |
| Límite del plan (*t5) | Cupo lleno o prestación no incluida | El límite, el plan que lo habilita y acceso a Cuenta y plan | Plan Básico → Nueva campaña |
| Sin permiso (*t2) | El rol no puede hacer la operación | Quién puede hacerla, sin mostrar datos ajenos | Rol Miembro → Cuenta y plan |
| Campaña congelada (RN22) | La campaña supera el cupo del plan vigente | Solo lectura y cómo reactivarla | Plan Plano → cualquier campaña |
| Confirmación (*t3) | Acción con consecuencias: pagar, eliminar, finalizar, revocar | Lista de consecuencias concretas; Cancelar no guarda nada | Eliminar campaña, Revocar credencial |

Además, los pagos tienen un estado propio de **pendiente de conciliación** (CUU07 4b): no se inicia otro cobro hasta que Mercado Pago confirme, como pide *t4.2.


## Patrones elegidos

Cada patrón responde a una regla o a un caso de uso concreto. Se descartaron microservicios, CQRS con event sourcing y micro-frontends: ningún requisito de la entrega los justifica y sumarían operación sin beneficio.


### Interfaz

| Patrón | Dónde | Qué resuelve |
|---|---|---|
| Hub con pestañas | Campaña | 15 casos de uso comparten campaña y lotes; el usuario no pierde el contexto al pasar de planificar a predecir |
| Asistente por pasos | Alta de campaña, publicar aviso, actualizar fuente | Formularios largos en partes; valida cupos y doble cultivo antes de consumir un alta |
| Validación en línea | Supuestos, polígonos, registro | El error aparece donde se comete; el polígono marca en rojo el vértice que rompe RN21 |
| Compuerta con salida (*t5) | Componente Límite | En vez de un botón deshabilitado sin explicación, dice qué falta y qué plan lo habilita |
| Medidor de cupo | Barra lateral, Escenarios | Avisa en ámbar antes de chocar con el límite |
| Próximo paso | Inicio, Resumen de campaña | Ordena el recorrido CURS01 sin obligar a seguir un asistente |
| Confirmación con consecuencias | Eliminar, finalizar, cancelar, pagar, revocar | Lista lo que cambia; lo irreversible pide una casilla explícita |
| Banda de incertidumbre | Predicciones, predicción rápida, evaluación | Muestra P10 a P90 con el rinde de indiferencia; comunica riesgo, no un número único |
| Insignias de procedencia | Lotes, entradas de predicción | Distingue INTA, SoilGrids, NASA POWER y Declarado (RN24) |
| Revelado único | Credenciales de API | La clave se ve una sola vez (RN09) y se pide copiarla antes de cerrar |
| Ubicación aproximada | Alquileres | Protege al anunciante hasta aceptar la consulta (RN18) |
| Navegación adaptativa | Todo el producto | Barra lateral en escritorio; pestañas inferiores, hoja «Más» y tarjetas en lugar de tablas en móvil |
| Mapa como pantalla principal | Inicio | El productor piensa en lotes: ve dónde está cada campaña, qué lote tiene una alerta y qué campos se alquilan cerca, sin cambiar de pantalla |
| Capas del mapa | Inicio: alertas y campos en alquiler | Suma información sin abrir otra sección; el alquiler deja de ser un menú aparte |
| Ficha con el origen de cada dato | Ficha de campaña y de lote en Inicio | Como en Asista: cada valor dice si es calculado, ingresado o de qué fuente viene (A3, BCR, INTA) |


### Arquitectura

| Patrón | Dónde | Qué resuelve |
|---|---|---|
| Monolito modular | Seis módulos: Cuenta y suscripción, Base productiva, Campañas y predicción, Seguimiento, Alquileres, Administración interna | Un solo despliegue para un equipo chico, con límites claros por si un módulo hay que separarlo después |
| Capas con un servicio por caso de uso | Presentación, aplicación, dominio, infraestructura | Las reglas viven en el dominio, no en la pantalla ni en la API |
| Política de plan (Specification) | Antes de cada operación con cupo o prestación | Una sola fuente para RN03 a RN09; la interfaz recibe las mismas capacidades y solo las refleja |
| Adaptadores (capa anticorrupción) | NASA POWER, OpenWeather, SoilGrids, INTA, BCR, A3, Mercado Pago, correo | Aísla formatos y caídas de cada proveedor; cambiar uno no toca el dominio |
| Eventos de dominio con outbox | Siembra registrada, alerta generada, pago confirmado | Inicia el seguimiento, envía correos y reactiva campañas sin perder el evento si un servicio falla (CUU33 2c) |
| Tarea programada idempotente | Seguimiento diario y precios semanales (CUU33) | Reintentar no duplica datos ni alertas |
| Clave de idempotencia en pagos | CUU03, CUU07 | Un reintento no cobra dos veces (*t4.2) |
| Control de acceso por rol | Titular, miembro y roles internos | Separa lo que cada rol puede hacer (*t2) |


### Diseño de software

| Patrón | Dónde | Qué resuelve |
|---|---|---|
| Strategy | Modelo por especie y versión; fuente del precio de soja (A3 o BCR, RN13) | Habilitar una versión nueva (CUU25) o cambiar la fuente no toca el cálculo |
| State | Campaña, aviso, suscripción, consulta | Cada estado define qué acciones permite; evita transiciones inválidas |
| Objetos valor | Rendimiento, precio, dinero, humedad, polígono | Unidades explícitas: qq/ha, kg/ha y t/ha no se mezclan (CUU26 6a, RN13, RN17) |
| Instantánea versionada | Planificación y entradas de cada predicción | Una predicción vieja se puede auditar aunque cambien los datos (CUU13, CUU24) |
| Repository | Un repositorio por agregado | El dominio no depende de la base de datos |

En el prototipo, un estado central en la pantalla principal reparte datos y acciones a cada pantalla. En producción ese papel lo cumple el servidor.


## Mejoras propuestas

Todo lo demás del prototipo responde a un caso de uso o a una regla de la entrega. Estas mejoras no están en la entrega. Las tres primeras llevan en pantalla la etiqueta «Mejora propuesta» para no confundirlas con lo exigido.

| Mejora | Dónde | Por qué suma | En el prototipo |
|---|---|---|---|
| Centro de notificaciones | Campana de la barra superior | RN12 solo envía alertas por correo; acá también se ven y llevan al lote afectado | Sí |
| Consultas enviadas | Mis avisos · Consultas enviadas | Ningún caso de uso lista las consultas que hizo el interesado | Sí |
| Registro del seguimiento diario | Consola · Seguimiento diario | CUU33 no tiene pantalla; el equipo necesita ver fuentes pendientes y correos sin confirmar | Sí |
| Próximo paso por campaña | Inicio y Resumen | Guía el orden de CURS01 sin forzar un asistente | Sí |
| Margen en vivo | Supuestos y Escenarios | Muestra el efecto de cada supuesto antes de guardar | Sí |
| Medidor de cupos | Barra lateral | Anticipa el límite del plan | Sí |
| Aviso antes de depurar datos | Correo y Cuenta | RN11 conserva datos dos años, pero no prevé avisar ni exportar antes de borrar | No |
| Registro sin conexión | Observaciones y aplicaciones en móvil | En el lote suele no haber señal; se guarda y sincroniza después | No |
| Notificaciones en el teléfono | App móvil | Una helada pronosticada se atiende mejor con un aviso inmediato | No |
| Landing pública | Antes de iniciar sesión | La entrega solo prevé ingresar y registrarse; la landing explica el producto y muestra planes y avisos de ejemplo | Sí |
| Gráfico de rinde P10 a P90 por lote | Botón sobre el mapa de Inicio | Compara de un vistazo el riesgo de cada lote frente a su rinde de indiferencia | Sí |

La barra «Prototipo · demo» y la tabla de casos de uso son herramientas para revisar el diseño, no parte del producto.


## Contradicciones e indefiniciones

Hay una contradicción directa (RN26 frente a RN11) y catorce puntos sin definir. Las propuestas marcadas «aplicada» ya están en el prototipo; las demás quedan para decidir en la próxima entrega.

| # | Tema | Qué falta o choca | Propuesta |
|---|---|---|---|
| 1 | Datos en Plano | RN26 dice que Plano solo guarda cuenta, avisos y consultas; RN11 conserva dos años las campañas de una cuenta que canceló y pasó a Plano | RN26 rige para cuentas que nunca pagaron; una cuenta cancelada conserva sus campañas congeladas en solo lectura. Aplicada |
| 2 | Campos al pasar a Plano | No se dice qué pasa con establecimientos y lotes productivos | Quedan en solo lectura y se pueden usar para publicar un aviso. Aplicada en ambientes y análisis |
| 3 | Permisos de los miembros | Solo se define lo exclusivo del titular | El miembro hace todo lo productivo y de alquileres; plan, miembros y API son del titular. Aplicada |
| 4 | Acceso del personal interno | CUU24 y CUU25 no dicen cómo se autentican ni quién asigna roles | Mismo acceso, cuentas internas con rol asignado por un administrador y segundo factor. Acceso común aplicado |
| 5 | Ambientes y análisis | CUU10 y CUU11 no son entradas de CUU16 | Declararlos entradas opcionales del modelo o aclarar que son registro agronómico. Hoy se registran y no cambian la predicción |
| 6 | Bajada de plan | RN10 solo resuelve campañas activas | Escenarios excedentes en solo lectura; miembros inhabilitados y credenciales revocadas en la fecha efectiva, listados en el diálogo. Elección de campañas aplicada |
| 7 | Sesión única | RN08 impide usar celular y computadora a la vez | Mantener la regla y pedir confirmación al cerrar la otra sesión (CUU01 2d), o permitir una sesión por tipo de dispositivo. Confirmación aplicada |
| 8 | Notificaciones | RN12 solo prevé correo | Centro de notificaciones en la aplicación. Aplicada como mejora |
| 9 | Búsqueda de avisos | CUU19 exige sesión; no hay vista pública | Mantenerlo; evaluar una vista pública con ubicación aproximada para captar usuarios |
| 10 | Consultas enviadas | Ningún caso de uso las lista | Pestaña «Consultas enviadas». Aplicada como mejora |
| 11 | Filtro de precio | Hay avisos en qq/ha y en USD/ha | Filtrar por el equivalente en USD/ha con RN13 y mostrar ambas unidades. Aplicada |
| 12 | Campaña eliminada | CUU37 no dice quién la puede ver después | Se oculta de las listas y se conserva para auditoría. Aplicada |
| 13 | Soporte de 24 horas | Es una prestación paga sin caso de uso | Canal de ayuda desde Perfil, sin caso de uso nuevo. Solo texto en el prototipo |
| 14 | Depuración a los dos años | RN11 no prevé aviso ni exportación previa | Avisar por correo con anticipación y permitir exportar. Pendiente |
| 15 | Precios semanales | CUU33 no fija el día | Fijar un día y mostrar siempre la fecha del último dato. Fecha visible aplicada |


## Correspondencia casos de uso → pantallas

Los 39 casos vigentes tienen pantalla: 30 funcionan en el prototipo, 8 simulan un servicio externo y 1 es un proceso de servidor. La misma tabla está en el prototipo («Casos de uso → pantallas»), con un botón que abre cada caso con el plan y el rol que necesita.

| Caso | Nombre | Pantalla | Plan y rol | Prototipo |
|---|---|---|---|---|
| CUU01 | Iniciar sesión | Landing → Iniciar sesión | Todos | Funciona |
| CUU02 | Registrarse | Landing → Crear cuenta | Visitante | Funciona |
| CUU03 | Cambiar de plan | Cuenta y plan · Plan y facturación | Plan pago · titular | Simulado (pago) |
| CUU04 | Cancelar suscripción | Cuenta y plan | Plan pago · titular | Funciona |
| CUU05 | Registrar una campaña | Inicio · Nueva campaña (asistente) | Básico o superior | Funciona |
| CUU06 | Consultar resultados de una campaña | Inicio · ficha sobre el mapa; Campaña · Resumen | Básico o superior | Funciona |
| CUU07 | Contratar una suscripción | Cuenta y plan, desde Plano | Plano · titular | Simulado (pago) |
| CUU08 | Registrar un establecimiento | Campos → editor de polígonos | Básico o superior | Funciona |
| CUU09 | Registrar un lote | Campos → editor → confirmación | Básico o superior | Funciona |
| CUU10 | Definir ambientes | Campos · Lote · Ambientes | Básico o superior | Funciona |
| CUU11 | Registrar análisis de suelo | Campos · Lote · Análisis | Básico o superior | Funciona |
| CUU12 | Consultar cultivares | Cultivares | Básico o superior | Funciona |
| CUU13 | Modificar la planificación | Campaña · Planificación | Básico o superior | Funciona |
| CUU14 | Registrar una aplicación | Seguimiento | Básico o superior | Funciona |
| CUU15 | Definir supuestos económicos | Campaña · Supuestos | Básico o superior | Funciona |
| CUU16 | Generar una predicción | Predicciones · Nueva | Básico o superior | Simulado (modelo) |
| CUU17 | Comparar predicciones o escenarios | Predicciones y Escenarios · Comparar | Escenarios: Profesional o superior | Funciona |
| CUU19 | Consultar avisos | Inicio · capa «Campos en alquiler»; búsqueda con filtros | Todos | Funciona |
| CUU20 | Evaluar un alquiler | Aviso · Evaluar viabilidad | Todos | Simulado (modelo) |
| CUU21 | Registrar cosecha | Campaña · Cosecha e historial | Básico o superior | Funciona |
| CUU22 | Consultar historial productivo | Campaña · Cosecha e historial | Básico o superior | Funciona |
| CUU23 | Exportar un reporte | Campaña · Exportar | Profesional o Empresarial | Simulado (archivo) |
| CUU24 | Actualizar una fuente externa | Consola · Fuentes de datos | Administrador de datos | Simulado (proveedores) |
| CUU25 | Evaluar y habilitar un modelo | Consola · Modelos | Responsable de modelos | Simulado (evaluación) |
| CUU26 | Comparar una recomendación externa | Predicciones · Recomendación externa | Básico o superior | Funciona |
| CUU27 | Simular escenarios | Escenarios | Básico o superior | Funciona |
| CUU28 | Predicción rápida | Predicción rápida | Plano | Simulado (modelo) |
| CUU29 | Publicar un establecimiento | Alquileres · botón «Publicar mi campo» | Todos | Funciona |
| CUU30 | Enviar una consulta | Aviso · Consultar | Todos | Funciona |
| CUU31 | Gestionar miembros | Cuenta y plan · Miembros | Empresarial · titular | Funciona |
| CUU32 | Gestionar credenciales de API | Cuenta y plan · Credenciales | Empresarial · titular | Funciona |
| CUU33 | Actualizar el seguimiento | Proceso diario; se ve en Seguimiento y en la consola | Temporizador | Requiere implementación |
| CUU34 | Consultar el seguimiento | Seguimiento | Básico o superior | Funciona |
| CUU35 | Registrar una observación | Seguimiento | Básico o superior | Funciona |
| CUU36 | Finalizar una campaña | Campaña · Finalizar | Básico o superior | Funciona |
| CUU37 | Eliminar una campaña | Campaña · Eliminar | Básico o superior | Funciona |
| CUU38 | Delimitar un polígono | Editor de polígonos | Básico o superior | Funciona |
| CUU39 | Gestionar un aviso | Mis avisos | Todos | Funciona |
| CUU40 | Responder una consulta | Mis avisos · Consultas recibidas | Todos | Funciona |

CUU18 está vacante en la entrega. Los recorridos se cubren así: CURS01 y CURS03 en el hub de la campaña, CURS02 en Campos, CURS04 en Cosecha e historial, CURS05 y CURS06 en la capa de alquileres de Inicio y en Mis avisos, CURS07 en Seguimiento.


## Qué funciona y qué falta implementar

El prototipo funciona de punta a punta con datos en memoria: todo cambio se pierde al recargar la página. Lo que depende de un servicio externo responde con valores de demostración.

**Funciona en el prototipo**

- Navegación completa en escritorio y móvil, con cambio de plan, rol y estado de los datos desde la barra de demo.
- Validaciones de formularios, cupos (RN03 a RN06), doble cultivo (RN19), polígonos (RN21) y dígito verificador del CUIT.
- Cálculos de RN13 a RN17: conversión de quintales, margen bruto, rinde y precio de indiferencia, humedad base.
- Cambios de estado: alta de campaña, versiones de planificación, siembra, cosecha, finalizar, eliminar, avisos, consultas, miembros y credenciales.
- Caminos alternativos de cada caso, forzados con los controles «Demo».

**Simulado**

- Cobro con Mercado Pago: se elige la respuesta (aprobado, rechazado o pendiente).
- Modelo predictivo: una fórmula de demostración según el Índice de Productividad.
- Proveedores de datos y envío de correos.
- Generación del archivo exportado.
- Mapa: imagen ilustrativa, sin cartografía real.

**Requiere implementación**

- Persistencia, autenticación, sesión única y vencimiento de sesión (*t1).
- Tarea diaria de seguimiento (CUU33), envío de alertas y cola de eventos.
- Integración real con NASA POWER, OpenWeather, SoilGrids, cartas del INTA, BCR y A3 Mercados.
- Modelos entrenados, su evaluación y su habilitación por especie y ámbito.
- Cobro, facturación y conciliación con Mercado Pago.
- API pública para el plan Empresarial.
- Mapa satelital con dibujo e importación de polígonos reales.
- Prueba de accesibilidad con lector de pantalla y en dispositivos reales.
