-- © 2026 Bryan Hernández Chaves · DALACELL STORE
-- Nube del dueño: ventas del Excel, gastos y proveedores. SOLO el dueño la ve.
-- Copie TODO esto y péguelo en Supabase → SQL Editor → New query → Run. (Se puede correr más de una vez.)
create table if not exists public.nube_dueno (
  clave text primary key,
  valor text,
  act timestamptz default now()
);
alter table public.nube_dueno enable row level security;
drop policy if exists "solo el dueño" on public.nube_dueno;
create policy "solo el dueño" on public.nube_dueno for all using ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com') with check ((auth.jwt() ->> 'email') = 'brianyzaack@gmail.com');
grant select, insert, update, delete on public.nube_dueno to authenticated;
