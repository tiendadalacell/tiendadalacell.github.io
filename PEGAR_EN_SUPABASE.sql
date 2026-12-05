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
