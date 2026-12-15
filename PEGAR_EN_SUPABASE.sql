-- © 2026 Bryan Hernández Chaves · DALACELL
-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run. (Se puede correr más de una vez.)

-- 1) Cuentas de clientes (registro con correo y contraseña en "Mi cuenta")
create table if not exists public.clientes_tienda (
  id uuid primary key references auth.users on delete cascade,
  email text, nombre text, telefono text, cedula text, direccion text,
  creado timestamptz default now()
);
alter table public.clientes_tienda enable row level security;
drop policy if exists "ver mis datos" on public.clientes_tienda;
drop policy if exists "cambiar mis datos" on public.clientes_tienda;
drop policy if exists "admin ve todo" on public.clientes_tienda;
create policy "ver mis datos" on public.clientes_tienda for select using (auth.uid() = id);
create policy "cambiar mis datos" on public.clientes_tienda for update using (auth.uid() = id);
create policy "admin ve todo" on public.clientes_tienda for select using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, update on public.clientes_tienda to authenticated;

create or replace function public.nuevo_cliente() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.clientes_tienda (id, email, nombre, telefono, cedula)
  values (new.id, new.email, new.raw_user_meta_data->>'nombre', new.raw_user_meta_data->>'telefono', new.raw_user_meta_data->>'cedula')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users for each row execute procedure public.nuevo_cliente();

-- 1b) Aceptar clientes: la tienda liga cada cuenta con su código (solo el dueño); el cliente solo cambia sus propios datos
alter table public.clientes_tienda add column if not exists codigo text;
create or replace function public.ligar_cuenta(p_id uuid, p_codigo text) returns void language sql security definer set search_path = public as 'update public.clientes_tienda set codigo = nullif(p_codigo, '''') where id = p_id and coalesce(auth.jwt() ->> ''email'', '''') = ''brianyzaack@gmail.com''';
revoke all on function public.ligar_cuenta(uuid, text) from public;
grant execute on function public.ligar_cuenta(uuid, text) to authenticated;
revoke update on public.clientes_tienda from authenticated;
grant update (nombre, telefono, cedula, direccion) on public.clientes_tienda to authenticated;

-- 2) Registros rápidos (nombre + WhatsApp en "Mi cuenta"): cualquiera puede registrarse, SOLO el dueño los ve
create table if not exists public.registros (
  id bigint generated always as identity primary key,
  codigo text, nombre text, telefono text, cedula text, correo text, direccion text, credito boolean default false,
  creado timestamptz default now()
);
alter table public.registros enable row level security;
drop policy if exists "cualquiera se registra" on public.registros;
drop policy if exists "solo el dueño ve" on public.registros;
drop policy if exists "solo el dueño borra" on public.registros;
create policy "cualquiera se registra" on public.registros for insert to anon, authenticated with check (char_length(coalesce(nombre,'')) between 2 and 120 and char_length(coalesce(telefono,'')) between 8 and 20);
create policy "solo el dueño ve" on public.registros for select using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "solo el dueño borra" on public.registros for delete using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant insert on public.registros to anon, authenticated;
grant select, delete on public.registros to authenticated;

-- 3) Chat de la tienda: los clientes escriben desde la tienda y SOLO el dueño ve y responde
create table if not exists public.chat_tienda (
  id bigint generated always as identity primary key,
  conv text not null,
  nombre text,
  de text not null check (de in ('cliente','tienda')),
  texto text not null check (char_length(texto) between 1 and 1000),
  visto boolean default false,
  creado timestamptz default now()
);
create index if not exists chat_tienda_conv on public.chat_tienda (conv, id);
alter table public.chat_tienda enable row level security;
drop policy if exists "dueño ve chats" on public.chat_tienda;
drop policy if exists "dueño responde" on public.chat_tienda;
drop policy if exists "dueño marca visto" on public.chat_tienda;
drop policy if exists "dueño borra chats" on public.chat_tienda;
create policy "dueño ve chats" on public.chat_tienda for select using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "dueño responde" on public.chat_tienda for insert to authenticated with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com' and de = 'tienda');
create policy "dueño marca visto" on public.chat_tienda for update using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "dueño borra chats" on public.chat_tienda for delete using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, insert, update, delete on public.chat_tienda to authenticated;

-- El cliente solo puede escribir y leer SU conversación (con un código secreto que guarda su navegador)
create or replace function public.chat_enviar(p_conv text, p_nombre text, p_texto text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_conv is null or char_length(p_conv) not between 20 and 64 then raise exception 'conversación no válida'; end if;
  if char_length(coalesce(p_texto, '')) not between 1 and 1000 then raise exception 'mensaje no válido'; end if;
  if (select count(*) from public.chat_tienda where conv = p_conv and de = 'cliente' and creado > now() - interval '1 hour') >= 40 then
    raise exception 'demasiados mensajes, espere un momento';
  end if;
  insert into public.chat_tienda (conv, nombre, de, texto) values (p_conv, left(coalesce(p_nombre, ''), 60), 'cliente', p_texto);
end; $$;
create or replace function public.chat_leer(p_conv text, p_desde bigint default 0) returns setof public.chat_tienda
language sql security definer set search_path = public as $$
  select * from public.chat_tienda where conv = p_conv and id > coalesce(p_desde, 0) order by id limit 200;
$$;
revoke all on function public.chat_enviar(text, text, text) from public;
revoke all on function public.chat_leer(text, bigint) from public;
grant execute on function public.chat_enviar(text, text, text) to anon, authenticated;
grant execute on function public.chat_leer(text, bigint) to anon, authenticated;

-- 4) App de PROVEEDORES: cada proveedor entra con su código, ve SOLO sus pedidos y responde si lo tiene y cuándo está listo
create table if not exists public.proveedores_app (
  codigo text primary key check (char_length(codigo) between 8 and 40),
  nombre text not null,
  telefono text,
  activo boolean default true,
  creado timestamptz default now()
);
create table if not exists public.pedidos_prov (
  id bigint generated always as identity primary key,
  prov text not null references public.proveedores_app(codigo) on delete cascade,
  producto text not null check (char_length(producto) between 1 and 300),
  cantidad int default 1 check (cantidad between 1 and 999),
  nota text check (char_length(coalesce(nota,'')) <= 500),
  img text,
  estado text default 'nuevo' check (estado in ('nuevo','lo_tengo','no_tengo','listo','cancelado')),
  listo_para timestamptz,
  respuesta text check (char_length(coalesce(respuesta,'')) <= 500),
  visto_dueno boolean default true,
  creado timestamptz default now(),
  actualizado timestamptz default now()
);
create index if not exists pedidos_prov_prov on public.pedidos_prov (prov, id desc);
alter table public.proveedores_app enable row level security;
alter table public.pedidos_prov enable row level security;
drop policy if exists "dueño proveedores" on public.proveedores_app;
drop policy if exists "dueño pedidos prov" on public.pedidos_prov;
create policy "dueño proveedores" on public.proveedores_app for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "dueño pedidos prov" on public.pedidos_prov for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, insert, update, delete on public.proveedores_app, public.pedidos_prov to authenticated;

-- El proveedor (sin cuenta) solo puede usar estas 3 funciones, siempre con SU código secreto
create or replace function public.prov_entrar(p_codigo text) returns text
language sql security definer set search_path = public stable as $$
  select nombre from public.proveedores_app where codigo = p_codigo and activo;
$$;
create or replace function public.prov_pedidos(p_codigo text) returns setof public.pedidos_prov
language sql security definer set search_path = public stable as $$
  select p.* from public.pedidos_prov p join public.proveedores_app a on a.codigo = p.prov
  where p.prov = p_codigo and a.activo and p.estado <> 'cancelado' and p.creado > now() - interval '60 days'
  order by p.id desc limit 200;
$$;
create or replace function public.prov_responder(p_codigo text, p_id bigint, p_estado text, p_listo timestamptz, p_resp text) returns void
language sql security definer set search_path = public as $$
  update public.pedidos_prov set estado = p_estado, listo_para = p_listo, respuesta = left(coalesce(p_resp, ''), 500), visto_dueno = false, actualizado = now()
  where id = p_id and prov = p_codigo and estado <> 'cancelado' and p_estado in ('lo_tengo', 'no_tengo', 'listo')
  and exists (select 1 from public.proveedores_app a where a.codigo = p_codigo and a.activo);
$$;
revoke all on function public.prov_entrar(text), public.prov_pedidos(text), public.prov_responder(text,bigint,text,timestamptz,text) from public;
grant execute on function public.prov_entrar(text), public.prov_pedidos(text), public.prov_responder(text,bigint,text,timestamptz,text) to anon, authenticated;

-- 7) SUBADMINISTRADORES EN LA NUBE (lo mismo que SUBADMINS.sql)

-- 1) Lista de subadministradores con permisos de nube (solo el dueño la cambia)
create table if not exists public.subadmins (
  email text primary key,
  nombre text,
  ver_clientes boolean not null default false,
  cobros boolean not null default false,
  chat boolean not null default false,
  activo boolean not null default true,
  act timestamptz default now()
);
alter table public.subadmins enable row level security;
drop policy if exists "dueño maneja subs" on public.subadmins;
drop policy if exists "sub ve lo suyo" on public.subadmins;
create policy "dueño maneja subs" on public.subadmins for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "sub ve lo suyo" on public.subadmins for select using (lower(email) = lower(auth.jwt() ->> 'email'));
grant select, insert, update, delete on public.subadmins to authenticated;

create or replace function public.es_sub(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.subadmins s where lower(s.email) = lower(auth.jwt() ->> 'email') and s.activo
    and case p when 'ver' then s.ver_clientes when 'cobros' then s.cobros when 'chat' then s.chat else false end);
$$;
revoke all on function public.es_sub(text) from public;
grant execute on function public.es_sub(text) to authenticated;

-- 2) Resumen de clientes y saldos (lo sube el dueño al guardar; los subadministradores con permiso solo lo ven)
create table if not exists public.resumen_clientes (
  id text primary key, nombre text, tel text,
  total numeric default 0, abonado numeric default 0, saldo numeric default 0,
  ultimo date, estado text, act timestamptz default now()
);
alter table public.resumen_clientes enable row level security;
drop policy if exists "dueño resumen" on public.resumen_clientes;
drop policy if exists "sub ve resumen" on public.resumen_clientes;
create policy "dueño resumen" on public.resumen_clientes for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "sub ve resumen" on public.resumen_clientes for select using (public.es_sub('ver'));
grant select, insert, update, delete on public.resumen_clientes to authenticated;

create or replace function public.resumen_reemplazar(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(auth.jwt() ->> 'email', '') <> 'brianyzaack@gmail.com' then raise exception 'solo el dueño'; end if;
  delete from public.resumen_clientes where true;
  insert into public.resumen_clientes (id, nombre, tel, total, abonado, saldo, ultimo, estado)
  select x ->> 'id', x ->> 'nombre', x ->> 'tel', coalesce((x ->> 'total')::numeric, 0), coalesce((x ->> 'abonado')::numeric, 0),
         coalesce((x ->> 'saldo')::numeric, 0), nullif(x ->> 'ultimo', '')::date, x ->> 'estado'
  from jsonb_array_elements(p) x where coalesce(x ->> 'id', '') <> '';
end; $$;
revoke all on function public.resumen_reemplazar(jsonb) from public;
grant execute on function public.resumen_reemplazar(jsonb) to authenticated;

-- Para anotar abonos basta con los nombres (sin saldos)
create or replace function public.clientes_nombres() returns table (id text, nombre text, tel text)
language sql stable security definer set search_path = public as $$
  select r.id, r.nombre, r.tel from public.resumen_clientes r where public.es_sub('cobros') or public.es_sub('ver') order by r.nombre;
$$;
revoke all on function public.clientes_nombres() from public;
grant execute on function public.clientes_nombres() to authenticated;

-- 3) Abonos anotados por subadministradores: quedan pendientes hasta que el dueño los aplica
create table if not exists public.abonos_sub (
  id bigint generated always as identity primary key,
  cliente_id text not null, cliente text,
  monto numeric not null check (monto > 0 and monto < 100000000),
  forma text not null check (forma in ('SINPE', 'Efectivo', 'Transferencia')),
  fecha date not null default (now() at time zone 'America/Costa_Rica')::date,
  nota text check (char_length(coalesce(nota, '')) <= 300),
  por text not null, por_nombre text,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aplicado', 'rechazado')),
  creado timestamptz default now()
);
alter table public.abonos_sub enable row level security;
drop policy if exists "dueño abonos sub" on public.abonos_sub;
drop policy if exists "sub anota abono" on public.abonos_sub;
drop policy if exists "sub ve sus abonos" on public.abonos_sub;
create policy "dueño abonos sub" on public.abonos_sub for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
create policy "sub anota abono" on public.abonos_sub for insert to authenticated with check (public.es_sub('cobros') and lower(por) = lower(auth.jwt() ->> 'email') and estado = 'pendiente');
create policy "sub ve sus abonos" on public.abonos_sub for select using (lower(por) = lower(auth.jwt() ->> 'email'));
grant select, insert, update, delete on public.abonos_sub to authenticated;

-- 4) Chat de la tienda: los subadministradores con permiso ven y responden (no borran ni cambian mensajes)
drop policy if exists "sub ve chats" on public.chat_tienda;
drop policy if exists "sub responde" on public.chat_tienda;
drop policy if exists "sub marca visto" on public.chat_tienda;
create policy "sub ve chats" on public.chat_tienda for select using (public.es_sub('chat'));
create policy "sub responde" on public.chat_tienda for insert to authenticated with check (public.es_sub('chat') and de = 'tienda');
-- marcar visto solo por esta función (así no pueden cambiar el texto de los mensajes)
create or replace function public.chat_visto(p_ids bigint[]) returns void
language sql security definer set search_path = public as $$
  update public.chat_tienda set visto = true where id = any(p_ids) and de = 'cliente' and public.es_sub('chat');
$$;
revoke all on function public.chat_visto(bigint[]) from public;
grant execute on function public.chat_visto(bigint[]) to authenticated;

-- 8) NUBE DEL DUEÑO (lo mismo que NUBE_DUENO.sql)
create table if not exists public.nube_dueno (
  clave text primary key,
  valor text,
  act timestamptz default now()
);
alter table public.nube_dueno enable row level security;
drop policy if exists "solo el dueño" on public.nube_dueno;
create policy "solo el dueño" on public.nube_dueno for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, insert, update, delete on public.nube_dueno to authenticated;

-- 9) El dueño le pone una contraseña nueva a un cliente (desde el Chat de clientes → 🔑 Cuenta)
create or replace function public.dueno_poner_clave(p_email text, p_clave text) returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare n int;
begin
  if (auth.jwt() ->> 'email') is distinct from 'brianyzaack@gmail.com' then raise exception 'solo el dueño'; end if;
  if char_length(coalesce(p_clave, '')) < 6 then raise exception 'minimo 6'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_clave, extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
  where lower(email) = lower(trim(p_email));
  get diagnostics n = row_count;
  if n = 0 then raise exception 'no existe'; end if;
  return 'ok';
end $$;
revoke all on function public.dueno_poner_clave(text, text) from public, anon;
grant execute on function public.dueno_poner_clave(text, text) to authenticated;

-- 📱 Apps en el Panel (también está suelto en APPS_MONITOR.sql)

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


-- El mensajero la manda con su clave de esa entrega; el cliente y el dueño la ven con el enlace de esa entrega.
-- Al marcar Entregado / No se pudo entregar se apaga y ya no se muestra. Todo se borra solo a los 3 días.
-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run. (Se puede correr más de una vez.)

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.rastreo (
  id text primary key,
  kh text not null,
  ped text,
  men text,
  dlat double precision,
  dlng double precision,
  lat double precision,
  lng double precision,
  prec real,
  vel real,
  est text not null default 'camino',
  ts timestamptz,
  creado timestamptz not null default now()
);
alter table public.rastreo enable row level security;
drop policy if exists "solo el dueño" on public.rastreo;
create policy "solo el dueño" on public.rastreo for all
  using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
revoke all on public.rastreo from anon;
grant select, delete on public.rastreo to authenticated;

-- El mensajero manda su ubicación (o 'fin' al terminar)
create or replace function public.rastreo_poner(p jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $f$
declare
  i text := left(coalesce(p->>'id',''), 40);
  k text := coalesce(p->>'k','');
  h text;
  r public.rastreo%rowtype;
  num text := '^-?[0-9]{1,3}(\.[0-9]+)?$';
  la double precision; ln double precision; dla double precision; dln double precision; pr real; ve real;
  fin boolean := coalesce(p->>'est','') = 'fin';
begin
  if char_length(i) < 16 or char_length(k) < 16 then return 'no'; end if;
  h := encode(digest(k, 'sha256'), 'hex');
  delete from public.rastreo where creado < now() - interval '3 days';
  la := case when p->>'lat' ~ num then (p->>'lat')::double precision end;
  ln := case when p->>'lng' ~ num then (p->>'lng')::double precision end;
  if la is null or ln is null or abs(la) > 90 or abs(ln) > 180 then la := null; ln := null; end if;
  dla := case when p->>'dlat' ~ num then (p->>'dlat')::double precision end;
  dln := case when p->>'dlng' ~ num then (p->>'dlng')::double precision end;
  pr := case when p->>'prec' ~ '^[0-9]{1,6}(\.[0-9]+)?$' then (p->>'prec')::real end;
  ve := case when p->>'vel' ~ '^[0-9]{1,4}(\.[0-9]+)?$' then (p->>'vel')::real end;
  select * into r from public.rastreo where id = i;
  if not found then
    insert into public.rastreo (id, kh, ped, men, dlat, dlng, lat, lng, prec, vel, est, ts)
    values (i, h, left(p->>'ped', 30), left(p->>'men', 40), dla, dln, la, ln, pr, ve,
            case when fin then 'fin' else 'camino' end, case when la is not null then now() end);
    return case when fin then 'fin' else 'ok' end;
  end if;
  if r.kh <> h then return 'no'; end if;
  if r.est = 'fin' then return 'fin'; end if;
  if not fin and la is not null and r.ts is not null and now() - r.ts < interval '4 seconds' then return 'ok'; end if;
  update public.rastreo set
    lat = coalesce(la, lat), lng = coalesce(ln, lng), prec = coalesce(pr, prec), vel = coalesce(ve, vel),
    ts = case when la is not null then now() else ts end,
    est = case when fin then 'fin' else est end,
    ped = coalesce(left(p->>'ped', 30), ped), men = coalesce(left(p->>'men', 40), men),
    dlat = coalesce(dla, dlat), dlng = coalesce(dln, dlng)
  where id = i;
  return case when fin then 'fin' else 'ok' end;
end $f$;

-- El cliente (o el dueño) ve dónde va, solo con el enlace de esa entrega y solo mientras va en camino
create or replace function public.rastreo_ver(i text) returns jsonb
language sql security definer set search_path = public as $f$
  select case
    when r.id is null then jsonb_build_object('est', 'nada')
    when r.est = 'fin' or r.creado < now() - interval '6 hours' then jsonb_build_object('est', 'fin', 'ped', r.ped)
    else jsonb_build_object('est', r.est, 'ped', r.ped, 'men', r.men, 'lat', r.lat, 'lng', r.lng, 'prec', r.prec,
                            'vel', r.vel, 'ts', r.ts, 'dlat', r.dlat, 'dlng', r.dlng, 'ahora', now())
  end
  from (select 1) x left join public.rastreo r on r.id = left(i, 40)
$f$;

revoke all on function public.rastreo_poner(jsonb) from public;
revoke all on function public.rastreo_ver(text) from public;
grant execute on function public.rastreo_poner(jsonb) to anon, authenticated;
grant execute on function public.rastreo_ver(text) to anon, authenticated;
