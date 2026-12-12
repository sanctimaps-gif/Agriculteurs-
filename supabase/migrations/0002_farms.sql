-- =====================================================================
-- AgriTerre — 0002 : exploitations et parcelles (données PRIVÉES)
-- Accès strictement limité aux membres de l'exploitation (RLS).
-- Unités : surfaces en hectares (ha), masses en kilogrammes (kg) sauf mention,
-- géométries en WGS84 (EPSG:4326).
-- =====================================================================

create table public.farms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  owner_id uuid not null references auth.users(id) on delete cascade,
  siret text check (siret ~ '^[0-9]{14}$'),
  production_types text[] not null default '{}',
  organic_status text check (organic_status in ('conventionnel','conversion','bio','mixte')),
  total_area_ha numeric(10,4) check (total_area_ha >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger farms_touch before update on public.farms for each row execute function public.touch_updated_at();

create table public.farm_members (
  farm_id uuid references public.farms(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  member_role text not null default 'lecteur' check (member_role in ('proprietaire','gestionnaire','saisie','lecteur')),
  created_at timestamptz not null default now(),
  primary key (farm_id, user_id)
);

-- Le créateur devient automatiquement propriétaire
create or replace function public.farm_add_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.farm_members (farm_id, user_id, member_role) values (new.id, new.owner_id, 'proprietaire') on conflict do nothing;
  return new;
end $$;
create trigger farms_add_owner after insert on public.farms for each row execute function public.farm_add_owner();

create or replace function public.farm_role(fid uuid) returns text
language sql stable security definer set search_path = public as $$
  select member_role from public.farm_members where farm_id = fid and user_id = auth.uid();
$$;

create or replace function public.can_read_farm(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$ select public.farm_role(fid) is not null; $$;

create or replace function public.can_write_farm(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$ select public.farm_role(fid) in ('proprietaire','gestionnaire','saisie'); $$;

create or replace function public.can_manage_farm(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$ select public.farm_role(fid) in ('proprietaire','gestionnaire'); $$;

create table public.farm_locations (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  label text not null,
  location geography(Point, 4326) not null,
  commune_insee text check (commune_insee ~ '^[0-9AB]{5}$'),
  created_at timestamptz not null default now()
);
comment on table public.farm_locations is 'Position précise PRIVÉE : jamais exposée publiquement (respect de la confidentialité des exploitations).';

create table public.farm_documents (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  title text not null,
  category text check (category in ('pac','certification','analyse_sol','facture','contrat','registre','autre')),
  storage_path text not null,           -- chemin dans le bucket privé « farm-documents »
  mime_type text,
  size_bytes bigint check (size_bytes between 0 and 52428800),
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.farm_equipment (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null,
  equipment_type text,
  brand_model text,
  year smallint check (year between 1900 and 2100),
  acquired_on date,
  hours_counter numeric(10,1) check (hours_counter >= 0),
  next_maintenance_on date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.farm_activities (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  activity_date date not null,
  category text not null check (category in ('journal','calendrier','tache','evenement')),
  title text not null,
  details text,
  due_on date,
  done boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index farm_activities_idx on public.farm_activities (farm_id, activity_date desc);

create table public.farm_stocks (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  product text not null,
  category text check (category in ('recolte','semence','engrais','amendement','phyto','aliment','carburant','autre')),
  quantity numeric(14,3) not null,
  unit text not null check (unit in ('kg','t','q','l','m3','unite','dose','sac')),
  location text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Parcelles
-- ---------------------------------------------------------------------
create table public.plots (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null,
  area_ha numeric(10,4) check (area_ha > 0),
  area_source text check (area_source in ('saisie','calculee_geometrie','declaration_pac')),
  ilot_pac text,
  irrigated boolean default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger plots_touch before update on public.plots for each row execute function public.touch_updated_at();
create index plots_farm_idx on public.plots (farm_id);

create table public.plot_geometries (
  plot_id uuid primary key references public.plots(id) on delete cascade,
  geom geometry(MultiPolygon, 4326) not null,
  computed_area_ha numeric(10,4) generated always as ((st_area(geom::geography) / 10000)::numeric(10,4)) stored,
  updated_at timestamptz not null default now()
);
create index plot_geometries_gix on public.plot_geometries using gist (geom);

create table public.plot_soil_data (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  sampled_on date not null,
  laboratory text,
  texture text,
  ph_water numeric(4,2) check (ph_water between 0 and 14),
  organic_matter_pct numeric(5,2) check (organic_matter_pct between 0 and 100),
  cec_meq_100g numeric(6,2) check (cec_meq_100g >= 0),
  p2o5_mg_kg numeric(8,2), k2o_mg_kg numeric(8,2), mgo_mg_kg numeric(8,2),
  limestone_total_pct numeric(5,2),
  measured boolean not null default true,   -- true = analyse mesurée ; false = estimation
  report_document_id uuid references public.farm_documents(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.plot_history (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id),
  change jsonb not null
);

create table public.plot_crops (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  campaign smallint not null check (campaign between 1950 and 2100),
  crop_slug text not null,             -- référence à public.crops(slug)
  variety text,
  sowing_date date,
  harvest_date date,
  is_cover_crop boolean not null default false,
  organic boolean,
  created_at timestamptz not null default now(),
  check (harvest_date is null or sowing_date is null or harvest_date >= sowing_date)
);
create index plot_crops_idx on public.plot_crops (plot_id, campaign);

create table public.plot_observations (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  observed_on date not null,
  category text check (category in ('stade','maladie','ravageur','adventice','carence','meteo','sol','autre')),
  description text not null,
  severity smallint check (severity between 0 and 5),
  photo_path text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.plot_interventions (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  intervention_date date not null,
  intervention_type text not null check (intervention_type in ('travail_sol','semis','fertilisation','amendement','traitement','irrigation','desherbage_mecanique','recolte','autre')),
  product text,
  amm_number text,                       -- n° d'autorisation de mise sur le marché si produit phytosanitaire
  dose numeric(12,4),
  dose_unit text check (dose_unit in ('kg/ha','l/ha','t/ha','m3/ha','u/ha','mm','grains/m2')),
  area_treated_ha numeric(10,4) check (area_treated_ha >= 0),
  equipment_id uuid references public.farm_equipment(id) on delete set null,
  operator text,
  weather_notes text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index plot_interventions_idx on public.plot_interventions (plot_id, intervention_date desc);

create table public.plot_harvests (
  id uuid primary key default gen_random_uuid(),
  plot_id uuid not null references public.plots(id) on delete cascade,
  plot_crop_id uuid references public.plot_crops(id) on delete set null,
  harvested_on date not null,
  quantity numeric(14,3) not null check (quantity >= 0),
  unit text not null check (unit in ('kg','t','q','hl','unite')),
  moisture_pct numeric(5,2) check (moisture_pct between 0 and 100),
  measured boolean not null default true,  -- pesée réelle (true) ou estimation (false)
  destination text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- RLS exploitations
-- ---------------------------------------------------------------------
alter table public.farms enable row level security;
create policy farms_read on public.farms for select using (public.can_read_farm(id));
create policy farms_insert on public.farms for insert with check (owner_id = auth.uid());
create policy farms_update on public.farms for update using (public.can_manage_farm(id)) with check (public.can_manage_farm(id));
create policy farms_delete on public.farms for delete using (public.farm_role(id) = 'proprietaire');

alter table public.farm_members enable row level security;
create policy farm_members_read on public.farm_members for select using (public.can_read_farm(farm_id));
create policy farm_members_write on public.farm_members for insert with check (public.can_manage_farm(farm_id));
create policy farm_members_update on public.farm_members for update using (public.farm_role(farm_id) = 'proprietaire');
create policy farm_members_delete on public.farm_members for delete using (public.farm_role(farm_id) = 'proprietaire' or user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['farm_locations','farm_documents','farm_equipment','farm_activities','farm_stocks','plots'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (public.can_read_farm(farm_id))', t || '_read', t);
    execute format('create policy %I on public.%I for insert with check (public.can_write_farm(farm_id))', t || '_insert', t);
    execute format('create policy %I on public.%I for update using (public.can_write_farm(farm_id)) with check (public.can_write_farm(farm_id))', t || '_update', t);
    execute format('create policy %I on public.%I for delete using (public.can_manage_farm(farm_id))', t || '_delete', t);
  end loop;
end $$;

create or replace function public.plot_farm(pid uuid) returns uuid
language sql stable security definer set search_path = public as $$ select farm_id from public.plots where id = pid; $$;

do $$
declare t text;
begin
  foreach t in array array['plot_geometries','plot_soil_data','plot_history','plot_crops','plot_observations','plot_interventions','plot_harvests'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (public.can_read_farm(public.plot_farm(plot_id)))', t || '_read', t);
    execute format('create policy %I on public.%I for insert with check (public.can_write_farm(public.plot_farm(plot_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update using (public.can_write_farm(public.plot_farm(plot_id))) with check (public.can_write_farm(public.plot_farm(plot_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete using (public.can_manage_farm(public.plot_farm(plot_id)))', t || '_delete', t);
  end loop;
end $$;
