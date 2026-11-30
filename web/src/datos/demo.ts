/** Datos ficticios tomados de docs/prototipo/Main.dc.html. */
import type { Alerta, AvisoAlquiler, Campania, Establecimiento, FuenteDatos, Lote, Planificacion, Prediccion, Seguimiento, Escenario, Aplicacion, Observacion, Ambiente, AnalisisSuelo, MiAviso, ConsultaRecibida, CandidatoAlquiler, CredencialApi, Suscripcion, TitularCuenta, UsuarioCuenta } from "@/dominio/tipos";
import { CONTORNOS_AMBIENTES, CONTORNOS_ESTABLECIMIENTOS, POLIGONOS_LOTES } from "./geo-demo";

export const HOY_DEMO = "22/10/2026";
export const CICLO_DEMO = "2026/27";

export const CUENTA_DEMO: TitularCuenta & { miembro: string } = { titular: "Martina Sosa", miembro: "Diego Ferreyra", correo: "martina.sosa@ejemplo.com", telefono: "+54 341 555-0142", cuit: "27-•••••••-1" };

export const USUARIOS_DEMO: UsuarioCuenta[] = [
  { id: "u1", nombre: "Martina Sosa", correo: "martina.sosa@ejemplo.com", rol: "Titular", estado: "Activo" },
  { id: "u2", nombre: "Diego Ferreyra", correo: "diego.ferreyra@ejemplo.com", rol: "Miembro", estado: "Activo" },
  { id: "u3", nombre: "Ana Gómez", correo: "ana.gomez@ejemplo.com", rol: "Miembro", estado: "Invitación enviada" },
];

export const CREDENCIALES_DEMO: CredencialApi[] = [
  { id: "k1", nombre: "Integración ERP", prefijo: "sipf_live_7Fh2", alta: "03/09/2026", ultimoUso: "21/10/2026", estado: "Activa" },
  { id: "k2", nombre: "Pruebas", prefijo: "sipf_live_Qa91", alta: "12/08/2026", ultimoUso: "20/08/2026", estado: "Revocada" },
];

export const SUSCRIPCION_DEMO: Suscripcion = { desde: "01/10/2026", hasta: "31/10/2026", cambioProgramado: null, pagoPendiente: null };

export const CAMPANIAS_DEMO: Campania[] = [
  { id: "c1", nombre: "Soja de primera 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación", lotes: ["l1", "l2"] },
  { id: "c2", nombre: "Maíz temprano 2026/27", especie: "Maíz", cicloAgricola: "2026/27", estado: "En curso", lotes: ["l3", "l5"] },
  { id: "c3", nombre: "Trigo 2026/27", especie: "Trigo", cicloAgricola: "2026/27", estado: "En curso", lotes: ["l6"] },
  { id: "c4", nombre: "Soja de segunda 2026/27", especie: "Soja", cicloAgricola: "2026/27", estado: "En planificación", lotes: ["l6"] },
  { id: "c5", nombre: "Soja de primera 2025/26", especie: "Soja", cicloAgricola: "2025/26", estado: "Finalizada", lotes: ["l1", "l2"] },
];

/** Orden en que las campañas conservan el cupo en la demo. */
export const PRIORIDAD_CUPO_DEMO = ["c2", "c3", "c1", "c4"];

export const ALERTAS_DEMO: Alerta[] = [
  { id: "a1", tipo: "Déficit hídrico", campaniaId: "c2", lote: "Ruta 33", detalle: "Lluvia acumulada 39 % por debajo de la normal desde la siembra.", fecha: "19/10/2026", grave: true },
  { id: "a2", tipo: "Golpe de calor pronosticado", campaniaId: "c3", lote: "Sur", detalle: "Máximas de 33 °C entre el 26 y el 28/10, durante el llenado de grano.", fecha: "22/10/2026", grave: true },
  { id: "a3", tipo: "Precio bajo el de indiferencia", campaniaId: "c2", lote: "Norte", detalle: "Maíz pizarra USD 157/t; precio de indiferencia USD 160/t.", fecha: "19/10/2026", grave: false },
];


export const ESTABLECIMIENTOS_DEMO: Establecimiento[] = [
  { id: "e1", contorno: CONTORNOS_ESTABLECIMIENTOS.e1, nombre: "La Esperanza", localidad: "Casilda, Santa Fe", superficieHa: 368 },
  { id: "e2", contorno: CONTORNOS_ESTABLECIMIENTOS.e2, nombre: "San José", localidad: "Firmat, Santa Fe", superficieHa: 236 },
  { id: "e3", contorno: CONTORNOS_ESTABLECIMIENTOS.e3, nombre: "El Tala", localidad: "Arequito, Santa Fe", superficieHa: 182 },
];

export const LOTES_DEMO: Lote[] = [
  { id: "l1", contorno: POLIGONOS_LOTES.l1.slice(0, -1), establecimientoId: "e1", nombre: "El Bajo", superficieHa: 96, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 72, origenIndice: "INTA", ambientes: 2, analisisSuelo: 1 },
  { id: "l2", contorno: POLIGONOS_LOTES.l2.slice(0, -1), establecimientoId: "e1", nombre: "Molino", superficieHa: 118, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 68, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l3", contorno: POLIGONOS_LOTES.l3.slice(0, -1), establecimientoId: "e1", nombre: "Ruta 33", superficieHa: 84, aptitud: "Agrícola", antecesor: "Trigo / Soja de segunda", indiceProductividad: 61, origenIndice: "Declarado", ambientes: 0, analisisSuelo: 0 },
  { id: "l4", contorno: POLIGONOS_LOTES.l4.slice(0, -1), establecimientoId: "e1", nombre: "Monte", superficieHa: 62, aptitud: "Ganadera", antecesor: "Pastura", indiceProductividad: null, origenIndice: null, ambientes: 0, analisisSuelo: 0 },
  { id: "l5", contorno: POLIGONOS_LOTES.l5.slice(0, -1), establecimientoId: "e2", nombre: "Norte", superficieHa: 120, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 75, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l6", contorno: POLIGONOS_LOTES.l6.slice(0, -1), establecimientoId: "e2", nombre: "Sur", superficieHa: 110, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 70, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l7", contorno: POLIGONOS_LOTES.l7.slice(0, -1), establecimientoId: "e3", nombre: "Lote A", superficieHa: 92, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 77, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
  { id: "l8", contorno: POLIGONOS_LOTES.l8.slice(0, -1), establecimientoId: "e3", nombre: "Lote B", superficieHa: 78, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 71, origenIndice: "INTA", ambientes: 0, analisisSuelo: 0 },
];

export const PLANIFICACIONES_DEMO: Planificacion[] = [
  { id: "p1", campaniaId: "c1", loteId: "l1", cultivar: "Pampa 46 (GM IV corto)", fechaPrevista: "05/11/2026", fechaSiembra: null, superficieHa: 96, densidad: 320000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: null, version: 2, supuestos: { precio: 300, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 420, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p2", campaniaId: "c1", loteId: "l2", cultivar: "Pampa 52 (GM V)", fechaPrevista: "10/11/2026", fechaSiembra: null, superficieHa: 118, densidad: 300000, unidadDensidad: "pl/ha", antecesor: "Soja", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 300, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 430, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p3", campaniaId: "c2", loteId: "l3", cultivar: "Litoral 125", fechaPrevista: "18/09/2026", fechaSiembra: "18/09/2026", superficieHa: 84, densidad: 75000, unidadDensidad: "pl/ha", antecesor: "Trigo / Soja de segunda", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 175, gastoProporcional: 0.1, gastoPorTonelada: 15, costosDirectos: 690, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p4", campaniaId: "c2", loteId: "l5", cultivar: "Litoral 125", fechaPrevista: "20/09/2026", fechaSiembra: "20/09/2026", superficieHa: 120, densidad: 78000, unidadDensidad: "pl/ha", antecesor: "Soja", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: { precio: 175, gastoProporcional: 0.1, gastoPorTonelada: 15, costosDirectos: 690, costoAlquiler: 380, fuentePrecio: "A3 Mercados" } },
  { id: "p5", campaniaId: "c3", loteId: "l6", cultivar: "Austral 7", fechaPrevista: "05/06/2026", fechaSiembra: "05/06/2026", superficieHa: 110, densidad: 280, unidadDensidad: "pl/m²", antecesor: "Maíz", fechaCosechaPrevista: "10/12/2026", cosecha: null, version: 1, supuestos: { precio: 205, gastoProporcional: 0.09, gastoPorTonelada: 12, costosDirectos: 360, costoAlquiler: 0, fuentePrecio: "BCR" } },
  { id: "p6", campaniaId: "c4", loteId: "l6", cultivar: "Pampa 62 STS (GM VI)", fechaPrevista: "15/12/2026", fechaSiembra: null, superficieHa: 110, densidad: 360000, unidadDensidad: "pl/ha", antecesor: "Trigo", fechaCosechaPrevista: null, cosecha: null, version: 1, supuestos: null },
  { id: "p7", campaniaId: "c5", loteId: "l1", cultivar: "Pampa 46 (GM IV corto)", fechaPrevista: "02/11/2025", fechaSiembra: "02/11/2025", superficieHa: 96, densidad: 320000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: { fecha: "18/04/2026", superficieHa: 96, rindeBaseKgHa: 3420, humedad: 13.5, final: true, adversidades: [] }, version: 1, supuestos: { precio: 290, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 410, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
  { id: "p8", campaniaId: "c5", loteId: "l2", cultivar: "Pampa 52 (GM V)", fechaPrevista: "08/11/2025", fechaSiembra: "08/11/2025", superficieHa: 118, densidad: 300000, unidadDensidad: "pl/ha", antecesor: "Maíz", fechaCosechaPrevista: null, cosecha: { fecha: "24/04/2026", superficieHa: 118, rindeBaseKgHa: 3150, humedad: 13.5, final: true, adversidades: [] }, version: 1, supuestos: { precio: 290, gastoProporcional: 0.08, gastoPorTonelada: 12, costosDirectos: 420, costoAlquiler: 0, fuentePrecio: "A3 Mercados" } },
];

export const PREDICCIONES_DEMO: Prediccion[] = [
  { id: "pr1", modelo: "Soja · núcleo sur de Santa Fe · v3.2", nombre: "Base noviembre", fecha: "20/10/2026", planificacionId: "p1", version: 2, p10: 2900, p50: 3600, p90: 4200 },
  { id: "pr2", modelo: "Soja · núcleo sur de Santa Fe · v3.2", nombre: "Siembra temprana", fecha: "25/09/2026", planificacionId: "p1", version: 1, p10: 3000, p50: 3700, p90: 4300 },
  { id: "pr3", modelo: "Soja · núcleo sur de Santa Fe · v3.2", nombre: "Base", fecha: "20/10/2026", planificacionId: "p2", version: 1, p10: 2800, p50: 3450, p90: 4050 },
  { id: "pr4", modelo: "Maíz · núcleo sur de Santa Fe · v2.4", nombre: "Al sembrar", fecha: "18/09/2026", planificacionId: "p3", version: 1, p10: 7100, p50: 8400, p90: 9600 },
  { id: "pr5", modelo: "Maíz · núcleo sur de Santa Fe · v2.4", nombre: "Al sembrar", fecha: "20/09/2026", planificacionId: "p4", version: 1, p10: 7600, p50: 8900, p90: 10100 },
  { id: "pr6", modelo: "Trigo · núcleo sur de Santa Fe · v1.8", nombre: "Inicio", fecha: "05/06/2026", planificacionId: "p5", version: 1, p10: 2900, p50: 3500, p90: 4100 },
  { id: "pr7", modelo: "Soja · núcleo sur de Santa Fe · v3.1", nombre: "Base", fecha: "30/10/2025", planificacionId: "p7", version: 1, p10: 3000, p50: 3600, p90: 4150 },
];

export const SEGUIMIENTOS_DEMO: Seguimiento[] = [
  { planificacionId: "p3", etapa: "V8", etapaDesde: "20/10/2026", etapas: [{ nombre: "VE", fecha: "25/09" }, { nombre: "V4", fecha: "08/10" }, { nombre: "V8", fecha: "20/10" }, { nombre: "VT", fecha: "≈ 28/11" }, { nombre: "R1", fecha: "≈ 03/12" }, { nombre: "R6", fecha: "≈ 10/02" }], lluviaMm: 86, lluviaNormalMm: 142, rindeReestimadoKgHa: 8100, precioMercado: 157, fuenteMercado: "Pizarra maíz · BCR · 19/10" },
  { planificacionId: "p4", etapa: "V9", etapaDesde: "21/10/2026", etapas: [{ nombre: "VE", fecha: "27/09" }, { nombre: "V4", fecha: "10/10" }, { nombre: "V9", fecha: "21/10" }, { nombre: "VT", fecha: "≈ 30/11" }, { nombre: "R1", fecha: "≈ 05/12" }, { nombre: "R6", fecha: "≈ 12/02" }], lluviaMm: 112, lluviaNormalMm: 140, rindeReestimadoKgHa: 8300, precioMercado: 157, fuenteMercado: "Pizarra maíz · BCR · 19/10" },
  { planificacionId: "p5", etapa: "Llenado de grano", etapaDesde: "15/10/2026", etapas: [{ nombre: "Macollaje", fecha: "15/07" }, { nombre: "Encañazón", fecha: "25/08" }, { nombre: "Espigazón", fecha: "28/09" }, { nombre: "Antesis", fecha: "05/10" }, { nombre: "Llenado de grano", fecha: "15/10" }, { nombre: "Madurez", fecha: "≈ 20/11" }, { nombre: "Cosecha", fecha: "≈ 10/12" }], lluviaMm: 168, lluviaNormalMm: 190, rindeReestimadoKgHa: 3300, precioMercado: 205, fuenteMercado: "Pizarra trigo · BCR · 19/10" },
];

export const FUENTES_DEMO: FuenteDatos[] = [
  { nombre: "NASA POWER", ultimoDato: "21/10/2026", pendiente: false },
  { nombre: "OpenWeather", ultimoDato: "22/10/2026", pendiente: false },
  { nombre: "BCR", ultimoDato: "19/10/2026", pendiente: false },
  { nombre: "A3 Mercados", ultimoDato: "12/10/2026", pendiente: true },
];

/** Futuro de soja de la demo (USD/t), para el equivalente de los alquileres en quintales (RN13). */
export const PRECIO_SOJA_DEMO = 300;

export const AVISOS_DEMO: AvisoAlquiler[] = [
  { publicado: "14/10/2026", zonaAproximada: "Zona rural a unos 6 km de Chañar Ladeado", ubicacionExacta: "Camino rural 14, km 3,2", acceso: "Ripio, 4 km a ruta asfaltada", infraestructura: "Aguada, galpón", lotes: [{ nombre: "A", superficieHa: 64, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 78 }, { nombre: "B", superficieHa: 58, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 74 }, { nombre: "C", superficieHa: 50, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 66 }], consultaEnviada: "21/10/2026", contacto: null, id: "a1", titulo: "Campo agrícola en Chañar Ladeado", zona: "Caseros, Santa Fe", superficieUtilHa: 172, precio: 12, unidad: "qq soja/ha", contrato: "Accidental por cosecha", plazo: "1 cosecha", dobleCultivo: "Sí", disponible: "01/05/2027", consulta: "pendiente" },
  { publicado: "18/10/2026", zonaAproximada: "Zona rural al norte de Arteaga", ubicacionExacta: "Ruta provincial 92, acceso por camino 7", acceso: "Tierra, 9 km a ruta asfaltada", infraestructura: "Sin mejoras", lotes: [{ nombre: "1", superficieHa: 55, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 70 }, { nombre: "2", superficieHa: 40, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 68 }], consultaEnviada: null, contacto: null, id: "a2", titulo: "Lotes agrícolas en Arteaga", zona: "Caseros, Santa Fe", superficieUtilHa: 95, precio: 320, unidad: "USD/ha", contrato: "Accidental por cosecha", plazo: "2 cosechas", dobleCultivo: "No", disponible: "01/11/2026", consulta: null },
  { publicado: "02/10/2026", zonaAproximada: "Zona rural al este de Bigand", ubicacionExacta: "Camino a Bombal, km 5", acceso: "Mejorado, 2 km a ruta asfaltada", infraestructura: "Aguada", lotes: [{ nombre: "Norte", superficieHa: 80, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 72 }, { nombre: "Sur", superficieHa: 60, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 69 }], consultaEnviada: "05/10/2026", contacto: "Raúl Benítez · raul.benitez@ejemplo.com · +54 3464 555-0187", id: "a3", titulo: "Fracción en Bigand", zona: "Caseros, Santa Fe", superficieUtilHa: 140, precio: 10, unidad: "qq soja/ha", contrato: "Accidental por cosecha", plazo: "1 cosecha", dobleCultivo: "Sí", disponible: "15/04/2027", consulta: "aceptada" },
  { publicado: "09/10/2026", zonaAproximada: "Zona rural al sur de Los Molinos", ubicacionExacta: "Camino vecinal 3, km 1,5", acceso: "Ripio, 6 km a ruta asfaltada", infraestructura: "Casa, galpón, manga", lotes: [{ nombre: "1", superficieHa: 70, aptitud: "Agrícola", antecesor: "Soja", indiceProductividad: 71 }, { nombre: "2", superficieHa: 90, aptitud: "Agrícola", antecesor: "Maíz", indiceProductividad: 73 }], consultaEnviada: null, contacto: null, id: "a4", titulo: "Campo mixto en Los Molinos", zona: "Caseros, Santa Fe", superficieUtilHa: 160, precio: 11, unidad: "qq soja/ha", contrato: "Arrendamiento", plazo: "3 cosechas", dobleCultivo: "Sí", disponible: "01/06/2027", consulta: null },
];


export const ESCENARIOS_DEMO: Escenario[] = [
  { id: "es1", campaniaId: "c1", prediccionId: "pr1", nombre: "Precio bajo", cambios: { precio: 270 } },
  { id: "es2", campaniaId: "c1", prediccionId: "pr3", nombre: "Densidad alta", cambios: { densidad: 360000 } },
  { id: "es3", campaniaId: "c2", prediccionId: "pr5", nombre: "Precio de cosecha", cambios: { precio: 160 } },
];

export const APLICACIONES_DEMO: Aplicacion[] = [
  { planificacionId: "p3", insumo: "Atrazina 90 %", fecha: "20/09/2026", dosis: "1,5 kg/ha", costoUsdHa: 9 },
  { planificacionId: "p3", insumo: "Urea", fecha: "15/10/2026", dosis: "150 kg/ha", costoUsdHa: 98 },
  { planificacionId: "p5", insumo: "Fosfato diamónico", fecha: "05/06/2026", dosis: "80 kg/ha", costoUsdHa: 62 },
];

export const OBSERVACIONES_DEMO: Observacion[] = [
  { planificacionId: "p3", fecha: "16/10/2026", tipo: "Lluvia", valor: "12 mm" },
  { planificacionId: "p5", fecha: "05/10/2026", tipo: "Etapa", valor: "Antesis" },
];

export const AMBIENTES_DEMO: Ambiente[] = [
  { id: "am1", loteId: "l1", nombre: "Loma", superficieHa: 22, contorno: CONTORNOS_AMBIENTES.loma },
  { id: "am2", loteId: "l1", nombre: "Bajo", superficieHa: 21, contorno: CONTORNOS_AMBIENTES.bajo },
];

export const ANALISIS_DEMO: AnalisisSuelo[] = [
  { loteId: "l1", fecha: "15/08/2026", laboratorio: "Laboratorio de ejemplo", horizontes: [{ profundidad: "0-20", ph: 6.1, materiaOrganica: 3.4, fosforo: null }, { profundidad: "20-40", ph: 6.4, materiaOrganica: 2.1, fosforo: null }] },
];

export const MIS_AVISOS_DEMO: MiAviso[] = [
  { id: "m1", establecimientoId: "e3", titulo: "El Tala · 170 ha agrícolas", estado: "Publicado", publicado: "10/10/2026", condiciones: { precio: "11", unidad: "qq soja/ha", formaPago: "50 % a la firma y 50 % a cosecha", contrato: "Accidental por cosecha", plazoCosechas: "1", disponible: "2027-05-01", acceso: "Ripio", kmAsfalto: "5", infraestructura: "Aguada", dobleCultivo: true, restricciones: "" } },
  { id: "m2", establecimientoId: null, titulo: "La Querencia · 90 ha", estado: "Borrador", publicado: null, condiciones: { precio: "300", unidad: "USD/ha", formaPago: "50 % a la firma y 50 % a cosecha", contrato: "Accidental por cosecha", plazoCosechas: "1", disponible: "2027-06-01", acceso: "Ripio", kmAsfalto: "5", infraestructura: "Aguada", dobleCultivo: true, restricciones: "" } },
];

export const CONSULTAS_DEMO: ConsultaRecibida[] = [
  { id: "q1", avisoId: "m1", fecha: "20/10/2026", mensaje: "¿Admiten doble cultivo trigo y soja de segunda? Me interesa para la campaña 2027/28.", estado: "pendiente", interesado: "Pablo Ríos · pablo.rios@ejemplo.com · +54 341 555-0170" },
  { id: "q2", avisoId: "m1", fecha: "12/10/2026", mensaje: "Quisiera coordinar una visita al campo.", estado: "aceptada", interesado: "Laura Quiroga · laura.quiroga@ejemplo.com · +54 3465 555-0123" },
];

export const CANDIDATOS_DEMO: CandidatoAlquiler[] = [
  { campaniaId: "c1", avisoId: "a1", nombre: "Campo agrícola en Chañar Ladeado", margenTotal: 27698, margenHa: 161, lotesEnRiesgo: 2, lotes: 3, fecha: "21/10/2026" },
];
