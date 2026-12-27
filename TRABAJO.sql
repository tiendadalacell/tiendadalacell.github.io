-- © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
-- Propuestas de gente interesada en trabajar en la tienda (trabajo.html → Planilla → Solicitudes).
-- Llegan cifradas: solo las abre el programa del dueño. Cualquiera puede enviar; solo el dueño puede verlas y borrarlas.
-- Se pega en Supabase → SQL Editor → Run (después de EQUIPO.sql). Se puede correr más de una vez.
create table if not exists public.empleo_cfg (uno boolean primary key default true check (uno), abierto boolean not null default false, puestos text not null default '', pub text not null default '');
alter table public.empleo_cfg add column if not exists boton boolean not null default false;
create table if not exists public.empleo_sol (id text primary key, d text not null, cv text, ip text, creado timestamptz not null default now());
alter table public.empleo_cfg enable row level security;
alter table public.empleo_sol enable row level security;
revoke all on public.empleo_cfg, public.empleo_sol from anon, authenticated;

-- Lo que ve la página: si se está recibiendo, los puestos y la llave pública para cifrar
create or replace function public.empleo_info() returns jsonb
language sql stable security definer set search_path = public as $f$
  select coalesce((select case when abierto and pub <> '' then jsonb_build_object('abierto', true, 'puestos', puestos, 'pub', pub, 'boton', boton) else '{"abierto":false}'::jsonb end from public.empleo_cfg), '{"abierto":false}'::jsonb)
$f$;

create or replace function public.empleo_enviar(p jsonb) returns text
language plpgsql security definer set search_path = public as $f$
declare h text; x text;
begin
  if not exists (select 1 from public.empleo_cfg where abierto) then return 'cerrado'; end if;
  if coalesce(p->>'id', '') !~ '^[A-Za-z0-9]{16,40}$' or char_length(coalesce(p->>'d', '')) not between 40 and 20000 then return 'mal'; end if;
  if char_length(coalesce(p->>'cv', '')) > 4600000 then return 'grande'; end if;
  begin x := split_part(coalesce(current_setting('request.headers', true)::jsonb->>'x-forwarded-for', ''), ',', 1); exception when others then x := ''; end;
  h := encode(sha256(convert_to('dalacell-empleo:' || x, 'UTF8')), 'hex');
  perform pg_advisory_xact_lock(778201);
  delete from public.empleo_sol where creado < now() - interval '6 months';
  if exists (select 1 from public.empleo_sol where id = p->>'id') then return 'ok'; end if;
  if x <> '' and (select count(*) from public.empleo_sol where ip = h and creado > now() - interval '1 day') >= 10 then return 'muchas'; end if;
  if (select count(*) from public.empleo_sol where creado > now() - interval '1 day') >= 40 or (select count(*) from public.empleo_sol) >= 200 then return 'lleno'; end if;
  insert into public.empleo_sol (id, d, cv, ip) values (p->>'id', p->>'d', nullif(p->>'cv', ''), h);
  return 'ok';
end $f$;

-- Solo el dueño: a = cfg | lista | cv | borrar
create or replace function public.empleo_dueno(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare r jsonb;
begin
  if not public.equipo_ok('dueno', p->>'s') then return '{"no":1}'; end if;
  if p->>'a' = 'cfg' then
    insert into public.empleo_cfg (uno, boton, abierto, puestos, pub) values (true, coalesce((p->>'boton')::boolean, false), coalesce((p->>'abierto')::boolean, false), left(coalesce(p->>'puestos', ''), 600), left(coalesce(p->>'pub', ''), 200))
      on conflict (uno) do update set boton = excluded.boton, abierto = excluded.abierto, puestos = excluded.puestos, pub = excluded.pub;
    return '{"ok":1}';
  elsif p->>'a' = 'lista' then
    select coalesce(jsonb_agg(jsonb_build_object('id', id, 'd', d, 'cv', cv is not null, 'f', creado) order by creado desc), '[]') into r from public.empleo_sol where creado > now() - interval '6 months';
    return jsonb_build_object('l', r);
  elsif p->>'a' = 'cv' then
    return jsonb_build_object('cv', (select cv from public.empleo_sol where id = p->>'id'));
  elsif p->>'a' = 'borrar' then
    delete from public.empleo_sol where id = p->>'id';
    return '{"ok":1}';
  end if;
  return '{"no":1}';
end $f$;

revoke all on function public.empleo_info(), public.empleo_enviar(jsonb), public.empleo_dueno(jsonb) from public;
grant execute on function public.empleo_info(), public.empleo_enviar(jsonb), public.empleo_dueno(jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
select 'LISTO' as resultado;
