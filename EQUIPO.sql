-- © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
-- Datos del equipo (mensajeros y colaboradores) con permiso por persona.
-- Cada persona solo puede leer y guardar lo suyo y los chats donde está. El dueño puede todo.
-- Todo llega cifrado: aquí no se ven nombres, montos ni mensajes. Se puede correr más de una vez.
-- NO copie este archivo: use el botón "Copiar el código" en Accesos → Seguridad del equipo (ahí va con su llave).

create table if not exists public.equipo_per (
  id text primary key,
  h text not null,
  creado timestamptz not null default now()
);
create table if not exists public.equipo_doc (
  i text primary key,
  quien text[] not null default '{}',
  v bigint not null default 1,
  d text not null,
  creado timestamptz not null default now(),
  u timestamptz not null default now()
);
-- Una copia por día de cada archivo, por si algo se daña (se guardan 15 días)
create table if not exists public.equipo_copia (
  i text not null,
  dia date not null default current_date,
  d text not null,
  primary key (i, dia)
);
alter table public.equipo_per enable row level security;
alter table public.equipo_doc enable row level security;
alter table public.equipo_copia enable row level security;
revoke all on public.equipo_per, public.equipo_doc, public.equipo_copia from anon, authenticated;

-- ¿La llave es de esa persona?
create or replace function public.equipo_ok(q text, s text) returns boolean
language sql stable security definer set search_path = public as $f$
  select char_length(coalesce(s, '')) >= 32
     and exists (select 1 from public.equipo_per p where p.id = q and p.h = encode(sha256(convert_to(s, 'UTF8')), 'hex'))
$f$;

create or replace function public.equipo_leer(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; r public.equipo_doc%rowtype;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  select * into r from public.equipo_doc where i = p->>'i';
  if not found then
    if q = 'dueno' or p->>'i' = q || '.json' or starts_with(p->>'i', q || '/') then return '{"nada":1}'; end if;
    return '{"no":1}';
  end if;
  if not (q = 'dueno' or r.i = q || '.json' or starts_with(r.i, q || '/') or q = any(r.quien)) then return '{"no":1}'; end if;
  if (p->>'v') = r.v::text then return jsonb_build_object('v', r.v); end if;
  return jsonb_build_object('v', r.v, 'd', r.d);
end $f$;

create or replace function public.equipo_guardar(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare q text := p->>'q'; k text := p->>'i'; t text := p->>'d'; r public.equipo_doc%rowtype; n bigint; suyo boolean;
begin
  if not public.equipo_ok(q, p->>'s') then return '{"no":1}'; end if;
  if k is null or k !~ '^[A-Za-z0-9_-]{1,60}(\.json|/[A-Za-z0-9_-]{1,60}\.txt)$' then return '{"no":1}'; end if;
  if t is null or char_length(t) < 2 or char_length(t) > 3000000 then return '{"grande":1}'; end if;
  suyo := q = 'dueno' or k = q || '.json' or starts_with(k, q || '/');
  select * into r from public.equipo_doc where i = k for update;
  if not found then
    if not suyo then return '{"no":1}'; end if;
    if q <> 'dueno' and (select count(*) from public.equipo_doc where starts_with(i, q || '/') and creado > now() - interval '1 day') >= 150 then return '{"lleno":1}'; end if;
    insert into public.equipo_doc (i, d) values (k, t) on conflict do nothing;
    get diagnostics n = row_count;
    if n = 0 then return '{"otro":1}'; end if;
    return '{"v":1}';
  end if;
  if not (suyo or q = any(r.quien)) then return '{"no":1}'; end if;
  if coalesce(p->>'v', '') <> r.v::text then return '{"otro":1}'; end if;
  if k like '%.json' then
    insert into public.equipo_copia (i, d) values (k, r.d) on conflict do nothing;
    if found then delete from public.equipo_copia where dia < current_date - 15; end if;
  end if;
  update public.equipo_doc set d = t, v = v + 1, u = now() where i = k;
  return jsonb_build_object('v', r.v + 1);
end $f$;

-- Solo el dueño: la lista de personas con acceso (quien no esté en la lista queda fuera de una vez) y quién está en cada chat
create or replace function public.equipo_lista(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare n int;
begin
  if p->>'q' is distinct from 'dueno' or not public.equipo_ok('dueno', p->>'s') then return '{"no":1}'; end if;
  if jsonb_typeof(p->'l') is distinct from 'array' or jsonb_typeof(p->'c') is distinct from 'array' then return '{"no":1}'; end if;
  delete from public.equipo_per where id <> 'dueno' and id not in (select x->>'id' from jsonb_array_elements(p->'l') x where x->>'id' is not null);
  insert into public.equipo_per (id, h)
    select x->>'id', x->>'h' from jsonb_array_elements(p->'l') x
    where x->>'id' ~ '^[A-Za-z0-9_-]{4,60}$' and x->>'id' <> 'dueno' and x->>'h' ~ '^[0-9a-f]{64}$'
    on conflict (id) do update set h = excluded.h;
  update public.equipo_doc e set quien = coalesce((select array_agg(m) from jsonb_array_elements_text(x->'m') m), '{}')
    from jsonb_array_elements(p->'c') x where e.i = x->>'i' and e.i like 'chat-%' and jsonb_typeof(x->'m') = 'array';
  update public.equipo_doc set quien = '{}' where i like 'chat-%' and quien <> '{}' and i not in (select x->>'i' from jsonb_array_elements(p->'c') x where x->>'i' is not null);
  select count(*) into n from public.equipo_per where id <> 'dueno';
  return jsonb_build_object('n', n);
end $f$;

revoke all on function public.equipo_ok(text, text) from public, anon, authenticated;
revoke all on function public.equipo_leer(jsonb), public.equipo_guardar(jsonb), public.equipo_lista(jsonb) from public;
grant execute on function public.equipo_leer(jsonb), public.equipo_guardar(jsonb), public.equipo_lista(jsonb) to anon, authenticated;

-- La llave del dueño (solo su huella; la llave verdadera queda cifrada en su programa)
insert into public.equipo_per (id, h) values ('dueno', '__HUELLA__') on conflict (id) do update set h = excluded.h;
notify pgrst, 'reload schema';
select 'LISTO' as resultado;
