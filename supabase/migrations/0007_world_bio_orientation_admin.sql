-- =====================================================================
-- AgriTerre — 0007 : monde, comparaisons, AgriBio, AgriOrientation, administration
-- =====================================================================

create table public.continents (
  code text primary key check (code in ('EU','AF','AS','NA','SA','OC','AN')),
  name text not null
);
insert into public.continents values ('EU','Europe'),('AF','Afrique'),('AS','Asie'),('NA','Amérique du Nord'),('SA','Amérique du Sud'),('OC','Océanie'),('AN','Antarctique');

create table public.countries (
  iso3 text primary key check (iso3 ~ '^[A-Z]{3}$'),
  iso2 text unique check (iso2 ~ '^[A-Z]{2}$'),
  name_fr text not null,
  continent_code text not null references public.continents(code),
  eu_member boolean not null default false,
  centroid geography(Point, 4326)
);

create table public.agricultural_regions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,                -- code INSEE région, département, ou identifiant de bassin
  region_type text not null check (region_type in ('region','departement','bassin_production','petite_region_agricole','zone_mondiale')),
  name text not null,
  country_iso3 text references public.countries(iso3),
  geom geometry(MultiPolygon, 4326),
  description text,
  main_productions text[] not null default '{}',
  sources jsonb not null default '[]'::jsonb,
  editorial_status public.editorial_status not null default 'a_verifier'
);
create index agricultural_regions_gix on public.agricultural_regions using gist (geom);

create table public.country_agricultural_profiles (
  country_iso3 text primary key references public.countries(iso3) on delete cascade,
  summary text,
  agricultural_policy text,
  environmental_issues text,
  research_bodies text,
  sources jsonb not null default '[]'::jsonb,
  verified_at date,
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.international_agricultural_organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  acronym text,
  founded_year smallint,
  headquarters text,
  missions text,
  competences text,
  official_url text not null,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.international_trade_data (
  id bigserial primary key,
  reporter_iso3 text not null references public.countries(iso3),
  partner_iso3 text,                         -- null = monde
  product_code text not null,
  product_label text,
  flow text not null check (flow in ('export','import')),
  year smallint not null,
  value numeric, value_unit text,
  quantity numeric, quantity_unit text,
  source_id text references public.sources(id),
  source_url text not null,
  retrieved_at timestamptz not null default now()
);

create table public.country_production_data (
  id bigserial primary key,
  country_iso3 text not null references public.countries(iso3),
  item text not null,
  element text not null check (element in ('production','surface_recoltee','rendement','cheptel')),
  year smallint not null,
  value numeric, unit text not null,
  value_nature text not null default 'mesure' check (value_nature in ('mesure','estimation','provisoire','modelise')),
  source_id text references public.sources(id),
  source_url text not null,
  retrieved_at timestamptz not null default now(),
  unique (country_iso3, item, element, year, source_id)
);

-- Comparaisons
create table public.indicator_definitions (
  code text primary key,
  label text not null,
  unit text not null,
  theme text not null,
  definition text,
  provider_source_id text references public.sources(id)
);
create table public.indicator_methodologies (
  id uuid primary key default gen_random_uuid(),
  indicator_code text not null references public.indicator_definitions(code) on delete cascade,
  description text not null,
  limits text,
  url text
);
create table public.indicator_sources (
  indicator_code text references public.indicator_definitions(code) on delete cascade,
  source_id text references public.sources(id) on delete cascade,
  primary key (indicator_code, source_id)
);
create table public.indicator_values (
  id bigserial primary key,
  indicator_code text not null references public.indicator_definitions(code),
  territory_code text not null,
  year smallint not null,
  value numeric,
  value_nature text not null default 'mesure',
  source_url text not null,
  retrieved_at timestamptz not null default now(),
  unique (indicator_code, territory_code, year)
);
create table public.historical_series (
  id uuid primary key default gen_random_uuid(),
  indicator_code text not null references public.indicator_definitions(code),
  territory_code text not null,
  first_year smallint, last_year smallint,
  break_notes text
);
create table public.statistical_datasets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_id text references public.sources(id),
  url text not null,
  licence text,
  vintage text,                    -- millésime
  imported_at timestamptz,
  status public.source_status not null default 'a_verifier'
);
create table public.comparison_presets (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  indicator_code text not null,
  territories text[] not null,
  from_year smallint, to_year smallint
);
create table public.comparison_results (
  id uuid primary key default gen_random_uuid(),
  preset_id uuid references public.comparison_presets(id) on delete cascade,
  computed_at timestamptz not null default now(),
  payload jsonb not null
);
create table public.production_systems (
  id text primary key,
  label text not null,
  description text
);
insert into public.production_systems values
  ('bio','Agriculture biologique',null),('conventionnel','Agriculture conventionnelle',null),
  ('labour','Travail du sol avec labour',null),('sans_labour','Techniques sans labour / semis direct',null),
  ('irrigue','Agriculture irriguée',null),('pluvial','Agriculture pluviale',null),
  ('monoculture','Monoculture',null),('rotation','Rotations diversifiées',null),
  ('ogm','Cultures génétiquement modifiées',null),('non_ogm','Cultures non génétiquement modifiées',null);
create table public.agronomic_comparison_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  authors text not null,
  journal text,
  year smallint not null,
  doi text,
  url text not null,
  study_type text check (study_type in ('meta_analyse','revue','essai_longue_duree','enquete','modelisation','rapport_expertise')),
  system_a text references public.production_systems(id),
  system_b text references public.production_systems(id),
  main_findings text not null,
  limits text,
  editorial_status public.editorial_status not null default 'a_verifier'
);
create table public.production_system_comparisons (
  id uuid primary key default gen_random_uuid(),
  system_a text not null references public.production_systems(id),
  system_b text not null references public.production_systems(id),
  indicator text not null,
  context text not null,
  result_summary text not null,
  study_ids uuid[] not null check (cardinality(study_ids) >= 1),
  editorial_status public.editorial_status not null default 'a_verifier'
);

-- AgriBio
create table public.organic_topics (id text primary key, title text not null, body text, sources jsonb not null default '[]'::jsonb, editorial_status public.editorial_status not null default 'a_verifier');
create table public.organic_regulations (
  id uuid primary key default gen_random_uuid(),
  regulation_id uuid references public.regulations(id) on delete cascade,
  scope text check (scope in ('UE','France')),
  topic text
);
create table public.organic_certifications (id text primary key, name text not null, owner text, mandatory boolean, description text, official_url text);
create table public.organic_certification_bodies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,                       -- code de l'organisme (ex. FR-BIO-xx)
  accreditation_url text,
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);
comment on table public.organic_certification_bodies is 'À alimenter uniquement depuis la liste officielle de l''INAO.';
create table public.organic_production_guides (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, production text, body jsonb, sources jsonb not null default '[]'::jsonb, editorial_status public.editorial_status not null default 'en_redaction');
create table public.organic_farms_data (id bigserial primary key, territory_code text not null, year smallint not null, farms integer, area_ha numeric, area_in_conversion_ha numeric, source_url text not null, unique (territory_code, year));
create table public.organic_market_data (id bigserial primary key, territory_code text not null, year smallint not null, indicator text not null, value numeric, unit text not null, source_url text not null);
create table public.organic_aids (id uuid primary key default gen_random_uuid(), aid_id uuid references public.agricultural_aids(id) on delete cascade, note text);
create table public.organic_sources (source_id text primary key references public.sources(id) on delete cascade, priority smallint not null default 0);
create table public.organic_ai_knowledge (id uuid primary key default gen_random_uuid(), document_id uuid references public.documents(id) on delete cascade, topic text);

-- AgriOrientation
create table public.career_categories (id text primary key, label text not null, description text);
create table public.careers (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_id text not null references public.career_categories(id),
  description text,
  missions text[], workplaces text[], sectors text[],
  technical_skills text[], scientific_skills text[], human_qualities text[],
  working_conditions text, constraints text,
  min_diploma text, usual_paths text, alternative_paths text,
  study_length text, prerequisites text, useful_subjects text[],
  outlets text, career_progression text,
  is_future_job boolean not null default false,
  future_rationale text,
  sources jsonb not null default '[]'::jsonb,
  verified_at date,
  editorial_status public.editorial_status not null default 'en_redaction'
);
create table public.career_skills (career_id uuid references public.careers(id) on delete cascade, skill text not null, skill_type text check (skill_type in ('technique','scientifique','humaine')), primary key (career_id, skill));
create table public.career_tasks (career_id uuid references public.careers(id) on delete cascade, task text not null, primary key (career_id, task));
create table public.career_outlooks (id uuid primary key default gen_random_uuid(), career_id uuid references public.careers(id) on delete cascade, summary text not null, data_year smallint not null, source_url text not null);
comment on table public.career_outlooks is 'Perspectives d''emploi : uniquement avec données récentes et sourcées.';
create table public.career_sources (career_id uuid references public.careers(id) on delete cascade, source_id text references public.sources(id) on delete cascade, primary key (career_id, source_id));
create table public.qualifications (id text primary key, label text not null, level_rncp smallint check (level_rncp between 3 and 8), description text);
create table public.diplomas (
  id text primary key, label text not null, qualification_id text references public.qualifications(id),
  duration text, access_conditions text, description text, official_url text
);
create table public.educational_institutions (
  id uuid primary key default gen_random_uuid(),
  uai text unique check (uai ~ '^[0-9]{7}[A-Z]$'),   -- identifiant officiel des établissements
  name text not null,
  institution_type text,
  public_status text check (public_status in ('public','prive_sous_contrat','prive_hors_contrat')),
  official_url text,
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);
create table public.institution_locations (institution_id uuid primary key references public.educational_institutions(id) on delete cascade, city text not null, postcode text, location geography(Point, 4326));
create table public.educational_programs (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.educational_institutions(id) on delete cascade,
  diploma_id text references public.diplomas(id),
  title text not null,
  specialty text,
  duration text, apprenticeship boolean,
  programme_summary text, skills text[],
  official_url text,
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);
create table public.program_admissions (program_id uuid primary key references public.educational_programs(id) on delete cascade, conditions text, via_parcoursup boolean, source_url text);
create table public.program_outcomes (program_id uuid references public.educational_programs(id) on delete cascade, outcome text not null, outcome_type text check (outcome_type in ('emploi','poursuite_etudes')), primary key (program_id, outcome));
create table public.program_careers (program_id uuid references public.educational_programs(id) on delete cascade, career_id uuid references public.careers(id) on delete cascade, primary key (program_id, career_id));
create table public.parcoursup_programs (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.educational_programs(id) on delete cascade,
  campaign smallint not null,
  parcoursup_code text not null,           -- identifiant officiel issu des données ouvertes Parcoursup UNIQUEMENT
  source_dataset_url text not null,
  imported_at timestamptz not null default now(),
  unique (campaign, parcoursup_code)
);
comment on table public.parcoursup_programs is 'Jamais d''identifiant inventé : import exclusivement depuis les jeux de données ouverts officiels.';
create table public.parcoursup_links (
  id uuid primary key default gen_random_uuid(),
  parcoursup_program_id uuid references public.parcoursup_programs(id) on delete cascade,
  url text not null check (url ~ '^https://(dossier\.parcoursup\.fr|www\.parcoursup\.gouv\.fr)/'),
  verified_at date,
  last_http_status smallint
);
create table public.orientation_questions (id uuid primary key default gen_random_uuid(), prompt text not null, position smallint not null);
create table public.orientation_answers (id uuid primary key default gen_random_uuid(), question_id uuid not null references public.orientation_questions(id) on delete cascade, label text not null, category_weights jsonb not null default '{}'::jsonb);
create table public.orientation_profiles (user_id uuid primary key references auth.users(id) on delete cascade, answers jsonb not null default '{}'::jsonb, suggested_categories text[], updated_at timestamptz not null default now());
create table public.user_saved_careers (user_id uuid references auth.users(id) on delete cascade, career_slug text not null, note text, created_at timestamptz not null default now(), primary key (user_id, career_slug));
create table public.user_saved_programs (user_id uuid references auth.users(id) on delete cascade, program_ref text not null, note text, created_at timestamptz not null default now(), primary key (user_id, program_ref));
create table public.user_orientation_projects (user_id uuid primary key references auth.users(id) on delete cascade, interests text, questions text[], compared_paths jsonb not null default '[]'::jsonb, updated_at timestamptz not null default now());
create table public.orientation_deadlines (id uuid primary key default gen_random_uuid(), campaign smallint not null, label text not null, deadline_date date not null, official_url text not null, verified_at date);

-- Administration
create table public.audit_logs (
  id bigserial primary key,
  actor_id uuid,
  action text not null,
  table_name text,
  record_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_idx on public.audit_logs (created_at desc);
create table public.system_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now(), updated_by uuid);
create table public.import_jobs (id uuid primary key default gen_random_uuid(), job_type text not null, source_id text references public.sources(id), status text not null default 'en_attente' check (status in ('en_attente','en_cours','termine','erreur')), rows_imported integer default 0, error text, started_at timestamptz, finished_at timestamptz, created_at timestamptz not null default now());
create table public.data_quality_checks (
  id bigserial primary key,
  target_table text not null,
  target_id text,
  check_type text not null check (check_type in ('donnee_manquante','doublon','valeur_anormale','unite_incompatible','date_incoherente','source_inaccessible','donnee_ancienne','definition_differente')),
  severity text not null default 'info' check (severity in ('info','avertissement','erreur')),
  message text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.api_usage (id bigserial primary key, provider text not null, day date not null default current_date, requests integer not null default 0, errors integer not null default 0, unique (provider, day));
create table public.error_logs (id bigserial primary key, context text not null, message text not null, details jsonb, created_at timestamptz not null default now());

-- Journalisation des actions sensibles
create or replace function public.audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (actor_id, action, table_name, record_id, details)
  values (auth.uid(), tg_op, tg_table_name,
          coalesce((case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end)->>'id', null),
          case when tg_op = 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)) else null end);
  return coalesce(new, old);
end $$;
create trigger audit_profiles after update of role on public.profiles for each row execute function public.audit_trigger();
create trigger audit_sources after insert or update or delete on public.sources for each row execute function public.audit_trigger();
create trigger audit_moderation after insert on public.moderation_actions for each row execute function public.audit_trigger();
create trigger audit_ai_instructions after insert or update on public.ai_instructions for each row execute function public.audit_trigger();
create trigger audit_statements after insert or update or delete on public.organization_statements for each row execute function public.audit_trigger();
create trigger audit_regulations after insert or update or delete on public.regulations for each row execute function public.audit_trigger();

-- RLS
select public.apply_reference_policies(t) from unnest(array[
  'agricultural_regions','country_agricultural_profiles','international_agricultural_organizations','agronomic_comparison_studies',
  'production_system_comparisons','organic_topics','organic_certification_bodies','organic_production_guides','careers',
  'educational_institutions','educational_programs'
]) as t;
select public.apply_reference_policies(t, false) from unnest(array[
  'continents','countries','international_trade_data','country_production_data','indicator_definitions','indicator_methodologies',
  'indicator_sources','indicator_values','historical_series','statistical_datasets','comparison_presets','comparison_results',
  'production_systems','organic_regulations','organic_certifications','organic_farms_data','organic_market_data','organic_aids',
  'organic_sources','organic_ai_knowledge','career_categories','career_skills','career_tasks','career_outlooks','career_sources',
  'qualifications','diplomas','institution_locations','program_admissions','program_outcomes','program_careers',
  'parcoursup_programs','parcoursup_links','orientation_questions','orientation_answers','orientation_deadlines'
]) as t;

do $$
declare t text;
begin
  foreach t in array array['orientation_profiles','user_saved_careers','user_saved_programs','user_orientation_projects'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_own', t);
  end loop;
  foreach t in array array['audit_logs','system_settings','import_jobs','data_quality_checks','api_usage','error_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (public.is_admin())', t || '_admin_read', t);
  end loop;
end $$;
create policy system_settings_admin_write on public.system_settings for all using (public.is_admin()) with check (public.is_admin());
create policy data_quality_editor on public.data_quality_checks for all using (public.is_editor()) with check (public.is_editor());
create policy import_jobs_editor on public.import_jobs for all using (public.has_permission('sources.manage')) with check (public.has_permission('sources.manage'));

-- Stockage : buckets privés (exécuté seulement si le schéma storage de Supabase existe)
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public) values ('farm-documents','farm-documents', false) on conflict do nothing;
    insert into storage.buckets (id, name, public) values ('documents','documents', false) on conflict do nothing;
    insert into storage.buckets (id, name, public) values ('community-media','community-media', false) on conflict do nothing;
  end if;
end $$;
