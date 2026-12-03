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
