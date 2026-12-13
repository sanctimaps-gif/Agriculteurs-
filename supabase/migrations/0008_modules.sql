-- =====================================================================
-- 0008 — Douze modules complémentaires (observatoire, laboratoire, simulateur,
-- vision, données, vidéothèque, débats, calendrier, territoires, parcours,
-- comparateur universel, assistant transversal).
-- Conventions : identifiant, dates de création/modification (déclencheur),
-- provenance (sources jsonb, statut et date de vérification), RLS partout.
-- =====================================================================

-- Tables privées appartenant à un utilisateur
create or replace function public.apply_owner_policies(tbl text) returns void language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  execute format('create policy %I on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', tbl || '_own', tbl);
end $$;

-- Contributions modérées : lecture des contenus publiés, de ses propres contributions et par les modérateurs
create or replace function public.apply_moderated_policies(tbl text) returns void language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  execute format('create policy %I on public.%I for select using (status = ''publie'' or author_id = auth.uid() or public.is_moderator())', tbl || '_read', tbl);
  execute format('create policy %I on public.%I for insert with check (author_id = auth.uid() and status = ''en_attente'')', tbl || '_insert', tbl);
  execute format('create policy %I on public.%I for update using (public.is_moderator() or (author_id = auth.uid() and status = ''en_attente'')) with check (public.is_moderator() or (author_id = auth.uid() and status = ''en_attente''))', tbl || '_update', tbl);
  execute format('create policy %I on public.%I for delete using (author_id = auth.uid() or public.is_moderator())', tbl || '_delete', tbl);
end $$;



-- MODULE 1 — Observatoire agricole et actualités

alter table public.news_articles
  add column themes text[] not null default '{}',
  add column country text,
  add column original_summary text,
  add column verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')),
  add column verified_at timestamptz;
-- Vue conforme au cahier des charges (agricultural_news) ; RLS de news_articles appliquée (security_invoker).
create view public.agricultural_news with (security_invoker = true) as select * from public.news_articles;

create table public.market_price_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organisation text not null,
  url text not null check (url ~ '^https://'),
  periodicity text not null check (periodicity in ('quotidienne','hebdomadaire','mensuelle','annuelle','ponctuelle')),
  is_realtime boolean not null default false,
  licence text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger market_price_sources_touch before update on public.market_price_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('market_price_sources', false);

create table public.agricultural_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_type text not null check (event_type in ('salon','concours','conference','journee_technique','portes_ouvertes','formation','forum_metiers','scientifique','rencontre_pro','autre')),
  starts_on date not null,
  ends_on date,
  territory text,
  location_label text,
  organiser text,
  url text check (url ~ '^https://'),
  check (ends_on is null or ends_on >= starts_on),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_events_touch before update on public.agricultural_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_events', true);

create table public.agricultural_alerts (
  id uuid primary key default gen_random_uuid(),
  alert_type text not null check (alert_type in ('actualite','statistique','reglementation','marche','meteo','aide','evenement','etude')),
  title text not null,
  body text,
  territory text,
  production text,
  published_at timestamptz not null default now(),
  url text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_alerts_touch before update on public.agricultural_alerts for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_alerts', true);

create table public.user_alert_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  alert_types text[] not null default '{}',
  countries text[] not null default '{}',
  regions text[] not null default '{}',
  productions text[] not null default '{}',
  interests text[] not null default '{}',
  channel text not null default 'site' check (channel in ('site','email')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_alert_preferences_touch before update on public.user_alert_preferences for each row execute function public.touch_updated_at();

create index user_alert_preferences_user_idx on public.user_alert_preferences (user_id);

select public.apply_owner_policies('user_alert_preferences');

create table public.indicator_updates (
  id uuid primary key default gen_random_uuid(),
  indicator_code text not null,
  territory_code text,
  previous_period text,
  new_period text not null,
  detected_at timestamptz not null default now(),
  note text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger indicator_updates_touch before update on public.indicator_updates for each row execute function public.touch_updated_at();

select public.apply_reference_policies('indicator_updates', false);


-- MODULE 2 — Laboratoire virtuel

create table public.virtual_labs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  domain text not null check (domain in ('sols','plantes','eau','animal','ecologie')),
  description text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_labs_touch before update on public.virtual_labs for each row execute function public.touch_updated_at();

select public.apply_reference_policies('virtual_labs', true);

create table public.lab_models (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  equations text not null,
  hypotheses text not null,
  limits text not null,
  validity_domain text not null,
  precision_level text not null check (precision_level in ('pedagogique','semi_quantitatif','publie')),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_models_touch before update on public.lab_models for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_models', true);

create table public.lab_experiments (
  id uuid primary key default gen_random_uuid(),
  lab_id uuid not null references public.virtual_labs(id) on delete cascade,
  model_id uuid references public.lab_models(id),
  slug text not null unique,
  title text not null,
  level text not null check (level in ('decouverte','debutant','intermediaire','avance','etudiant','professionnel')),
  instructions text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_experiments_touch before update on public.lab_experiments for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_experiments', true);

create table public.lab_variables (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.lab_experiments(id) on delete cascade,
  code text not null,
  label text not null,
  unit text,
  min_value numeric,
  max_value numeric,
  default_value numeric,
  unique (experiment_id, code),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_variables_touch before update on public.lab_variables for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_variables', false);

create table public.lab_model_parameters (
  id uuid primary key default gen_random_uuid(),
  model_id uuid not null references public.lab_models(id) on delete cascade,
  code text not null,
  value numeric not null,
  unit text,
  unique (model_id, code),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_model_parameters_touch before update on public.lab_model_parameters for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_model_parameters', false);

create table public.lab_sources (
  id uuid primary key default gen_random_uuid(),
  model_id uuid references public.lab_models(id) on delete cascade,
  citation text not null,
  doi text,
  url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_sources_touch before update on public.lab_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_sources', false);

create table public.lab_learning_paths (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  level text not null,
  experiment_ids uuid[] not null default '{}',
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_learning_paths_touch before update on public.lab_learning_paths for each row execute function public.touch_updated_at();

select public.apply_reference_policies('lab_learning_paths', true);

create table public.lab_simulation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  experiment_id uuid not null references public.lab_experiments(id) on delete cascade,
  inputs jsonb not null,
  model_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_simulation_runs_touch before update on public.lab_simulation_runs for each row execute function public.touch_updated_at();

create index lab_simulation_runs_user_idx on public.lab_simulation_runs (user_id);

select public.apply_owner_policies('lab_simulation_runs');

create table public.lab_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  run_id uuid not null references public.lab_simulation_runs(id) on delete cascade,
  outputs jsonb not null,
  is_simulation boolean not null default true check (is_simulation),
  report text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_results_touch before update on public.lab_results for each row execute function public.touch_updated_at();

create index lab_results_user_idx on public.lab_results (user_id);

select public.apply_owner_policies('lab_results');

create table public.lab_user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  experiment_id uuid not null references public.lab_experiments(id) on delete cascade,
  completed_at timestamptz,
  quiz_score numeric,
  unique (user_id, experiment_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger lab_user_progress_touch before update on public.lab_user_progress for each row execute function public.touch_updated_at();

create index lab_user_progress_user_idx on public.lab_user_progress (user_id);

select public.apply_owner_policies('lab_user_progress');


-- MODULE 3 — Simulateur d'exploitation (outil pédagogique, pas une comptabilité officielle)

create table public.virtual_farms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  country text,
  region text,
  orientation text not null,
  area_ha numeric check (area_ha >= 0),
  water_resources text,
  marketing text,
  workforce_ftes numeric check (workforce_ftes >= 0),
  template text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farms_touch before update on public.virtual_farms for each row execute function public.touch_updated_at();

create index virtual_farms_user_idx on public.virtual_farms (user_id);

select public.apply_owner_policies('virtual_farms');

create or replace function public.owns_virtual_farm(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$ select exists (select 1 from public.virtual_farms where id = fid and user_id = auth.uid()); $$;
create or replace function public.apply_virtual_farm_policies(tbl text) returns void language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  execute format('create policy %I on public.%I for all using (public.owns_virtual_farm(farm_id)) with check (public.owns_virtual_farm(farm_id))', tbl || '_own', tbl);
end $$;

create table public.virtual_farm_plots (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  name text not null,
  area_ha numeric not null check (area_ha > 0),
  geom geometry(MultiPolygon, 4326),
  soil_type text,
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_plots_touch before update on public.virtual_farm_plots for each row execute function public.touch_updated_at();

create index virtual_farm_plots_farm_idx on public.virtual_farm_plots (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_plots');

create table public.virtual_farm_crops (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  plot_id uuid references public.virtual_farm_plots(id) on delete cascade,
  crop text not null,
  variety text,
  sowing_date date,
  harvest_date date,
  yield_value numeric,
  yield_unit text,
  yield_kind text check (yield_kind in ('mesure','simule','saisi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_crops_touch before update on public.virtual_farm_crops for each row execute function public.touch_updated_at();

create index virtual_farm_crops_farm_idx on public.virtual_farm_crops (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_crops');

create table public.virtual_farm_rotations (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  plot_id uuid references public.virtual_farm_plots(id) on delete cascade,
  sequence text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_rotations_touch before update on public.virtual_farm_rotations for each row execute function public.touch_updated_at();

create index virtual_farm_rotations_farm_idx on public.virtual_farm_rotations (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_rotations');

create table public.virtual_farm_livestock (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  species text not null,
  breed text,
  headcount integer not null check (headcount >= 0),
  production_type text,
  housing text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_livestock_touch before update on public.virtual_farm_livestock for each row execute function public.touch_updated_at();

create index virtual_farm_livestock_farm_idx on public.virtual_farm_livestock (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_livestock');

create table public.virtual_farm_equipment (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  category text not null,
  name text not null,
  acquired_year integer,
  cost numeric check (cost >= 0),
  lifetime_years integer check (lifetime_years > 0),
  maintenance_per_year numeric,
  assignment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_equipment_touch before update on public.virtual_farm_equipment for each row execute function public.touch_updated_at();

create index virtual_farm_equipment_farm_idx on public.virtual_farm_equipment (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_equipment');

create table public.virtual_farm_buildings (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  kind text not null,
  name text not null,
  surface_m2 numeric,
  cost numeric,
  lifetime_years integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_buildings_touch before update on public.virtual_farm_buildings for each row execute function public.touch_updated_at();

create index virtual_farm_buildings_farm_idx on public.virtual_farm_buildings (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_buildings');

create table public.virtual_farm_activities (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  plot_id uuid references public.virtual_farm_plots(id) on delete set null,
  activity_date date not null,
  activity_type text not null,
  details text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_activities_touch before update on public.virtual_farm_activities for each row execute function public.touch_updated_at();

create index virtual_farm_activities_farm_idx on public.virtual_farm_activities (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_activities');

create table public.virtual_farm_expenses (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  category text not null check (category in ('operationnelle','structure','investissement')),
  label text not null,
  amount numeric not null check (amount >= 0),
  year integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_expenses_touch before update on public.virtual_farm_expenses for each row execute function public.touch_updated_at();

create index virtual_farm_expenses_farm_idx on public.virtual_farm_expenses (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_expenses');

create table public.virtual_farm_revenues (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  label text not null,
  quantity numeric,
  unit text,
  unit_price numeric,
  amount numeric not null check (amount >= 0),
  year integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_revenues_touch before update on public.virtual_farm_revenues for each row execute function public.touch_updated_at();

create index virtual_farm_revenues_farm_idx on public.virtual_farm_revenues (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_revenues');

create table public.virtual_farm_scenarios (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  name text not null,
  hypotheses jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_scenarios_touch before update on public.virtual_farm_scenarios for each row execute function public.touch_updated_at();

create index virtual_farm_scenarios_farm_idx on public.virtual_farm_scenarios (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_scenarios');

create table public.virtual_farm_scenario_results (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  scenario_id uuid not null references public.virtual_farm_scenarios(id) on delete cascade,
  results jsonb not null,
  formulas text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_scenario_results_touch before update on public.virtual_farm_scenario_results for each row execute function public.touch_updated_at();

create index virtual_farm_scenario_results_farm_idx on public.virtual_farm_scenario_results (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_scenario_results');

create table public.virtual_farm_indicators (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.virtual_farms(id) on delete cascade,
  code text not null,
  value numeric,
  unit text,
  period text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger virtual_farm_indicators_touch before update on public.virtual_farm_indicators for each row execute function public.touch_updated_at();

create index virtual_farm_indicators_farm_idx on public.virtual_farm_indicators (farm_id);

select public.apply_virtual_farm_policies('virtual_farm_indicators');


-- MODULE 4 — Reconnaissance d'images (analyses indicatives ; images non conservées par défaut)

create table public.vision_categories (
  id text primary key check (id ~ '^[a-z_]+$'),
  label text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_categories_touch before update on public.vision_categories for each row execute function public.touch_updated_at();

select public.apply_reference_policies('vision_categories', false);

create table public.vision_model_versions (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  model text not null,
  prompt_version text not null,
  active boolean not null default true,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_model_versions_touch before update on public.vision_model_versions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('vision_model_versions', false);

create table public.vision_retention_policies (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  retention_days integer not null check (retention_days >= 0),
  description text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_retention_policies_touch before update on public.vision_retention_policies for each row execute function public.touch_updated_at();

select public.apply_reference_policies('vision_retention_policies', false);

create table public.vision_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_id text not null references public.vision_categories(id),
  context text,
  model_version_id uuid references public.vision_model_versions(id),
  result jsonb,
  confidence text check (confidence in ('faible','moyenne','elevee')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_analyses_touch before update on public.vision_analyses for each row execute function public.touch_updated_at();

create index vision_analyses_user_idx on public.vision_analyses (user_id);

select public.apply_owner_policies('vision_analyses');

create table public.vision_images (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  analysis_id uuid not null references public.vision_analyses(id) on delete cascade,
  storage_path text,
  retention_policy_id uuid references public.vision_retention_policies(id),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_images_touch before update on public.vision_images for each row execute function public.touch_updated_at();

create index vision_images_user_idx on public.vision_images (user_id);

select public.apply_owner_policies('vision_images');

create table public.vision_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  analysis_id uuid not null references public.vision_analyses(id) on delete cascade,
  label text not null,
  scientific_name text,
  nature text not null check (nature in ('observation','identification_probable','hypothese','confirme_par_source','indeterminable')),
  confidence text check (confidence in ('faible','moyenne','elevee')),
  rationale text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_predictions_touch before update on public.vision_predictions for each row execute function public.touch_updated_at();

create index vision_predictions_user_idx on public.vision_predictions (user_id);

select public.apply_owner_policies('vision_predictions');

create table public.vision_prediction_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  prediction_id uuid not null references public.vision_predictions(id) on delete cascade,
  title text not null,
  url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_prediction_sources_touch before update on public.vision_prediction_sources for each row execute function public.touch_updated_at();

create index vision_prediction_sources_user_idx on public.vision_prediction_sources (user_id);

select public.apply_owner_policies('vision_prediction_sources');

create table public.vision_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  analysis_id uuid not null references public.vision_analyses(id) on delete cascade,
  useful boolean,
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger vision_feedback_touch before update on public.vision_feedback for each row execute function public.touch_updated_at();

create index vision_feedback_user_idx on public.vision_feedback (user_id);

select public.apply_owner_policies('vision_feedback');


-- MODULE 5 — Observatoire des données

create table public.datasets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  producer text not null,
  url text,
  licence text not null,
  territory_coverage text,
  time_coverage text,
  method text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger datasets_touch before update on public.datasets for each row execute function public.touch_updated_at();

select public.apply_reference_policies('datasets', true);

create table public.dataset_versions (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid not null references public.datasets(id) on delete cascade,
  version text not null,
  published_on date,
  collected_at timestamptz not null default now(),
  unique (dataset_id, version),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger dataset_versions_touch before update on public.dataset_versions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('dataset_versions', false);

create table public.dataset_variables (
  id uuid primary key default gen_random_uuid(),
  dataset_id uuid not null references public.datasets(id) on delete cascade,
  code text not null,
  label text not null,
  unit text,
  unique (dataset_id, code),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger dataset_variables_touch before update on public.dataset_variables for each row execute function public.touch_updated_at();

select public.apply_reference_policies('dataset_variables', false);

create table public.geographic_entities (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  level text not null check (level in ('monde','continent','zone','pays','region','departement')),
  parent_code text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger geographic_entities_touch before update on public.geographic_entities for each row execute function public.touch_updated_at();

select public.apply_reference_policies('geographic_entities', false);

create table public.geographic_boundaries (
  id uuid primary key default gen_random_uuid(),
  entity_code text not null references public.geographic_entities(code) on delete cascade,
  geom geometry(MultiPolygon, 4326) not null,
  licence text not null,
  vintage text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger geographic_boundaries_touch before update on public.geographic_boundaries for each row execute function public.touch_updated_at();

select public.apply_reference_policies('geographic_boundaries', false);

create index geographic_boundaries_geom_idx on public.geographic_boundaries using gist (geom);

create table public.statistical_comparisons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  indicator_codes text[] not null,
  territory_codes text[] not null,
  period_from text,
  period_to text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger statistical_comparisons_touch before update on public.statistical_comparisons for each row execute function public.touch_updated_at();

create index statistical_comparisons_user_idx on public.statistical_comparisons (user_id);

select public.apply_owner_policies('statistical_comparisons');

create table public.saved_dashboards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  config jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger saved_dashboards_touch before update on public.saved_dashboards for each row execute function public.touch_updated_at();

create index saved_dashboards_user_idx on public.saved_dashboards (user_id);

select public.apply_owner_policies('saved_dashboards');

create table public.data_exports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  format text not null check (format in ('csv','xlsx','pdf','png','json')),
  query jsonb not null,
  licence_checked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger data_exports_touch before update on public.data_exports for each row execute function public.touch_updated_at();

create index data_exports_user_idx on public.data_exports (user_id);

select public.apply_owner_policies('data_exports');


-- MODULE 6 — Vidéothèque (aucune vidéo hébergée sans droits ; lecteurs officiels intégrés)

create table public.video_creators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organisation text,
  url text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_creators_touch before update on public.video_creators for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_creators', true);

create table public.video_sources (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('youtube','dailymotion','vimeo','peertube','site_officiel','autre')),
  embed_allowed boolean not null default false,
  terms_url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_sources_touch before update on public.video_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_sources', false);

create table public.video_categories (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  label text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_categories_touch before update on public.video_categories for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_categories', false);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  creator_id uuid references public.video_creators(id),
  source_id uuid references public.video_sources(id),
  category_id text references public.video_categories(id),
  published_on date,
  duration_seconds integer check (duration_seconds > 0),
  language text not null default 'fr',
  subtitles text[] not null default '{}',
  themes text[] not null default '{}',
  territory text,
  original_url text not null check (original_url ~ '^https://'),
  embed_url text check (embed_url ~ '^https://'),
  licence text not null,
  availability text not null default 'a_verifier' check (availability in ('disponible','indisponible','a_verifier')),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger videos_touch before update on public.videos for each row execute function public.touch_updated_at();

select public.apply_reference_policies('videos', true);

create table public.video_tags (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  tag text not null,
  unique (video_id, tag),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_tags_touch before update on public.video_tags for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_tags', false);

create table public.video_chapters (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  start_seconds integer not null check (start_seconds >= 0),
  title text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_chapters_touch before update on public.video_chapters for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_chapters', false);

create table public.video_transcripts (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  language text not null,
  text text not null,
  authorised boolean not null check (authorised),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_transcripts_touch before update on public.video_transcripts for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_transcripts', true);

create table public.video_permissions (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  permission text not null,
  granted_by text,
  document_url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_permissions_touch before update on public.video_permissions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('video_permissions', false);

create table public.video_playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_playlists_touch before update on public.video_playlists for each row execute function public.touch_updated_at();

create index video_playlists_user_idx on public.video_playlists (user_id);

select public.apply_owner_policies('video_playlists');

create policy video_playlists_public_read on public.video_playlists for select using (is_public);

create table public.playlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  playlist_id uuid not null references public.video_playlists(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger playlist_items_touch before update on public.playlist_items for each row execute function public.touch_updated_at();

create index playlist_items_user_idx on public.playlist_items (user_id);

select public.apply_owner_policies('playlist_items');

create table public.video_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  unique (user_id, video_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_favorites_touch before update on public.video_favorites for each row execute function public.touch_updated_at();

create index video_favorites_user_idx on public.video_favorites (user_id);

select public.apply_owner_policies('video_favorites');

create table public.video_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  watched_at timestamptz not null default now(),
  position_seconds integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger video_history_touch before update on public.video_history for each row execute function public.touch_updated_at();

create index video_history_user_idx on public.video_history (user_id);

select public.apply_owner_policies('video_history');


-- MODULE 7 — Débats (aucune position attribuée sans document justificatif)

create table public.debate_topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_topics_touch before update on public.debate_topics for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_topics', true);

create table public.debate_dossiers (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.debate_topics(id) on delete cascade,
  section text not null check (section in ('presentation','definitions','contexte','situation','questions_scientifiques','positions_institutions','positions_syndicats','positions_ong','positions_chercheurs','arguments_pour','arguments_contre','donnees','consensus','desaccords','incertitudes','reglementation','evolutions','bibliographie')),
  body text not null,
  unique (topic_id, section),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_dossiers_touch before update on public.debate_dossiers for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_dossiers', true);

create table public.debate_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  org_type text not null check (org_type in ('institution','syndicat','ong','recherche','interprofession','entreprise','autre')),
  url text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_organizations_touch before update on public.debate_organizations for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_organizations', true);

create table public.debate_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  publisher text not null,
  published_on date not null,
  url text not null check (url ~ '^https://'),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_documents_touch before update on public.debate_documents for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_documents', true);

create table public.debate_positions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.debate_topics(id) on delete cascade,
  organization_id uuid not null references public.debate_organizations(id),
  document_id uuid not null references public.debate_documents(id),
  position_date date not null,
  short_quote text check (char_length(short_quote) <= 400),
  faithful_summary text not null,
  main_arguments text[] not null default '{}',
  responds_to uuid references public.debate_positions(id),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_positions_touch before update on public.debate_positions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_positions', true);

create table public.debate_arguments (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.debate_topics(id) on delete cascade,
  stance text not null check (stance in ('pour','contre','nuance')),
  argument text not null,
  evidence_level text not null check (evidence_level in ('consensus_scientifique','etudes_convergentes','etudes_divergentes','etude_isolee','avis_expert','opinion','non_etaye')),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_arguments_touch before update on public.debate_arguments for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_arguments', true);

create table public.debate_evidence (
  id uuid primary key default gen_random_uuid(),
  argument_id uuid not null references public.debate_arguments(id) on delete cascade,
  citation text not null,
  doi text,
  url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_evidence_touch before update on public.debate_evidence for each row execute function public.touch_updated_at();

select public.apply_reference_policies('debate_evidence', false);

create table public.debate_comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic_id uuid not null references public.debate_topics(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  status text not null default 'en_attente' check (status in ('en_attente','publie','masque','rejete')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_comments_touch before update on public.debate_comments for each row execute function public.touch_updated_at();

select public.apply_moderated_policies('debate_comments');

create table public.debate_questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic_id uuid not null references public.debate_topics(id) on delete cascade,
  question text not null check (char_length(question) between 3 and 1000),
  answer text,
  status text not null default 'en_attente' check (status in ('en_attente','publie','masque','rejete')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_questions_touch before update on public.debate_questions for each row execute function public.touch_updated_at();

select public.apply_moderated_policies('debate_questions');

create table public.debate_moderation (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null default auth.uid() references auth.users(id),
  target_table text not null check (target_table in ('debate_comments','debate_questions')),
  target_id uuid not null,
  action text not null check (action in ('publier','masquer','rejeter')),
  reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger debate_moderation_touch before update on public.debate_moderation for each row execute function public.touch_updated_at();

alter table public.debate_moderation enable row level security;
create policy debate_moderation_mod on public.debate_moderation for all using (public.is_moderator()) with check (public.is_moderator());


-- MODULE 8 — Calendrier agricole (indicatif ≠ échéance officielle)

create table public.calendar_regions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  climate_note text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger calendar_regions_touch before update on public.calendar_regions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('calendar_regions', false);

create table public.calendar_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  publisher text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger calendar_sources_touch before update on public.calendar_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('calendar_sources', false);

create table public.agricultural_calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null check (kind in ('indicatif','officiel','evenement')),
  starts_on date,
  ends_on date,
  month_from smallint check (month_from between 1 and 12),
  month_to smallint check (month_to between 1 and 12),
  region_code text references public.calendar_regions(code),
  validity_year integer,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_calendar_events_touch before update on public.agricultural_calendar_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_calendar_events', true);

create table public.crop_calendar_events (
  id uuid primary key default gen_random_uuid(),
  crop text not null,
  stage text not null check (stage in ('semis','plantation','floraison','croissance','recolte','taille','entretien','repos','couvert')),
  month_from smallint not null check (month_from between 1 and 12),
  month_to smallint not null check (month_to between 1 and 12),
  region_code text references public.calendar_regions(code),
  is_indicative boolean not null default true,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger crop_calendar_events_touch before update on public.crop_calendar_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('crop_calendar_events', true);

create table public.livestock_calendar_events (
  id uuid primary key default gen_random_uuid(),
  species text not null,
  stage text not null,
  month_from smallint check (month_from between 1 and 12),
  month_to smallint check (month_to between 1 and 12),
  region_code text references public.calendar_regions(code),
  is_indicative boolean not null default true,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger livestock_calendar_events_touch before update on public.livestock_calendar_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('livestock_calendar_events', true);

create table public.administrative_deadlines (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  deadline date not null,
  territory text not null,
  validity_year integer not null,
  official_url text not null check (official_url ~ '^https://'),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger administrative_deadlines_touch before update on public.administrative_deadlines for each row execute function public.touch_updated_at();

select public.apply_reference_policies('administrative_deadlines', true);

create table public.professional_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_type text not null,
  starts_on date not null,
  ends_on date,
  territory text,
  url text check (url ~ '^https://'),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger professional_events_touch before update on public.professional_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('professional_events', true);

create table public.user_calendar_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  starts_on date not null,
  ends_on date,
  notes text,
  linked_virtual_farm uuid references public.virtual_farms(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_calendar_entries_touch before update on public.user_calendar_entries for each row execute function public.touch_updated_at();

create index user_calendar_entries_user_idx on public.user_calendar_entries (user_id);

select public.apply_owner_policies('user_calendar_entries');

create table public.user_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  entry_id uuid references public.user_calendar_entries(id) on delete cascade,
  remind_at timestamptz not null,
  sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_reminders_touch before update on public.user_reminders for each row execute function public.touch_updated_at();

create index user_reminders_user_idx on public.user_reminders (user_id);

select public.apply_owner_policies('user_reminders');


-- MODULE 9 — Lieux agricoles (aucune localisation précise d'exploitation privée publiée automatiquement)

create table public.agricultural_place_types (
  id text primary key check (id ~ '^[a-z_]+$'),
  label text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_place_types_touch before update on public.agricultural_place_types for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_place_types', false);

create table public.agricultural_places (
  id uuid primary key default gen_random_uuid(),
  type_id text not null references public.agricultural_place_types(id),
  name text not null,
  presentation text,
  activities text[] not null default '{}',
  productions text[] not null default '{}',
  territory text,
  website text check (website ~ '^https://'),
  public_contact text,
  opening_hours text,
  is_private_farm boolean not null default false,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_places_touch before update on public.agricultural_places for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_places', true);

create table public.agricultural_place_profiles (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  history text,
  practices text,
  buildings text,
  machines text,
  environment text,
  jobs text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger agricultural_place_profiles_touch before update on public.agricultural_place_profiles for each row execute function public.touch_updated_at();

select public.apply_reference_policies('agricultural_place_profiles', true);

create table public.place_locations (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null unique references public.agricultural_places(id) on delete cascade,
  geom geometry(Point, 4326) not null,
  precision text not null default 'commune' check (precision in ('exacte','commune','departement')),
  publish_exact boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_locations_touch before update on public.place_locations for each row execute function public.touch_updated_at();

create index place_locations_geom_idx on public.place_locations using gist (geom);
alter table public.place_locations enable row level security;
-- Les coordonnées exactes d'une exploitation privée ne sont lisibles que si sa publication a été explicitement autorisée.
create policy place_locations_read on public.place_locations for select using (
  public.is_editor() or precision <> 'exacte' or publish_exact
  or not exists (select 1 from public.agricultural_places p where p.id = place_id and p.is_private_farm));
create policy place_locations_write on public.place_locations for all using (public.is_editor()) with check (public.is_editor());

create table public.place_media (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  media_type text not null check (media_type in ('photo','video')),
  url text not null,
  credit text not null,
  authorised boolean not null check (authorised),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_media_touch before update on public.place_media for each row execute function public.touch_updated_at();

select public.apply_reference_policies('place_media', true);

create table public.place_sources (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  title text not null,
  url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_sources_touch before update on public.place_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('place_sources', false);

create table public.place_verifications (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  verified_by text not null,
  method text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_verifications_touch before update on public.place_verifications for each row execute function public.touch_updated_at();

select public.apply_reference_policies('place_verifications', false);

create table public.place_contributions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  place_id uuid references public.agricultural_places(id) on delete cascade,
  proposal jsonb not null,
  contribution_type text not null check (contribution_type in ('creation','mise_a_jour','signalement','suppression')),
  status text not null default 'en_attente' check (status in ('en_attente','publie','masque','rejete')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_contributions_touch before update on public.place_contributions for each row execute function public.touch_updated_at();

select public.apply_moderated_policies('place_contributions');

create table public.place_events (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  title text not null,
  starts_on date not null,
  ends_on date,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_events_touch before update on public.place_events for each row execute function public.touch_updated_at();

select public.apply_reference_policies('place_events', true);

create table public.place_access_permissions (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.agricultural_places(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('gestionnaire','contributeur')),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger place_access_permissions_touch before update on public.place_access_permissions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('place_access_permissions', false);


-- MODULE 10 — Parcours d'apprentissage (attestations de réussite AgriTerre, jamais des diplômes)

create table public.learning_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  level text not null default 'decouverte',
  interests text[] not null default '{}',
  prior_knowledge text,
  goals text,
  weekly_minutes integer check (weekly_minutes >= 0),
  preferences text[] not null default '{}',
  unique (user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_profiles_touch before update on public.learning_profiles for each row execute function public.touch_updated_at();

create index learning_profiles_user_idx on public.learning_profiles (user_id);

select public.apply_owner_policies('learning_profiles');

create table public.learning_path_modules (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  position integer not null,
  title text not null,
  objectives text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_path_modules_touch before update on public.learning_path_modules for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_path_modules', true);

create table public.learning_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.learning_path_modules(id) on delete cascade,
  position integer not null,
  title text not null,
  content_url text not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_lessons_touch before update on public.learning_lessons for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_lessons', true);

create table public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.learning_lessons(id) on delete cascade,
  resource_type text not null check (resource_type in ('document','video','article','fiche','experience','source')),
  title text not null,
  url text not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_resources_touch before update on public.learning_resources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_resources', true);

create table public.learning_exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.learning_lessons(id) on delete cascade,
  exercise_type text not null check (exercise_type in ('qcm','reflexion','exercice','etude_de_cas','tp_virtuel')),
  statement text not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_exercises_touch before update on public.learning_exercises for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_exercises', true);

create table public.learning_quizzes (
  id uuid primary key default gen_random_uuid(),
  module_id uuid references public.learning_path_modules(id) on delete cascade,
  title text not null,
  pass_mark numeric not null default 0.7,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_quizzes_touch before update on public.learning_quizzes for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_quizzes', true);

create table public.learning_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.learning_quizzes(id) on delete cascade,
  question text not null,
  explanation text not null,
  source_url text,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_questions_touch before update on public.learning_questions for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_questions', true);

create table public.learning_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.learning_questions(id) on delete cascade,
  answer text not null,
  is_correct boolean not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_answers_touch before update on public.learning_answers for each row execute function public.touch_updated_at();

select public.apply_reference_policies('learning_answers', false);

create table public.learning_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quiz_id uuid not null references public.learning_quizzes(id) on delete cascade,
  score numeric not null check (score between 0 and 1),
  answers jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger learning_attempts_touch before update on public.learning_attempts for each row execute function public.touch_updated_at();

create index learning_attempts_user_idx on public.learning_attempts (user_id);

select public.apply_owner_policies('learning_attempts');

create table public.user_learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.learning_lessons(id) on delete cascade,
  completed_at timestamptz,
  unique (user_id, lesson_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_learning_progress_touch before update on public.user_learning_progress for each row execute function public.touch_updated_at();

create index user_learning_progress_user_idx on public.user_learning_progress (user_id);

select public.apply_owner_policies('user_learning_progress');

create table public.user_saved_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  resource_kind text not null check (resource_kind in ('metier','formation','document','video','article','source','question','projet','note')),
  title text not null,
  url text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_saved_resources_touch before update on public.user_saved_resources for each row execute function public.touch_updated_at();

create index user_saved_resources_user_idx on public.user_saved_resources (user_id);

select public.apply_owner_policies('user_saved_resources');

create table public.user_learning_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  goal text not null,
  target_date date,
  achieved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_learning_goals_touch before update on public.user_learning_goals for each row execute function public.touch_updated_at();

create index user_learning_goals_user_idx on public.user_learning_goals (user_id);

select public.apply_owner_policies('user_learning_goals');

create table public.user_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id uuid not null references public.learning_paths(id),
  kind text not null check (kind in ('participation','reussite')),
  verified_by_agriterre boolean not null default true check (verified_by_agriterre),
  wording text not null default 'Attestation AgriTerre — ne constitue pas un diplôme officiel.',
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_certificates_touch before update on public.user_certificates for each row execute function public.touch_updated_at();

alter table public.user_certificates enable row level security;
-- Délivrées uniquement par le serveur (clé service) après vérification ; lecture par leur titulaire.
create policy user_certificates_read on public.user_certificates for select using (user_id = auth.uid() or public.is_admin());


-- MODULE 11 — Comparateur universel

create table public.comparison_categories (
  id text primary key check (id ~ '^[a-z_]+$'),
  label text not null,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_categories_touch before update on public.comparison_categories for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_categories', false);

create table public.comparison_templates (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.comparison_categories(id),
  title text not null,
  description text,
  config jsonb not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_templates_touch before update on public.comparison_templates for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_templates', true);

create table public.comparison_subjects (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.comparison_categories(id),
  code text not null,
  label text not null,
  unique (category_id, code),
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_subjects_touch before update on public.comparison_subjects for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_subjects', true);

create table public.comparison_metrics (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  unit text not null,
  method text not null,
  comparable_across text not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_metrics_touch before update on public.comparison_metrics for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_metrics', true);

create table public.comparison_datasets (
  id uuid primary key default gen_random_uuid(),
  metric_id uuid not null references public.comparison_metrics(id) on delete cascade,
  dataset_id uuid references public.datasets(id),
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_datasets_touch before update on public.comparison_datasets for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_datasets', false);

create table public.comparison_sources (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.comparison_templates(id) on delete cascade,
  citation text not null,
  url text,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_sources_touch before update on public.comparison_sources for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_sources', false);

create table public.comparison_explanations (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.comparison_templates(id) on delete cascade,
  limits text not null,
  body text not null,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_explanations_touch before update on public.comparison_explanations for each row execute function public.touch_updated_at();

select public.apply_reference_policies('comparison_explanations', true);

create table public.comparison_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  template_id uuid references public.comparison_templates(id),
  subjects text[] not null,
  metrics text[] not null,
  period_from text,
  period_to text,
  result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger comparison_runs_touch before update on public.comparison_runs for each row execute function public.touch_updated_at();

create index comparison_runs_user_idx on public.comparison_runs (user_id);

select public.apply_owner_policies('comparison_runs');


-- MODULE 12 — AgriTerre Assistant (orchestrateur)

alter table public.ai_conversations add column if not exists title text, add column if not exists archived boolean not null default false;

create table public.ai_orchestration_rules (
  id uuid primary key default gen_random_uuid(),
  assistant_id text not null references public.ai_assistants(id) on delete cascade,
  keywords text[] not null,
  priority integer not null default 0,
  sources jsonb not null default '[]'::jsonb, verification_status text not null default 'a_verifier' check (verification_status in ('verifie','a_verifier','ancien','incomplet','conteste','indisponible')), verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger ai_orchestration_rules_touch before update on public.ai_orchestration_rules for each row execute function public.touch_updated_at();

select public.apply_reference_policies('ai_orchestration_rules', false);

create table public.ai_orchestration_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid references public.ai_conversations(id) on delete cascade,
  selected_assistants text[] not null,
  response_mode text not null,
  tokens_in integer,
  tokens_out integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger ai_orchestration_logs_touch before update on public.ai_orchestration_logs for each row execute function public.touch_updated_at();

create index ai_orchestration_logs_user_idx on public.ai_orchestration_logs (user_id);

select public.apply_owner_policies('ai_orchestration_logs');

create table public.ai_quotas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  period_start date not null,
  requests integer not null default 0,
  unique (user_id, period_start),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger ai_quotas_touch before update on public.ai_quotas for each row execute function public.touch_updated_at();

create index ai_quotas_user_idx on public.ai_quotas (user_id);

select public.apply_owner_policies('ai_quotas');
