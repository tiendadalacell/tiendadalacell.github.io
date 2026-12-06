-- © 2026 Bryan Hernández Chaves · DALACELL STORE
-- Subadministradores en la nube: ver clientes y saldos, anotar abonos y contestar el chat.
-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run. (Se puede correr más de una vez.)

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
