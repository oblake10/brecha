-- =====================================================================
-- BRECHA · Base de datos del ranking (Supabase / PostgreSQL)
-- Pega todo este archivo en Supabase → SQL Editor → New query → Run.
-- =====================================================================

-- 1) Perfiles de jugador: alias + puntos acumulados
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nick        text not null check (nick ~ '^[A-Za-z0-9_-]{3,16}$'),
  points      integer not null default 0,
  wins        integer not null default 0,
  created_at  timestamptz not null default now(),
  last_submit timestamptz
);
-- Alias único sin distinguir mayúsculas (Neo y neo no pueden coexistir)
create unique index if not exists profiles_nick_unique on public.profiles (lower(nick));
-- Acelera el Top 10
create index if not exists profiles_points_idx on public.profiles (points desc, created_at asc);

-- 2) Historial de hackeos superados (para estadísticas y detectar trampas)
create table if not exists public.results (
  id         bigserial primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  game       text not null,
  diff       smallint not null,
  ms         integer not null,
  points     integer not null,
  created_at timestamptz not null default now()
);
create index if not exists results_user_idx on public.results (user_id, created_at desc);

-- 3) Seguridad (Row Level Security)
alter table public.profiles enable row level security;
alter table public.results  enable row level security;

-- Cualquiera puede ver el ranking
drop policy if exists "ranking publico" on public.profiles;
create policy "ranking publico" on public.profiles
  for select using (true);

-- Cada usuario solo puede crear SU perfil, y siempre empezando en 0 puntos
drop policy if exists "crear mi perfil" on public.profiles;
create policy "crear mi perfil" on public.profiles
  for insert to authenticated
  with check (auth.uid() = id and points = 0 and wins = 0 and last_submit is null);

-- Cada usuario solo ve su propio historial
drop policy if exists "ver mis resultados" on public.results;
create policy "ver mis resultados" on public.results
  for select to authenticated using (auth.uid() = user_id);

-- Nadie puede modificar puntos ni insertar resultados directamente:
-- no hay políticas de UPDATE/INSERT para eso. Solo a través de la función de abajo.

-- 4) Catálogo de hackeos: tiempo mínimo humanamente posible (ms) por dificultad
--    [Fácil, Normal, Difícil, Pesadilla]. Para añadir un hackeo nuevo, añade una fila aquí.
create table if not exists public.games (
  id     text primary key,
  name   text not null,
  min_ms integer[] not null check (array_length(min_ms, 1) = 4),
  active boolean not null default true
);
alter table public.games enable row level security;
drop policy if exists "catalogo publico" on public.games;
create policy "catalogo publico" on public.games for select using (true);

insert into public.games (id, name, min_ms) values
  ('lockpick', 'Ganzúa circular',     array[600, 800, 1000, 1200]),
  ('skillbar', 'Barra de habilidad',  array[300, 400, 500, 600]),
  ('thermite', 'Termita',             array[3800, 3600, 3500, 3400]),
  ('varhack',  'VarHack',             array[4000, 3300, 2800, 2400]),
  ('keys',     'Secuencia de teclas', array[600, 800, 1000, 1200]),
  ('cables',   'Cortar cables',       array[450, 600, 750, 900]),
  ('antenas',  'Antenas',             array[900, 1200, 1200, 1500]),
  ('anillos',  'Cerradura de anillos', array[1500, 1500, 1500, 1500]),
  ('telefono', 'Teléfono de disco',   array[800, 1100, 1400, 1700]),
  ('laberinto','Laberinto de bytes',  array[7000, 9000, 10000, 11000]),
  ('boosting', 'Boosting',            array[1800, 3000, 4200, 6600]),
  ('pentagono','Pentágono',           array[1800, 1400, 1100, 900]),
  ('flechas',  'Flechas',             array[5000, 6500, 8000, 9500]),
  ('reaccion', 'Reacción',            array[4000, 4000, 4000, 4000])
on conflict (id) do update set name = excluded.name, min_ms = excluded.min_ms;
-- La secuencia de luces se ha retirado de la web
update public.games set active = false where id = 'simon';

-- Hackeos retirados: dejan de dar puntos
update public.games set active = false where id in ('pin');

-- 5) Función que registra una victoria y calcula los puntos en el servidor
create or replace function public.submit_result(p_game text, p_diff int, p_ms int)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_min  int;
  v_pts  int;
  v_last timestamptz;
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;

  if p_diff is null or p_diff not between 0 and 3 then
    raise exception 'Dificultad no válida';
  end if;

  select min_ms[p_diff + 1] into v_min
  from public.games
  where id = p_game and active;

  if v_min is null then
    raise exception 'Juego no válido';
  end if;
  if p_ms is null or p_ms < v_min or p_ms > 180000 then
    raise exception 'Tiempo no válido';
  end if;

  select last_submit into v_last
  from public.profiles
  where id = auth.uid()
  for update;

  if not found then
    raise exception 'Primero crea tu alias';
  end if;

  -- Como mucho una victoria cada 2 segundos por jugador
  if v_last is not null and now() - v_last < interval '2 seconds' then
    raise exception 'Demasiado rápido';
  end if;

  v_pts := (array[10, 20, 35, 60])[p_diff + 1];

  insert into public.results (user_id, game, diff, ms, points)
  values (auth.uid(), p_game, p_diff, p_ms, v_pts);

  update public.profiles
     set points = points + v_pts,
         wins = wins + 1,
         last_submit = now()
   where id = auth.uid();

  return v_pts;
end;
$$;

revoke all on function public.submit_result(text, int, int) from public, anon;
grant execute on function public.submit_result(text, int, int) to authenticated;

-- 6) Partidas guardadas del Modo Golpe (solo cuentas con correo, no invitados)
create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 64000),
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
drop policy if exists "leer mi partida" on public.saves;
create policy "leer mi partida" on public.saves for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "crear mi partida" on public.saves;
create policy "crear mi partida" on public.saves for insert to authenticated
  with check (auth.uid() = user_id and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);
drop policy if exists "actualizar mi partida" on public.saves;
create policy "actualizar mi partida" on public.saves for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false);

-- =====================================================================
-- Consultas útiles para moderar (ejecútalas a mano cuando haga falta)
-- =====================================================================
-- Ver el Top 10:
--   select nick, points, wins from profiles order by points desc limit 10;
-- Jugadores sospechosos (muchas victorias en la última hora):
--   select p.nick, count(*) from results r join profiles p on p.id = r.user_id
--   where r.created_at > now() - interval '1 hour' group by p.nick order by 2 desc limit 20;
-- Expulsar a un tramposo o un alias ofensivo (borra su perfil y su historial):
--   delete from profiles where lower(nick) = lower('AliasAqui');
-- Añadir un hackeo nuevo al catálogo:
--   insert into games (id, name, min_ms) values ('nuevo_id', 'Nombre', array[800, 900, 1000, 1100]);
-- Desactivar un hackeo sin borrarlo (deja de dar puntos):
--   update games set active = false where id = 'nuevo_id';
