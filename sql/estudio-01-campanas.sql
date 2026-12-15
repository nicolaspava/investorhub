-- El Estudio de La Curaduría · 01 · campañas
-- Qué hace: crea UNA tabla nueva, public.estudio_campanas, donde cada persona guarda sus campañas.
-- Qué NO hace: no toca ninguna tabla existente, ni el esquema app, ni los usuarios.
-- Quién puede ver qué: cada persona solo ve, crea, edita y borra SUS campañas (seguridad por fila).
-- Cómo correrlo: Supabase → SQL Editor → pegar todo → Run. Se puede correr dos veces sin dañar nada.
-- Cómo deshacerlo: sql/estudio-01-deshacer.sql

create table if not exists public.estudio_campanas (
  id          uuid primary key default gen_random_uuid(),
  usuario     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nombre      text not null check (char_length(nombre) between 1 and 160),
  -- Todo el contenido de la campaña (objetivo, materiales, contactos, resultados) en un solo documento.
  -- Así el panel puede crecer sin migraciones mientras se define el modelo final.
  estado      jsonb not null default '{}'::jsonb check (pg_column_size(estado) < 300000),
  creada      timestamptz not null default now(),
  actualizada timestamptz not null default now()
);

comment on table public.estudio_campanas is
  'El Estudio: campañas de cada persona. Una fila por campaña; el detalle va en estado (jsonb).';

create index if not exists estudio_campanas_usuario_idx
  on public.estudio_campanas (usuario, actualizada desc);

-- La fecha de actualización se pone sola en cada cambio.
create or replace function public.estudio_tocar_actualizada()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizada := now();
  return new;
end;
$$;

drop trigger if exists estudio_campanas_actualizada on public.estudio_campanas;
create trigger estudio_campanas_actualizada
  before update on public.estudio_campanas
  for each row execute function public.estudio_tocar_actualizada();

-- Seguridad por fila: sin sesión no se ve nada; con sesión, solo lo propio.
alter table public.estudio_campanas enable row level security;

drop policy if exists estudio_campanas_ver on public.estudio_campanas;
create policy estudio_campanas_ver on public.estudio_campanas
  for select to authenticated
  using (usuario = (select auth.uid()));

drop policy if exists estudio_campanas_crear on public.estudio_campanas;
create policy estudio_campanas_crear on public.estudio_campanas
  for insert to authenticated
  with check (usuario = (select auth.uid()));

drop policy if exists estudio_campanas_editar on public.estudio_campanas;
create policy estudio_campanas_editar on public.estudio_campanas
  for update to authenticated
  using (usuario = (select auth.uid()))
  with check (usuario = (select auth.uid()));

drop policy if exists estudio_campanas_borrar on public.estudio_campanas;
create policy estudio_campanas_borrar on public.estudio_campanas
  for delete to authenticated
  using (usuario = (select auth.uid()));

revoke all on public.estudio_campanas from anon;
grant select, insert, update, delete on public.estudio_campanas to authenticated;

-- Comprobación: debe devolver una fila con rls = true y 4 políticas.
select c.relname as tabla,
       c.relrowsecurity as rls,
       (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = 'estudio_campanas') as politicas
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname = 'estudio_campanas';
