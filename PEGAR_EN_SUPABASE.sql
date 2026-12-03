-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run
-- Cambie CORREO_ADMIN por su correo de administrador (deje las comillas simples).

create table if not exists public.clientes_tienda (
  id uuid primary key references auth.users on delete cascade,
  email text,
  nombre text,
  telefono text,
  cedula text,
  direccion text,
  creado timestamptz default now()
);
alter table public.clientes_tienda enable row level security;

-- Cada cliente ve y cambia solo sus datos
create policy "ver mis datos" on public.clientes_tienda for select using (auth.uid() = id);
create policy "cambiar mis datos" on public.clientes_tienda for update using (auth.uid() = id);
-- El administrador ve a todos
create policy "admin ve todo" on public.clientes_tienda for select using ((auth.jwt() ->> 'email') = 'CORREO_ADMIN');

-- Al registrarse, se crea su ficha sola
create or replace function public.nuevo_cliente() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.clientes_tienda (id, email, nombre, telefono, cedula)
  values (new.id, new.email, new.raw_user_meta_data->>'nombre', new.raw_user_meta_data->>'telefono', new.raw_user_meta_data->>'cedula');
  return new;
end; $$;
drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users for each row execute procedure public.nuevo_cliente();
