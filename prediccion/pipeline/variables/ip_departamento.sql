-- Índice de Productividad por departamento, ponderado por superficie (tarea A-10, RN24).
--
-- Para cada departamento: promedio del IP de las unidades de carta_suelo que lo
-- intersecan, ponderado por el área de cada intersección (en m², sobre geography).
-- Las unidades sin IP no entran al promedio. Los departamentos sin cobertura quedan
-- con indice_productividad nulo (nunca en cero).
--
-- cobertura_cartas_pct = área cubierta por unidades con IP / área del departamento.
-- Solo toca indice_productividad y cobertura_cartas_pct: el resto de suelo_departamento
-- lo carga el frente B (SoilGrids).
--
-- Se corre con: python -m pipeline.variables.ip_departamento

with interseccion as (
  select
    d.id as departamento_id,
    c.indice_productividad as ip,
    st_area(st_intersection(d.contorno, c.contorno)::geography) as area_m2
  from public.departamento d
  join public.carta_suelo c
    on c.contorno && d.contorno
   and st_intersects(c.contorno, d.contorno)
  where c.indice_productividad is not null
), por_departamento as (
  select
    departamento_id,
    sum(ip * area_m2) / nullif(sum(area_m2), 0) as ip,
    sum(area_m2) as area_cubierta_m2
  from interseccion
  group by departamento_id
), todos as (
  select
    d.id as departamento_id,
    round(p.ip::numeric, 2) as ip,
    -- Puede pasar apenas de 100 si hay polígonos superpuestos en la carta.
    round(least(100, 100 * coalesce(p.area_cubierta_m2, 0) / st_area(d.contorno::geography))::numeric, 2) as cobertura
  from public.departamento d
  left join por_departamento p on p.departamento_id = d.id
)
insert into limpio.suelo_departamento (departamento_id, indice_productividad, cobertura_cartas_pct)
select departamento_id, ip, cobertura from todos
on conflict (departamento_id) do update set
  indice_productividad = excluded.indice_productividad,
  cobertura_cartas_pct = excluded.cobertura_cartas_pct;
