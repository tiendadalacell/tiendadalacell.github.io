-- © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
-- 📞 Llamadas del equipo dentro del Chat (voz y video). Necesita EQUIPO.sql antes: usa las mismas llaves por persona.
-- Cada llamada es de dos personas y de un solo chat. Nadie puede ver ni entrar a una llamada ajena.
-- El audio y el video NO pasan por aquí: van cifrados de teléfono a teléfono. Aquí solo queda quién, cuándo y cuánto duró.
-- Se puede correr más de una vez. No toca clientes, cuentas ni chats.

create table if not exists public.llam (
  id uuid primary key default gen_random_uuid(),
  conv text not null,
  de text not null,
  para text not null,
  video boolean not null default false,
  est text not null default 'suena',      -- suena | habla | fin | perd | rech | ocup
  ap text,                                -- aparato que contestó
  creado timestamptz not null default now(),
  contesto timestamptz,
  fin timestamptz,
  u timestamptz not null default now()    -- última señal de vida
);
create index if not exists llam_para on public.llam (para, creado desc);
create index if not exists llam_de on public.llam (de, creado desc);
create index if not exists llam_conv on public.llam (conv, creado desc);
create table if not exists public.llam_sen (
  n bigserial primary key,
  llam uuid not null references public.llam(id) on delete cascade,
  para text not null,
  tipo text not null,
  d jsonb not null,
  creado timestamptz not null default now()
);
create index if not exists llam_sen_i on public.llam_sen (llam, para, n);
-- Servidor de apoyo para datos móviles (opcional)
create table if not exists public.llam_cfg (k text primary key, d jsonb not null);
alter table public.llam enable row level security;
alter table public.llam_sen enable row level security;
alter table public.llam_cfg enable row level security;
revoke all on public.llam, public.llam_sen, public.llam_cfg from public, anon, authenticated;
revoke all on sequence public.llam_sen_n_seq from public, anon, authenticated;

-- Canal privado de avisos de cada persona (no se puede adivinar)
create or replace function public.llam_canal(q text) returns text
language sql stable security definer set search_path = public as $f$
  select 'll-' || left(encode(sha256(convert_to('canal-llamadas:' || h, 'UTF8')), 'hex'), 40) from public.equipo_per where id = q
$f$;

-- Toque: "revise, hay algo nuevo". No lleva datos.
create or replace function public.llam_toque(q text) returns void
language plpgsql security definer set search_path = public as $f$
declare c text := public.llam_canal(q);
begin
  if c is null then return; end if;
  begin
    execute 'select realtime.send($1, $2, $3, false)' using '{"t":1}'::jsonb, 'toque', c;
  exception when others then null;        -- sin avisos en vivo, el teléfono revisa solo
  end;
end $f$;

-- Cierra lo que quedó colgado
create or replace function public.llam_limpiar(q text) returns void
language sql security definer set search_path = public as $f$
  update public.llam set est = 'perd', fin = now() where est = 'suena' and creado < now() - interval '50 seconds' and (de = q or para = q);
  update public.llam set est = 'fin', fin = u where est = 'habla' and u < now() - interval '45 seconds' and (de = q or para = q);
$f$;

-- ¿Estas dos personas se pueden llamar en ese chat?
-- El dueño con cualquiera del chat; los demás con el dueño, o entre ellos solo si el chat es de dos.
create or replace function public.llam_puede(cv text, a text, b text) returns boolean
language sql stable security definer set search_path = public as $f$
  select a <> b and exists (
    select 1 from public.equipo_doc d
    where d.i = 'chat-' || cv || '.json'
      and (a = 'dueno' or a = any(d.quien)) and (b = 'dueno' or b = any(d.quien))
      and (a = 'dueno' or b = 'dueno' or cardinality(d.quien) = 2))
$f$;

create or replace function public.llam_yo(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q';
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  return jsonb_build_object('canal', public.llam_canal(q), 'apoyo', (select d from public.llam_cfg where k = 'apoyo'));
end $f$;

create or replace function public.llam_iniciar(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; b text := p->>'para'; cv text := p->>'conv'; r public.llam%rowtype; v boolean := coalesce((p->>'video')::boolean, false);
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  if b is null or cv is null or not public.llam_puede(cv, q, b) then return '{"nopuede":1}'; end if;
  if not exists (select 1 from public.equipo_per where id = b) then return '{"nopuede":1}'; end if;
  perform pg_advisory_xact_lock(hashtext('llam:' || least(q, b))), pg_advisory_xact_lock(hashtext('llam:' || greatest(q, b)));
  perform public.llam_limpiar(q); perform public.llam_limpiar(b);
  if (select count(*) from public.llam where de = q and creado > now() - interval '10 minutes') >= 40 then return '{"muchas":1}'; end if;
  -- la que uno mismo dejó timbrando se cancela
  for r in update public.llam set est = 'perd', fin = now() where de = q and est = 'suena' returning * loop perform public.llam_toque(r.para); end loop;
  if exists (select 1 from public.llam where est = 'habla' and (de = q or para = q)) then return '{"yo":1}'; end if;
  if exists (select 1 from public.llam where est = 'suena' and para = q) then return '{"entra":1}'; end if;
  if exists (select 1 from public.llam where est in ('suena', 'habla') and (de = b or para = b)) then
    insert into public.llam (conv, de, para, video, est, fin) values (cv, q, b, v, 'ocup', now());
    perform public.llam_toque(b);
    return '{"ocupado":1}';
  end if;
  insert into public.llam (conv, de, para, video) values (cv, q, b, v) returning * into r;
  delete from public.llam_sen where creado < now() - interval '1 day';
  perform public.llam_toque(b);
  return jsonb_build_object('id', r.id);
end $f$;

-- Lo que revisa el teléfono: ¿me está sonando algo? ¿perdí alguna?
create or replace function public.llam_timbre(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; a jsonb; b jsonb;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  if p ? 'eco' then perform public.llam_toque(q); end if;
  select jsonb_build_object('id', id, 'de', de, 'conv', conv, 'video', video) into a from public.llam
    where para = q and est = 'suena' and creado > now() - interval '50 seconds' order by creado desc limit 1;
  select jsonb_build_object('id', id, 'de', de, 'conv', conv, 'video', video, 'f', creado) into b from public.llam
    where para = q and creado > now() - interval '1 day' and (est in ('perd', 'ocup') or (est = 'suena' and creado <= now() - interval '50 seconds')) order by creado desc limit 1;
  return jsonb_build_object('suena', a, 'perd', b);
end $f$;

create or replace function public.llam_contestar(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; r public.llam%rowtype;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  update public.llam set est = 'habla', contesto = now(), u = now(), ap = left(p->>'ap', 60)
    where id = (p->>'id')::uuid and para = q and est = 'suena' and creado > now() - interval '55 seconds' returning * into r;
  if not found then return '{"tarde":1}'; end if;
  perform public.llam_toque(r.de); perform public.llam_toque(q);
  return jsonb_build_object('ok', 1, 'de', r.de, 'video', r.video);
end $f$;

-- Datos para conectar los dos teléfonos
create or replace function public.llam_senal(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; r public.llam%rowtype; o text;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  select * into r from public.llam where id = (p->>'id')::uuid and (de = q or para = q);
  if not found or r.est <> 'habla' then return '{"fin":1}'; end if;
  if p->>'tipo' not in ('oferta', 'respuesta', 'ice', 'otra', 'cam') or p->'d' is null or length((p->'d')::text) > 60000 then return '{"no":1}'; end if;
  if (select count(*) from public.llam_sen where llam = r.id) > 1500 then return '{"no":1}'; end if;
  o := case when r.de = q then r.para else r.de end;
  insert into public.llam_sen (llam, para, tipo, d) values (r.id, o, p->>'tipo', p->'d');
  perform public.llam_toque(o);
  return '{"ok":1}';
end $f$;

create or replace function public.llam_ver(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; r public.llam%rowtype;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  perform public.llam_limpiar(q);
  select * into r from public.llam where id = (p->>'id')::uuid and (de = q or para = q);
  if not found then return '{"no":1}'; end if;
  if r.est = 'habla' and (r.de = q or r.ap is not distinct from left(p->>'ap', 60)) then update public.llam set u = now() where id = r.id; end if;
  return jsonb_build_object('est', r.est, 'ap', r.ap, 'sen', coalesce((select jsonb_agg(jsonb_build_object('n', n, 't', tipo, 'd', d) order by n)
    from public.llam_sen where llam = r.id and para = q and n > coalesce((p->>'desde')::bigint, 0)), '[]'));
end $f$;

create or replace function public.llam_colgar(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; r public.llam%rowtype;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  update public.llam set fin = now(), est = case when est = 'habla' then 'fin' when para = q then 'rech' else 'perd' end
    where id = (p->>'id')::uuid and (de = q or para = q) and est in ('suena', 'habla') returning * into r;
  if found then delete from public.llam_sen where llam = r.id; perform public.llam_toque(r.de); perform public.llam_toque(r.para); end if;
  return '{"ok":1}';
end $f$;

-- Historial de un chat: cada quien ve solo sus propias llamadas
create or replace function public.llam_hist(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q';
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  perform public.llam_limpiar(q);
  return jsonb_build_object('l', coalesce((select jsonb_agg(x order by x->>'f') from (
    select jsonb_build_object('id', id, 'de', de, 'para', para, 'video', video, 'est', est, 'f', creado,
      'seg', case when contesto is not null and fin is not null then greatest(0, round(extract(epoch from fin - contesto)))::int end) x
    from public.llam where conv = p->>'conv' and (de = q or para = q) and est not in ('suena', 'habla') order by creado desc limit 60) z), '[]'));
end $f$;

-- Solo el dueño: servidor de apoyo ({urls:[…],username,credential}) o vacío para quitarlo
create or replace function public.llam_apoyo(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
begin
  if p->>'q' is distinct from 'dueno' or not public.equipo_ok('dueno', p->>'s') then return '{"no":1}'; end if;
  if jsonb_typeof(p->'d') = 'object' then
    if jsonb_typeof(p->'d'->'urls') is distinct from 'array' or length((p->'d')::text) > 3000 then return '{"no":1}'; end if;
    insert into public.llam_cfg (k, d) values ('apoyo', p->'d') on conflict (k) do update set d = excluded.d;
  else delete from public.llam_cfg where k = 'apoyo'; end if;
  return '{"ok":1}';
end $f$;

revoke all on function public.llam_canal(text), public.llam_toque(text), public.llam_limpiar(text), public.llam_puede(text, text, text) from public, anon, authenticated;
revoke all on function public.llam_yo(jsonb), public.llam_iniciar(jsonb), public.llam_timbre(jsonb), public.llam_contestar(jsonb), public.llam_senal(jsonb), public.llam_ver(jsonb), public.llam_colgar(jsonb), public.llam_hist(jsonb), public.llam_apoyo(jsonb) from public;
grant execute on function public.llam_yo(jsonb), public.llam_iniciar(jsonb), public.llam_timbre(jsonb), public.llam_contestar(jsonb), public.llam_senal(jsonb), public.llam_ver(jsonb), public.llam_colgar(jsonb), public.llam_hist(jsonb), public.llam_apoyo(jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
select 'LISTO' as resultado;
