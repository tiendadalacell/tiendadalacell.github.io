-- © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
-- 🛵 Mensajero en vivo (como Uber): la ubicación del mensajero SOLO mientras va en camino a entregar.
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
