-- Africa Construction — schéma Supabase
create extension if not exists "pgcrypto";

create table if not exists maisons (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  slug text not null unique,
  type text default '',
  statut text not null default 'disponible'
    check (statut in ('disponible','sur_plan','reservee','vendue')),
  prix bigint,
  localisation text default '',
  surface text default '',
  terrain text default '',
  chambres text default '',
  salles_de_bain text default '',
  etages text default '',
  delai text default '',
  materiaux text default '',
  description text default '',
  equipements text[] default '{}',
  images text[] default '{}',
  date_vente date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists realisations (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  slug text not null unique,
  categorie text not null default 'Autre',
  lieu text default '',
  annee int,
  duree text default '',
  client text default '',
  etendue text default '',
  description text default '',
  details text default '',
  images text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists parametres (
  cle text primary key,
  valeur text not null
);
insert into parametres (cle, valeur) values ('afficher_vendues', 'false')
on conflict (cle) do nothing;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists maisons_touch on maisons;
create trigger maisons_touch before update on maisons
  for each row execute function touch_updated_at();

-- RLS : lecture publique, écriture admin uniquement
alter table maisons enable row level security;
alter table realisations enable row level security;
alter table parametres enable row level security;

-- Privilèges (nécessaires en plus des policies RLS)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.maisons, public.realisations, public.parametres to anon, authenticated;
grant all on public.maisons, public.realisations, public.parametres to service_role;
grant insert, update, delete on public.maisons, public.realisations, public.parametres to authenticated;

drop policy if exists "public read maisons" on maisons;
create policy "public read maisons" on maisons for select using (true);
drop policy if exists "public read realisations" on realisations;
create policy "public read realisations" on realisations for select using (true);
drop policy if exists "public read parametres" on parametres;
create policy "public read parametres" on parametres for select using (true);

-- Écriture : uniquement l'e-mail administrateur (via admin_config + is_admin())
-- IMPORTANT : exécutez une fois dans le SQL Editor :
--   insert into admin_config (email) values ('VOTRE_EMAIL_ADMIN');
create table if not exists admin_config (
  email text primary key
);
alter table admin_config enable row level security;
-- aucune policy sur admin_config : lecture impossible via anon/authenticated,
-- seul service_role y accède.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.jwt() ->> 'email' is not null
     and lower(auth.jwt() ->> 'email') = lower(
           (select email from admin_config limit 1));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admin write maisons" on maisons;
create policy "admin write maisons" on maisons for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "auth write maisons" on maisons;
drop policy if exists "admin write realisations" on realisations;
create policy "admin write realisations" on realisations for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "auth write realisations" on realisations;
drop policy if exists "admin write parametres" on parametres;
create policy "admin write parametres" on parametres for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "auth write parametres" on parametres;

-- Storage : bucket public « images »
insert into storage.buckets (id, name, public)
values ('images', 'images', true)
on conflict (id) do nothing;

drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects for select
  using (bucket_id = 'images');
drop policy if exists "admin write images" on storage.objects;
create policy "admin write images" on storage.objects for insert
  with check (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin update images" on storage.objects;
create policy "admin update images" on storage.objects for update
  using (bucket_id = 'images' and public.is_admin())
  with check (bucket_id = 'images' and public.is_admin());
drop policy if exists "admin delete images" on storage.objects;
create policy "admin delete images" on storage.objects for delete
  using (bucket_id = 'images' and public.is_admin());
drop policy if exists "auth write images" on storage.objects;
drop policy if exists "auth update images" on storage.objects;
drop policy if exists "auth delete images" on storage.objects;
