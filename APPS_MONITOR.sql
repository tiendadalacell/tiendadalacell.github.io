-- © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
-- 📱 Apps en el Panel: qué celulares usan las apps, qué versión tienen, errores y cambios sin subir.
-- SOLO el dueño lo ve. Las apps solo pueden mandar su reporte, no leer nada.
-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run. (Se puede correr más de una vez.)

create table if not exists public.apps_uso (
  disp text primary key,
  app text not null,
  vc int,
  pagina text,
  pv text,
  quien text,
  modelo text,
  android text,
  pend boolean not null default false,
  sin_red_desde timestamptz,
  sin_red_hasta timestamptz,
  errores int not null default 0,
  apodo text,
  primero timestamptz not null default now(),
  ultimo timestamptz not null default now()
);
alter table public.apps_uso enable row level security;
drop policy if exists "solo el dueño" on public.apps_uso;
create policy "solo el dueño" on public.apps_uso for all
  using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, update, delete on public.apps_uso to authenticated;

create table if not exists public.apps_errores (
  id bigint generated always as identity primary key,
  disp text, app text, vc int, pagina text, msg text, donde text,
  cuando timestamptz not null default now()
);
create index if not exists apps_errores_cuando on public.apps_errores (cuando desc);
alter table public.apps_errores enable row level security;
drop policy if exists "solo el dueño" on public.apps_errores;
create policy "solo el dueño" on public.apps_errores for all
  using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, delete on public.apps_errores to authenticated;

-- Reporte de cada app (cada 5 minutos mientras está abierta)
create or replace function public.app_latido(p jsonb) returns void
language plpgsql security definer set search_path = public as $f$
declare d text := left(coalesce(p->>'disp',''), 40);
begin
  if char_length(d) < 12 then return; end if;
  insert into public.apps_uso as u (disp, app, vc, pagina, pv, quien, modelo, android, pend, sin_red_desde, sin_red_hasta, ultimo)
  values (d, left(coalesce(nullif(p->>'app',''),'?'), 40),
          case when length(p->>'vc') between 1 and 7 and p->>'vc' !~ '[^0-9]' then (p->>'vc')::int end,
          left(p->>'pagina', 60), left(p->>'pv', 12), left(p->>'quien', 60), left(p->>'modelo', 60), left(p->>'android', 12),
          coalesce((p->>'pend')::boolean, false),
          case when p->>'srd' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then (p->>'srd')::timestamptz end,
          case when p->>'srh' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T' then (p->>'srh')::timestamptz end,
          now())
  on conflict (disp) do update set
    app = excluded.app, vc = excluded.vc, pagina = excluded.pagina, pv = excluded.pv,
    quien = coalesce(excluded.quien, u.quien), modelo = coalesce(excluded.modelo, u.modelo),
    android = coalesce(excluded.android, u.android), pend = excluded.pend,
    sin_red_desde = coalesce(excluded.sin_red_desde, u.sin_red_desde),
    sin_red_hasta = coalesce(excluded.sin_red_hasta, u.sin_red_hasta),
    ultimo = now();
  if (select count(*) from public.apps_uso) > 3000 then
    delete from public.apps_uso where disp in (select disp from public.apps_uso order by ultimo asc limit 100);
  end if;
exception when others then return;
end; $f$;

-- Errores de las apps (máximo 20 por hora por celular; se borran solos a los 45 días)
create or replace function public.app_error(p jsonb) returns void
language plpgsql security definer set search_path = public as $f$
declare d text := left(coalesce(p->>'disp',''), 40);
begin
  if char_length(d) < 12 then return; end if;
  if (select count(*) from public.apps_errores where disp = d and cuando > now() - interval '1 hour') >= 20 then return; end if;
  if (select count(*) from public.apps_errores where cuando > now() - interval '1 hour') >= 600 then return; end if;
  insert into public.apps_errores (disp, app, vc, pagina, msg, donde)
  values (d, left(p->>'app', 40), case when length(p->>'vc') between 1 and 7 and p->>'vc' !~ '[^0-9]' then (p->>'vc')::int end,
          left(p->>'pagina', 60), left(coalesce(p->>'msg',''), 400), left(p->>'donde', 200));
  update public.apps_uso set errores = errores + 1 where disp = d;
  delete from public.apps_errores where cuando < now() - interval '45 days';
exception when others then return;
end; $f$;

revoke all on function public.app_latido(jsonb) from public;
revoke all on function public.app_error(jsonb) from public;
grant execute on function public.app_latido(jsonb) to anon, authenticated;
grant execute on function public.app_error(jsonb) to anon, authenticated;
