-- =====================================================================
-- AgriTerre — 0006 : statistiques, réglementation et aides, institutions,
-- organisations, revendications
-- Règle : toute valeur porte une année/période, un territoire, une unité,
-- une source et une méthode ; aucune donnée sans provenance.
-- =====================================================================

create table public.agricultural_indicators (
  id bigserial primary key,
  indicator_code text not null,
  territory_type text not null check (territory_type in ('pays','region','departement','ue','monde','continent')),
  territory_code text not null,
  period text not null,                 -- '2024', '2023-T4', '2020-2022'
  value numeric,
  unit text not null,
  value_nature text not null default 'mesure' check (value_nature in ('mesure','estimation','provisoire','modelise','projection')),
  source_id text references public.sources(id),
  source_url text not null,
  methodology_note text,
  retrieved_at timestamptz not null default now(),
  unique (indicator_code, territory_type, territory_code, period, source_id)
);

create table public.market_prices (
  id bigserial primary key,
  product text not null,
  market text not null,
  price_date date not null,
  price numeric not null,
  currency text not null default 'EUR',
  unit text not null,                   -- '€/t', '€/kg vif'…
  price_type text check (price_type in ('spot','moyen','a_terme','producteur','consommateur')),
  source_id text references public.sources(id),
  source_url text not null,
  retrieved_at timestamptz not null default now(),
  unique (product, market, price_date, price_type)
);

create type public.legal_status as enum ('proposition','adopte','promulgue','publie','en_vigueur','modifie','abroge');

create table public.regulations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  reference text,                       -- ex. « Règlement (UE) 2018/848 »
  jurisdiction text not null check (jurisdiction in ('UE','France','region','international')),
  domain text not null,
  legal_status public.legal_status not null,
  status_date date,
  adopted_on date, published_on date, in_force_on date, repealed_on date,
  summary text,
  official_url text not null check (official_url ~ '^https://'),
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.regulation_versions (
  id uuid primary key default gen_random_uuid(),
  regulation_id uuid not null references public.regulations(id) on delete cascade,
  version_label text not null,
  legal_status public.legal_status not null,
  effective_from date,
  change_summary text,
  official_url text,
  created_at timestamptz not null default now()
);

create table public.agricultural_aids (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  programme text,                        -- PAC 1er pilier, 2nd pilier, national, régional…
  managing_body text,
  beneficiaries text,
  territory text not null,
  legal_status public.legal_status not null default 'en_vigueur',
  period_start date, period_end date,
  summary text,
  official_url text not null check (official_url ~ '^https://'),
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.aid_conditions (
  id uuid primary key default gen_random_uuid(),
  aid_id uuid not null references public.agricultural_aids(id) on delete cascade,
  condition text not null,
  is_mandatory boolean not null default true,
  source_url text
);

create table public.deadlines (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  deadline_date date not null,
  category text check (category in ('pac','fiscal','social','parcoursup','bio','environnement','autre')),
  territory text,
  related_aid_id uuid references public.agricultural_aids(id) on delete set null,
  official_url text not null,
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);

-- Institutions
create table public.institution_types (
  id text primary key,
  label text not null
);
insert into public.institution_types values
  ('administration','Administration centrale'),('service_deconcentre','Service déconcentré de l''État'),
  ('etablissement_public','Établissement public'),('organisme_consulaire','Organisme consulaire'),
  ('organisme_professionnel','Organisme professionnel'),('institut_recherche','Institut de recherche'),
  ('institut_technique','Institut technique agricole'),('gip','Groupement d''intérêt public'),
  ('organisme_securite_sociale','Organisme de protection sociale'),('societe','Société'),('international','Organisation internationale');

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  acronym text,
  type_id text not null references public.institution_types(id),
  legal_status text,
  creation_year smallint,
  scope text,                           -- national, régional, européen, international
  description text,
  organisation text,
  official_url text not null check (official_url ~ '^https://'),
  headquarters_city text,
  headquarters geography(Point, 4326),  -- siège (ville), donnée publique
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier',
  sources jsonb not null default '[]'::jsonb
);

create table public.institution_missions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  mission text not null,
  source_url text
);

create table public.institution_publications (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  title text not null,
  url text not null,
  published_on date
);

-- Organisations (syndicats, organisations professionnelles, ONG, associations)
create table public.organization_types (
  id text primary key,
  label text not null
);
insert into public.organization_types values
  ('syndicat','Syndicat agricole'),('organisation_professionnelle','Organisation professionnelle'),
  ('cooperative','Coopération agricole'),('interprofession','Interprofession'),('ong','ONG'),
  ('association','Association'),('fondation','Fondation'),('entreprise','Entreprise'),('organisme_public','Organisme public');

create table public.agricultural_organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  acronym text,
  type_id text not null references public.organization_types(id),
  legal_status text,
  creation_year smallint,
  geographic_scope text,
  description text,
  official_url text not null check (official_url ~ '^https://'),
  affiliations text[] not null default '{}',
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.organization_sources (
  organization_id uuid references public.agricultural_organizations(id) on delete cascade,
  source_id text references public.sources(id) on delete cascade,
  primary key (organization_id, source_id)
);

create table public.demand_topics (
  id text primary key,
  label text not null
);
insert into public.demand_topics values
  ('revenus','Revenus'),('prix','Prix agricoles'),('couts_production','Coûts de production'),('charges','Charges'),
  ('pac','PAC'),('normes_environnementales','Normes environnementales'),('eau','Eau'),('irrigation','Irrigation'),
  ('foncier','Foncier'),('installation','Installation'),('retraites','Retraites agricoles'),('fiscalite','Fiscalité'),
  ('importations','Importations'),('accords_commerciaux','Accords commerciaux'),('phytosanitaires','Produits phytosanitaires'),
  ('elevage','Élevage'),('bien_etre_animal','Bien-être animal'),('bio','Bio'),('ogm','OGM'),
  ('souverainete','Souveraineté alimentaire'),('simplification','Simplification administrative');

-- Une position n'existe QUE si elle est adossée à une déclaration sourcée
create table public.organization_statements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.agricultural_organizations(id) on delete cascade,
  topic_id text not null references public.demand_topics(id),
  statement_date date not null,
  statement_type text not null check (statement_type in ('communique','position_officielle','motion_congres','rapport','declaration_individuelle','interview')),
  speaker text,                          -- si déclaration individuelle
  is_official_position boolean not null,
  summary text not null,                 -- résumé fidèle, sans interprétation
  quote text,                            -- citation exacte si disponible
  source_url text not null check (source_url ~ '^https?://'),
  archived_url text,
  verified_by uuid references auth.users(id),
  verified_at date,
  editorial_status public.editorial_status not null default 'a_verifier',
  created_at timestamptz not null default now(),
  check (statement_type <> 'declaration_individuelle' or is_official_position = false)
);
create index organization_statements_idx on public.organization_statements (topic_id, statement_date desc);

create table public.organization_positions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.agricultural_organizations(id) on delete cascade,
  topic_id text not null references public.demand_topics(id),
  position_summary text not null,
  based_on_statement_ids uuid[] not null check (cardinality(based_on_statement_ids) >= 1),
  as_of date not null,
  editorial_status public.editorial_status not null default 'a_verifier',
  unique (organization_id, topic_id, as_of)
);

create table public.organization_campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.agricultural_organizations(id) on delete cascade,
  title text not null,
  started_on date, ended_on date,
  description text,
  source_url text not null,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.agricultural_demands (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  topic_id text not null references public.demand_topics(id),
  first_expressed_on date,
  context text,
  problem text,
  demands text,
  arguments text,
  progress_status text not null default 'en_debat' check (progress_status in ('en_debat','reponse_annoncee','mesure_adoptee','mesure_appliquee','rejetee','abandonnee')),
  editorial_status public.editorial_status not null default 'a_verifier',
  updated_at timestamptz not null default now()
);

create table public.demand_organizations (
  demand_id uuid references public.agricultural_demands(id) on delete cascade,
  organization_id uuid references public.agricultural_organizations(id) on delete cascade,
  primary key (demand_id, organization_id)
);

create table public.demand_statements (
  demand_id uuid references public.agricultural_demands(id) on delete cascade,
  statement_id uuid references public.organization_statements(id) on delete cascade,
  primary key (demand_id, statement_id)
);

create table public.public_responses (
  id uuid primary key default gen_random_uuid(),
  demand_id uuid not null references public.agricultural_demands(id) on delete cascade,
  response_date date not null,
  actor text not null,                   -- gouvernement, ministère, Commission…
  nature text not null check (nature in ('annonce','projet_de_texte','texte_adopte','refus','concertation')),
  summary text not null,
  source_url text not null
);

create table public.policy_measures (
  id uuid primary key default gen_random_uuid(),
  demand_id uuid references public.agricultural_demands(id) on delete set null,
  regulation_id uuid references public.regulations(id) on delete set null,
  title text not null,
  legal_status public.legal_status not null,
  status_date date,
  source_url text not null
);

create table public.debate_sources (
  id uuid primary key default gen_random_uuid(),
  demand_id uuid not null references public.agricultural_demands(id) on delete cascade,
  source_category text not null check (source_category in ('institution','recherche','syndicat','organisation_pro','ong','presse')),
  title text not null,
  url text not null,
  published_on date
);

create table public.debate_timelines (
  id uuid primary key default gen_random_uuid(),
  demand_id uuid not null references public.agricultural_demands(id) on delete cascade,
  event_date date not null,
  event_type text not null check (event_type in ('fait','declaration','revendication','annonce','analyse','texte_adopte')),
  description text not null,
  source_url text not null
);

select public.apply_reference_policies(t) from unnest(array[
  'regulations','agricultural_aids','deadlines','institutions','agricultural_organizations',
  'organization_statements','organization_positions','organization_campaigns','agricultural_demands'
]) as t;
select public.apply_reference_policies(t, false) from unnest(array[
  'agricultural_indicators','market_prices','regulation_versions','aid_conditions','institution_types','institution_missions',
  'institution_publications','organization_types','organization_sources','demand_topics','demand_organizations',
  'demand_statements','public_responses','policy_measures','debate_sources','debate_timelines'
]) as t;
