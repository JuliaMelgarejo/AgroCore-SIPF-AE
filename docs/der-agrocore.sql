-- AgroCore SIPF-AE · DDL normalizado (MySQL) + consultas de ejemplo
-- Validado en MariaDB 10.11 sobre tablas vacías (solo sintaxis y nombres).

-- AgroCore · modelo relacional normalizado (3FN), sintaxis MySQL/MariaDB
-- Generado a partir del DER de docs/der-agrocore.drawio
create database if not exists agrocore;
use agrocore;

-- entidad
CREATE TABLE PLAN(
  idPlan int not null auto_increment,
  nombre varchar(255) null,
  precioMensualUsd decimal(14,4) null,
  limiteCampaniasActivas int null,
  limiteAltasPorCiclo int null,
  limiteEscenariosPorCampania int null,
  maxUsuarios int null,
  periodoFacturacion varchar(255) null,
  PRIMARY KEY (idPlan)
);

-- entidad
CREATE TABLE CUENTA(
  idCuenta int not null auto_increment,
  estado varchar(255) null,
  fechaAlta date null,
  prediccionRapidaUsada boolean null,
  altasCicloActual int null,
  idPlan int not null,
  PRIMARY KEY (idCuenta),
  foreign key (idPlan) references PLAN(idPlan)
);

-- entidad
CREATE TABLE USUARIO(
  idUsuario int not null auto_increment,
  nombre varchar(255) null,
  apellido varchar(255) null,
  cuit varchar(255) null,
  email varchar(255) null,
  password varchar(255) null,
  telefono varchar(255) null,
  rol varchar(255) null,
  estado varchar(255) null,
  fechaAceptacionTyC date null,
  tokenRestablecimiento varchar(255) null,
  vencimientoToken date null,
  idCuenta int not null,
  PRIMARY KEY (idUsuario),
  foreign key (idCuenta) references CUENTA(idCuenta)
);

-- entidad
CREATE TABLE SESION(
  idSesion int not null auto_increment,
  fechaInicio date null,
  ultimaActividad date null,
  estado varchar(255) null,
  idUsuario int not null,
  PRIMARY KEY (idSesion),
  foreign key (idUsuario) references USUARIO(idUsuario)
);

-- entidad
CREATE TABLE SUSCRIPCION(
  idSuscripcion int not null auto_increment,
  estado varchar(255) null,
  fechaInicio date null,
  fechaFinPeriodo date null,
  renovacionAutomatica boolean null,
  fechaBaja date null,
  idCuenta int not null,
  idPlan int not null,
  idPlanProximo int null,
  PRIMARY KEY (idSuscripcion),
  foreign key (idCuenta) references CUENTA(idCuenta),
  foreign key (idPlan) references PLAN(idPlan),
  foreign key (idPlanProximo) references PLAN(idPlan)
);

-- entidad
CREATE TABLE PAGO(
  idPago int not null auto_increment,
  monto decimal(14,4) null,
  fecha date null,
  estado varchar(255) null,
  referencia varchar(255) null,
  idSuscripcion int not null,
  PRIMARY KEY (idPago),
  foreign key (idSuscripcion) references SUSCRIPCION(idSuscripcion)
);

-- entidad
CREATE TABLE CREDENCIAL_API(
  idCredencial int not null auto_increment,
  nombre varchar(255) null,
  prefijo varchar(255) null,
  hashClave varchar(255) null,
  fechaAlta date null,
  estado varchar(255) null,
  ultimoUso date null,
  idCuenta int not null,
  PRIMARY KEY (idCredencial),
  foreign key (idCuenta) references CUENTA(idCuenta)
);

-- entidad
CREATE TABLE PROVINCIA(
  idProvincia int not null auto_increment,
  nombre varchar(255) null,
  PRIMARY KEY (idProvincia)
);

-- entidad
CREATE TABLE DEPARTAMENTO(
  idDepartamento int not null auto_increment,
  nombre varchar(255) null,
  idProvincia int not null,
  PRIMARY KEY (idDepartamento),
  foreign key (idProvincia) references PROVINCIA(idProvincia)
);

-- entidad
CREATE TABLE LOCALIDAD(
  idLocalidad int not null auto_increment,
  nombre varchar(255) null,
  codigoPostal varchar(255) null,
  idDepartamento int not null,
  PRIMARY KEY (idLocalidad),
  foreign key (idDepartamento) references DEPARTAMENTO(idDepartamento)
);

-- entidad
CREATE TABLE ESTABLECIMIENTO(
  idEstablecimiento int not null auto_increment,
  nombre varchar(255) null,
  contorno polygon null,
  superficieAgricolaUtilHa decimal(14,4) null,
  esCandidato boolean null,
  idCuenta int not null,
  idLocalidad int not null,
  PRIMARY KEY (idEstablecimiento),
  foreign key (idCuenta) references CUENTA(idCuenta),
  foreign key (idLocalidad) references LOCALIDAD(idLocalidad)
);

-- entidad
CREATE TABLE CELDA_CLIMATICA(
  idCelda int not null auto_increment,
  latitud decimal(14,4) null,
  longitud decimal(14,4) null,
  PRIMARY KEY (idCelda)
);

-- entidad
CREATE TABLE LOTE(
  idLote int not null auto_increment,
  nombre varchar(255) null,
  contorno polygon null,
  aptitud varchar(255) null,
  indiceProductividad decimal(14,4) null,
  origenIndiceProductividad varchar(255) null,
  latitud decimal(14,4) null,
  longitud decimal(14,4) null,
  idEstablecimiento int not null,
  idCelda int not null,
  PRIMARY KEY (idLote),
  foreign key (idEstablecimiento) references ESTABLECIMIENTO(idEstablecimiento),
  foreign key (idCelda) references CELDA_CLIMATICA(idCelda)
);

-- entidad
CREATE TABLE AMBIENTE(
  idAmbiente int not null auto_increment,
  nombre varchar(255) null,
  contorno polygon null,
  potencial varchar(255) null,
  idLote int not null,
  PRIMARY KEY (idAmbiente),
  foreign key (idLote) references LOTE(idLote)
);

-- entidad
CREATE TABLE ANALISIS_SUELO(
  idAnalisis int not null auto_increment,
  fecha date null,
  procedencia varchar(255) null,
  idLote int not null,
  PRIMARY KEY (idAnalisis),
  foreign key (idLote) references LOTE(idLote)
);

-- entidad débil
CREATE TABLE HORIZONTE_SUELO(
  idAnalisis int not null,
  numHorizonte int not null,
  profundidadDesdeCm decimal(14,4) null,
  profundidadHastaCm decimal(14,4) null,
  ph decimal(14,4) null,
  materiaOrganicaPct decimal(14,4) null,
  densidadAparente decimal(14,4) null,
  arcillaPct decimal(14,4) null,
  arenaPct decimal(14,4) null,
  capacidadRetencionMm decimal(14,4) null,
  PRIMARY KEY (idAnalisis, numHorizonte),
  foreign key (idAnalisis) references ANALISIS_SUELO(idAnalisis)
);

-- entidad
CREATE TABLE CARTA_SUELO(
  idUnidad int not null auto_increment,
  serie varchar(255) null,
  indiceProductividad decimal(14,4) null,
  capacidadUso varchar(255) null,
  contorno polygon null,
  PRIMARY KEY (idUnidad)
);

-- entidad
CREATE TABLE ESPECIE(
  idEspecie int not null auto_increment,
  nombre varchar(255) null,
  familia varchar(255) null,
  temperaturaBase decimal(14,4) null,
  humedadBasePct decimal(14,4) null,
  PRIMARY KEY (idEspecie)
);

-- entidad
CREATE TABLE CULTIVAR(
  idCultivar int not null auto_increment,
  nombre varchar(255) null,
  numeroRegistro varchar(255) null,
  condicionGenetica varchar(255) null,
  ciclo varchar(255) null,
  composicionGrano varchar(255) null,
  estresTermico varchar(255) null,
  idEspecie int not null,
  PRIMARY KEY (idCultivar),
  foreign key (idEspecie) references ESPECIE(idEspecie)
);

-- entidad
CREATE TABLE FUENTE_DATO(
  idFuente int not null auto_increment,
  nombre varchar(255) null,
  ultimaActualizacion date null,
  estado varchar(255) null,
  PRIMARY KEY (idFuente)
);

-- entidad
CREATE TABLE ENSAYO(
  idEnsayo int not null auto_increment,
  cicloAgricola varchar(255) null,
  rendimientoKgHa decimal(14,4) null,
  idCultivar int not null,
  idLocalidad int not null,
  idFuente int not null,
  PRIMARY KEY (idEnsayo),
  foreign key (idCultivar) references CULTIVAR(idCultivar),
  foreign key (idLocalidad) references LOCALIDAD(idLocalidad),
  foreign key (idFuente) references FUENTE_DATO(idFuente)
);

-- entidad
CREATE TABLE CAMPANIA(
  idCampania int not null auto_increment,
  nombre varchar(255) null,
  cicloAgricola varchar(255) null,
  estado varchar(255) null,
  fechaAlta date null,
  fechaCierre date null,
  idCuenta int not null,
  idEspecie int not null,
  PRIMARY KEY (idCampania),
  foreign key (idCuenta) references CUENTA(idCuenta),
  foreign key (idEspecie) references ESPECIE(idEspecie)
);

-- entidad
CREATE TABLE INSUMO(
  idInsumo int not null auto_increment,
  nombre varchar(255) null,
  tipo varchar(255) null,
  unidad varchar(255) null,
  PRIMARY KEY (idInsumo)
);

-- agregación (vínculo ternario)
CREATE TABLE PLANIFICACION(
  idCampania int not null,
  idLote int not null,
  idCultivar int not null,
  fechaSiembra date null,
  densidadSiembra decimal(14,4) null,
  superficieSembradaHa decimal(14,4) null,
  antecesor varchar(255) null,
  estadoSiembra varchar(255) null,
  version int null,
  fechaModificacion date null,
  PRIMARY KEY (idCampania, idLote),
  foreign key (idCampania) references CAMPANIA(idCampania),
  foreign key (idLote) references LOTE(idLote),
  foreign key (idCultivar) references CULTIVAR(idCultivar)
);

-- entidad
CREATE TABLE SUPUESTO_ECONOMICO(
  idSupuesto int not null auto_increment,
  precioVentaUsdT decimal(14,4) null,
  origenPrecio varchar(255) null,
  gastosComercializacionPct decimal(14,4) null,
  gastosComercializacionUsdT decimal(14,4) null,
  costosDirectosUsdHa decimal(14,4) null,
  costoAlquilerUsdHa decimal(14,4) null,
  precioAlquilerQqHa decimal(14,4) null,
  precioConversionUsdT decimal(14,4) null,
  fuenteConversion varchar(255) null,
  fechaReferencias date null,
  idCampania int not null,
  idLote int not null,
  PRIMARY KEY (idSupuesto),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote)
);

-- entidad
CREATE TABLE COSECHA(
  idCosecha int not null auto_increment,
  fecha date null,
  superficieCosechadaHa decimal(14,4) null,
  rendimientoKgHa decimal(14,4) null,
  humedadPct decimal(14,4) null,
  adversidades varchar(255) null,
  esFinal boolean null,
  idCampania int not null,
  idLote int not null,
  PRIMARY KEY (idCosecha),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote)
);

-- entidad
CREATE TABLE MODELO(
  idModelo int not null auto_increment,
  version varchar(255) null,
  estado varchar(255) null,
  ambito varchar(255) null,
  `precision` decimal(14,4) null,
  limitaciones varchar(255) null,
  idEspecie int not null,
  PRIMARY KEY (idModelo),
  foreign key (idEspecie) references ESPECIE(idEspecie)
);

-- entidad
CREATE TABLE EVALUACION_MODELO(
  idEvaluacion int not null auto_increment,
  fecha date null,
  metricas varchar(255) null,
  poblacion varchar(255) null,
  periodo varchar(255) null,
  `precision` decimal(14,4) null,
  idModelo int not null,
  PRIMARY KEY (idEvaluacion),
  foreign key (idModelo) references MODELO(idModelo)
);

-- entidad
CREATE TABLE PREDICCION(
  idPrediccion int not null auto_increment,
  nombre varchar(255) null,
  fecha date null,
  entradas varchar(255) null,
  rendimientoP10 decimal(14,4) null,
  rendimientoP50 decimal(14,4) null,
  rendimientoP90 decimal(14,4) null,
  moneda varchar(255) null,
  superficieHa decimal(14,4) null,
  idCampania int not null,
  idLote int not null,
  idModelo int not null,
  PRIMARY KEY (idPrediccion),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote),
  foreign key (idModelo) references MODELO(idModelo)
);

-- entidad
CREATE TABLE ESCENARIO_SIMULADO(
  idEscenario int not null auto_increment,
  nombre varchar(255) null,
  parametros varchar(255) null,
  rendimientoP10 decimal(14,4) null,
  rendimientoP50 decimal(14,4) null,
  rendimientoP90 decimal(14,4) null,
  fechaActualizacion date null,
  idPrediccion int not null,
  PRIMARY KEY (idEscenario),
  foreign key (idPrediccion) references PREDICCION(idPrediccion)
);

-- entidad
CREATE TABLE SEGUIMIENTO(
  idSeguimiento int not null auto_increment,
  etapaFenologica varchar(255) null,
  fechaProximaEtapa date null,
  lluviaAcumuladaMm decimal(14,4) null,
  lluviaNormalMm decimal(14,4) null,
  rendimientoReestimadoP50 decimal(14,4) null,
  fechaActualizacion date null,
  idCampania int not null,
  idLote int not null,
  PRIMARY KEY (idSeguimiento),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote)
);

-- entidad
CREATE TABLE ALERTA(
  idAlerta int not null auto_increment,
  tipo varchar(255) null,
  mensaje varchar(255) null,
  fecha date null,
  estado varchar(255) null,
  idSeguimiento int not null,
  PRIMARY KEY (idAlerta),
  foreign key (idSeguimiento) references SEGUIMIENTO(idSeguimiento)
);

-- entidad
CREATE TABLE OBSERVACION_CAMPO(
  idObservacion int not null auto_increment,
  tipo varchar(255) null,
  fecha date null,
  valor decimal(14,4) null,
  etapa varchar(255) null,
  idCampania int not null,
  idLote int not null,
  PRIMARY KEY (idObservacion),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote)
);

-- entidad
CREATE TABLE RECOMENDACION_EXTERNA(
  idRecomendacion int not null auto_increment,
  fuente varchar(255) null,
  fecha date null,
  rendimientoEsperado decimal(14,4) null,
  unidad varchar(255) null,
  datosOriginales varchar(255) null,
  idCampania int not null,
  idLote int not null,
  PRIMARY KEY (idRecomendacion),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote)
);

-- entidad débil
CREATE TABLE REGISTRO_CLIMATICO(
  idCelda int not null,
  fecha date not null,
  temperaturaMax decimal(14,4) null,
  temperaturaMin decimal(14,4) null,
  precipitacionMm decimal(14,4) null,
  humedadRelativa decimal(14,4) null,
  radiacionSolar decimal(14,4) null,
  velocidadViento decimal(14,4) null,
  idFuente int not null,
  PRIMARY KEY (idCelda, fecha),
  foreign key (idCelda) references CELDA_CLIMATICA(idCelda),
  foreign key (idFuente) references FUENTE_DATO(idFuente)
);

-- entidad
CREATE TABLE PRECIO_REFERENCIA(
  idPrecio int not null auto_increment,
  fecha date null,
  tipo varchar(255) null,
  posicion varchar(255) null,
  precioUsdT decimal(14,4) null,
  idFuente int not null,
  PRIMARY KEY (idPrecio),
  foreign key (idFuente) references FUENTE_DATO(idFuente)
);

-- entidad
CREATE TABLE AVISO_ALQUILER(
  idAviso int not null auto_increment,
  precio decimal(14,4) null,
  unidadPrecio varchar(255) null,
  formaPago varchar(255) null,
  tipoContrato varchar(255) null,
  plazoCosechas int null,
  dobleCultivoPermitido boolean null,
  restricciones varchar(255) null,
  disponibleDesde date null,
  estado varchar(255) null,
  declaracionTitularidad boolean null,
  fechaPublicacion date null,
  acceso varchar(255) null,
  kmRutaAsfaltada decimal(14,4) null,
  infraestructura varchar(255) null,
  idUsuario int not null,
  idEstablecimiento int not null,
  PRIMARY KEY (idAviso),
  foreign key (idUsuario) references USUARIO(idUsuario),
  foreign key (idEstablecimiento) references ESTABLECIMIENTO(idEstablecimiento)
);

-- entidad
CREATE TABLE CONSULTA_CONTACTO(
  idConsulta int not null auto_increment,
  mensaje varchar(255) null,
  fecha date null,
  estado varchar(255) null,
  fechaRespuesta date null,
  idAviso int not null,
  idUsuario int not null,
  PRIMARY KEY (idConsulta),
  foreign key (idAviso) references AVISO_ALQUILER(idAviso),
  foreign key (idUsuario) references USUARIO(idUsuario)
);

-- entidad débil
CREATE TABLE RENDIMIENTO_DEPARTAMENTAL(
  idEspecie int not null,
  idDepartamento int not null,
  cicloAgricola varchar(255) not null,
  superficieSembradaHa decimal(14,4) null,
  superficieCosechadaHa decimal(14,4) null,
  produccionT decimal(14,4) null,
  rendimientoKgHa decimal(14,4) null,
  idFuente int not null,
  PRIMARY KEY (idEspecie, idDepartamento, cicloAgricola),
  foreign key (idDepartamento) references DEPARTAMENTO(idDepartamento),
  foreign key (idEspecie) references ESPECIE(idEspecie),
  foreign key (idFuente) references FUENTE_DATO(idFuente)
);

-- entidad débil
CREATE TABLE SUELO_DEPARTAMENTO(
  idDepartamento int not null,
  arcillaPct decimal(14,4) null,
  arenaPct decimal(14,4) null,
  materiaOrganicaPct decimal(14,4) null,
  ph decimal(14,4) null,
  PRIMARY KEY (idDepartamento),
  foreign key (idDepartamento) references DEPARTAMENTO(idDepartamento)
);

-- atributo multivaluado de PLAN
CREATE TABLE PLAN_PRESTACION(
  idPlan int not null,
  prestacion varchar(255) not null,
  PRIMARY KEY (idPlan, prestacion),
  foreign key (idPlan) references PLAN(idPlan)
);

-- atributo multivaluado de PLAN
CREATE TABLE PLAN_FORMATO_HABILITADO(
  idPlan int not null,
  formatoHabilitado varchar(255) not null,
  PRIMARY KEY (idPlan, formatoHabilitado),
  foreign key (idPlan) references PLAN(idPlan)
);

-- vínculo N a M
CREATE TABLE LOTE_CARTA_SUELO(
  idLote int not null,
  idUnidad int not null,
  PRIMARY KEY (idLote, idUnidad),
  foreign key (idLote) references LOTE(idLote),
  foreign key (idUnidad) references CARTA_SUELO(idUnidad)
);

-- vínculo N a M
CREATE TABLE CAMPANIA_ESTABLECIMIENTO(
  idCampania int not null,
  idEstablecimiento int not null,
  PRIMARY KEY (idCampania, idEstablecimiento),
  foreign key (idCampania) references CAMPANIA(idCampania),
  foreign key (idEstablecimiento) references ESTABLECIMIENTO(idEstablecimiento)
);

-- vínculo N a M
CREATE TABLE PLANIFICACION_INSUMO(
  idCampania int not null,
  idLote int not null,
  idInsumo int not null,
  fecha date not null,
  dosis decimal(14,4) null,
  unidad varchar(255) null,
  costoUsdHa decimal(14,4) null,
  PRIMARY KEY (idCampania, idLote, idInsumo, fecha),
  foreign key (idCampania, idLote) references PLANIFICACION(idCampania, idLote),
  foreign key (idInsumo) references INSUMO(idInsumo)
);

-- ============ CONSULTAS ============
use agrocore;
-- 1. Cuentas que llegaron al tope de campañas activas de su plan (RN03)
select c.idCuenta, p.nombre as plan,
       count(ca.idCampania) as activas,
       p.limiteCampaniasActivas
from CUENTA c
inner join PLAN p on p.idPlan = c.idPlan
inner join CAMPANIA ca on ca.idCuenta = c.idCuenta
where ca.estado in ('En planificación', 'En curso')
  and p.limiteCampaniasActivas is not null
group by c.idCuenta, p.nombre, p.limiteCampaniasActivas
having count(ca.idCampania) >= p.limiteCampaniasActivas;

-- 2. Cobrado por plan y por mes
select p.nombre as plan,
       date_format(pa.fecha, '%Y-%m') as mes,
       sum(pa.monto) as totalUsd, count(*) as pagos
from PAGO pa
inner join SUSCRIPCION s on s.idSuscripcion = pa.idSuscripcion
inner join PLAN p on p.idPlan = s.idPlan
group by p.nombre, date_format(pa.fecha, '%Y-%m')
order by mes desc, totalUsd desc;

-- 3. Prestaciones de cada plan en una sola línea (tabla multivaluada)
select p.nombre,
       group_concat(pp.prestacion order by pp.prestacion separator ', ') as prestaciones
from PLAN p
left join PLAN_PRESTACION pp on pp.idPlan = p.idPlan
group by p.idPlan, p.nombre;

-- 4. Establecimientos con su ubicación completa y cantidad de lotes
select e.nombre as establecimiento,
       concat_ws(', ', l.nombre, d.nombre, pr.nombre) as ubicacion,
       count(lo.idLote) as lotes
from ESTABLECIMIENTO e
inner join LOCALIDAD l on l.idLocalidad = e.idLocalidad
inner join DEPARTAMENTO d on d.idDepartamento = l.idDepartamento
inner join PROVINCIA pr on pr.idProvincia = d.idProvincia
left join LOTE lo on lo.idEstablecimiento = e.idEstablecimiento
group by e.idEstablecimiento, e.nombre, l.nombre, d.nombre, pr.nombre;

-- 5. Lotes sin ningún análisis de suelo cargado
select e.nombre as establecimiento, lo.nombre as lote
from LOTE lo
inner join ESTABLECIMIENTO e on e.idEstablecimiento = lo.idEstablecimiento
left join ANALISIS_SUELO a on a.idLote = lo.idLote
where a.idAnalisis is null;

-- 6. Arcilla promedio de 0 a 20 cm del último análisis de cada lote
with ultimo as (
  select idLote, max(fecha) as fecha
  from ANALISIS_SUELO
  group by idLote)
select a.idLote, avg(h.arcillaPct) as arcillaPct
from ANALISIS_SUELO a
inner join ultimo u on u.idLote = a.idLote and u.fecha = a.fecha
inner join HORIZONTE_SUELO h on h.idAnalisis = a.idAnalisis
where h.profundidadDesdeCm < 20
group by a.idLote;

-- 7. Rendimiento promedio a humedad base por especie y ciclo (RN17)
select es.nombre as especie, ca.cicloAgricola,
       avg(co.rendimientoKgHa * (100 - co.humedadPct)
           / (100 - es.humedadBasePct)) as rindeBaseKgHa
from COSECHA co
inner join PLANIFICACION pl on pl.idCampania = co.idCampania
                           and pl.idLote = co.idLote
inner join CAMPANIA ca on ca.idCampania = pl.idCampania
inner join ESPECIE es on es.idEspecie = ca.idEspecie
where co.esFinal = true
group by es.nombre, ca.cicloAgricola
order by ca.cicloAgricola, especie;

-- 8. Costo de insumos por lote de una campaña (agregación PLANIFICACION)
set @idCampania = 1;
select lo.nombre as lote, cu.nombre as cultivar,
       ifnull(sum(pi.costoUsdHa), 0) as insumosUsdHa
from PLANIFICACION pl
inner join LOTE lo on lo.idLote = pl.idLote
inner join CULTIVAR cu on cu.idCultivar = pl.idCultivar
left join PLANIFICACION_INSUMO pi on pi.idCampania = pl.idCampania
                                 and pi.idLote = pl.idLote
where pl.idCampania = @idCampania
group by lo.nombre, cu.nombre;

-- 9. Lotes de campañas en curso que todavía no tienen cosecha
select ca.nombre as campania, lo.nombre as lote, pl.fechaSiembra
from PLANIFICACION pl
inner join CAMPANIA ca on ca.idCampania = pl.idCampania
inner join LOTE lo on lo.idLote = pl.idLote
where ca.estado = 'En curso'
  and not exists (select 1 from COSECHA co
                  where co.idCampania = pl.idCampania
                    and co.idLote = pl.idLote)
order by pl.fechaSiembra;

-- 10. Margen bruto P50 de cada predicción (RN14, atributo derivado)
select pr.idPrediccion, pr.rendimientoP50,
       (pr.rendimientoP50 / 1000) * s.precioVentaUsdT
       - ((pr.rendimientoP50 / 1000) * s.precioVentaUsdT
          * s.gastosComercializacionPct / 100
          + (pr.rendimientoP50 / 1000) * s.gastosComercializacionUsdT)
       - s.costosDirectosUsdHa - s.costoAlquilerUsdHa as margenBrutoUsdHa
from PREDICCION pr
inner join SUPUESTO_ECONOMICO s on s.idCampania = pr.idCampania
                               and s.idLote = pr.idLote;

-- 11. Rinde de indiferencia por lote (RN15, atributo derivado)
select s.idCampania, s.idLote,
       (s.costosDirectosUsdHa + s.costoAlquilerUsdHa)
       / (s.precioVentaUsdT * (1 - s.gastosComercializacionPct / 100)
          - s.gastosComercializacionUsdT) * 1000 as rindeIndiferenciaKgHa
from SUPUESTO_ECONOMICO s;

-- 12. Alertas de los últimos @dias días por cuenta y tipo
set @dias = 7;
select ca.idCuenta, a.tipo, count(a.idAlerta) as alertas
from ALERTA a
inner join SEGUIMIENTO sg on sg.idSeguimiento = a.idSeguimiento
inner join CAMPANIA ca on ca.idCampania = sg.idCampania
where a.fecha >= curdate() - interval @dias day
group by ca.idCuenta, a.tipo;

-- 13. Lluvia acumulada desde la siembra en cada lote
select pl.idCampania, pl.idLote,
       sum(rc.precipitacionMm) as lluviaAcumuladaMm
from PLANIFICACION pl
inner join LOTE lo on lo.idLote = pl.idLote
inner join REGISTRO_CLIMATICO rc on rc.idCelda = lo.idCelda
where rc.fecha between pl.fechaSiembra and curdate()
group by pl.idCampania, pl.idLote;

-- 14. Último precio de referencia de cada tipo (subconsulta)
select p.tipo, p.posicion, p.precioUsdT, p.fecha
from PRECIO_REFERENCIA p
where p.fecha = (select max(p2.fecha)
                 from PRECIO_REFERENCIA p2
                 where p2.tipo = p.tipo);

-- 15. Fuentes que no se actualizan hace más de @dias días
set @dias = 7;
select f.nombre, f.ultimaActualizacion,
       datediff(curdate(), f.ultimaActualizacion) as diasSinActualizar
from FUENTE_DATO f
where datediff(curdate(), f.ultimaActualizacion) > @dias;

-- 16. Avisos publicados por provincia y consultas recibidas
select pr.nombre as provincia,
       count(distinct av.idAviso) as avisos,
       count(cc.idConsulta) as consultas
from AVISO_ALQUILER av
inner join ESTABLECIMIENTO e on e.idEstablecimiento = av.idEstablecimiento
inner join LOCALIDAD l on l.idLocalidad = e.idLocalidad
inner join DEPARTAMENTO d on d.idDepartamento = l.idDepartamento
inner join PROVINCIA pr on pr.idProvincia = d.idProvincia
left join CONSULTA_CONTACTO cc on cc.idAviso = av.idAviso
where av.estado = 'Publicado'
group by pr.nombre
order by avisos desc;

-- 17. Consultas pendientes, de la más vieja a la más nueva
select av.idAviso, concat(u.apellido, ', ', u.nombre) as interesado,
       cc.fecha, datediff(curdate(), cc.fecha) as diasEsperando
from CONSULTA_CONTACTO cc
inner join AVISO_ALQUILER av on av.idAviso = cc.idAviso
inner join USUARIO u on u.idUsuario = cc.idUsuario
where cc.estado = 'pendiente'
order by cc.fecha;

-- 18. Dataset de entrenamiento como vista (no es tabla: es derivado)
CREATE VIEW DATASET_ENTRENAMIENTO as
select rd.idDepartamento, rd.idEspecie, rd.cicloAgricola,
       rd.rendimientoKgHa,
       sd.arcillaPct, sd.arenaPct, sd.materiaOrganicaPct, sd.ph,
       (select avg(r5.rendimientoKgHa)
        from RENDIMIENTO_DEPARTAMENTAL r5
        where r5.idDepartamento = rd.idDepartamento
          and r5.idEspecie = rd.idEspecie
          and left(r5.cicloAgricola, 4)
              between left(rd.cicloAgricola, 4) - 5
                  and left(rd.cicloAgricola, 4) - 1) as rindeTendencia5a
from RENDIMIENTO_DEPARTAMENTAL rd
left join SUELO_DEPARTAMENTO sd on sd.idDepartamento = rd.idDepartamento
where rd.rendimientoKgHa is not null;

-- 19. Departamentos con menos de @minimo campañas de datos por especie
set @minimo = 10;
select d.nombre as departamento, es.nombre as especie,
       count(*) as campanias
from RENDIMIENTO_DEPARTAMENTAL rd
inner join DEPARTAMENTO d on d.idDepartamento = rd.idDepartamento
inner join ESPECIE es on es.idEspecie = rd.idEspecie
group by d.nombre, es.nombre
having count(*) < @minimo;
