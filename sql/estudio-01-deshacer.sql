-- El Estudio de La Curaduría · deshacer 01
-- Borra la tabla public.estudio_campanas CON TODAS LAS CAMPAÑAS que tenga adentro, y su función.
-- No toca nada más. Antes de correrlo, si hay campañas que importan, expórtalas:
--   select * from public.estudio_campanas;   (y descarga el resultado como CSV)

drop table if exists public.estudio_campanas;
drop function if exists public.estudio_tocar_actualizada();
