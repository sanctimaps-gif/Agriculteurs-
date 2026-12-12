-- =====================================================================
-- AgriTerre — 0003 : encyclopédie (cultures, élevage, matériel) et éducation
-- Colonnes éditoriales communes : editorial_status, verified_at, sources (jsonb
-- tableau de {title,url,publisher,date}). Les contenus livrés dans le dépôt
-- (src/content) peuvent être importés ici par scripts/seed.
-- =====================================================================

create type public.editorial_status as enum ('publie','en_redaction','a_verifier');
create type public.content_level as enum ('decouverte','approfondissement','scientifique','professionnel');

create table public.crops (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  common_name text not null,
  scientific_name text,
  botanical_family text,
  category text not null,               -- cereale, oleagineux, proteagineux, industrielle, fourragere, vigne, arboriculture, legume…
  origin text,
  summary text,
  content jsonb not null default '{}'::jsonb,   -- sections structurées par niveau (27 rubriques de fiche)
  editorial_status public.editorial_status not null default 'en_redaction',
  verified_at date,
  sources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger crops_touch before update on public.crops for each row execute function public.touch_updated_at();

create table public.crop_varieties (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  name text not null,
  catalogue text check (catalogue in ('francais','europeen','autre')),
  registration_year smallint,
  traits jsonb not null default '{}'::jsonb,
  source_url text,
  editorial_status public.editorial_status not null default 'a_verifier',
  unique (crop_id, name)
);

create table public.crop_cycles (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  stage_order smallint not null,
  stage_name text not null,
  bbch_code text,
  description text,
  editorial_status public.editorial_status not null default 'publie',
  unique (crop_id, stage_order)
);

create table public.crop_calendars (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  zone text not null default 'France métropolitaine',
  operation text not null check (operation in ('semis','plantation','floraison','recolte','taille','autre')),
  month_start smallint not null check (month_start between 1 and 12),
  month_end smallint not null check (month_end between 1 and 12),
  note text,
  editorial_status public.editorial_status not null default 'publie'
);

create table public.crop_requirements (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  requirement_type text not null check (requirement_type in ('climat','sol','eau','nutrition','temperature')),
  description text not null,
  value_min numeric, value_max numeric, unit text,
  source_url text,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.crop_diseases (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  name text not null,
  pathogen text,
  pathogen_type text check (pathogen_type in ('champignon','oomycete','bacterie','virus','phytoplasme','autre')),
  symptoms text, prevention text,
  editorial_status public.editorial_status not null default 'publie'
);

create table public.crop_pests (
  id uuid primary key default gen_random_uuid(),
  crop_id uuid not null references public.crops(id) on delete cascade,
  name text not null,
  scientific_name text,
  pest_type text check (pest_type in ('insecte','acarien','nematode','mollusque','vertebre','adventice','autre')),
  damage text, prevention text,
  editorial_status public.editorial_status not null default 'publie'
);

create table public.crop_rotations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sequence text[] not null,      -- slugs de cultures dans l'ordre
  context text,
  benefits text, limits text,
  editorial_status public.editorial_status not null default 'publie',
  sources jsonb not null default '[]'::jsonb
);

create table public.livestock_species (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  common_name text not null,
  scientific_name text,
  summary text,
  content jsonb not null default '{}'::jsonb,
  editorial_status public.editorial_status not null default 'en_redaction',
  verified_at date,
  sources jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.livestock_breeds (
  id uuid primary key default gen_random_uuid(),
  species_id uuid not null references public.livestock_species(id) on delete cascade,
  name text not null,
  aptitude text check (aptitude in ('lait','viande','mixte','oeufs','laine','travail','autre')),
  origin_region text,
  description text,
  editorial_status public.editorial_status not null default 'a_verifier',
  unique (species_id, name)
);

create table public.livestock_systems (
  id uuid primary key default gen_random_uuid(),
  species_id uuid references public.livestock_species(id) on delete cascade,
  name text not null,
  description text,
  editorial_status public.editorial_status not null default 'publie'
);

-- Données d'élevage PRIVÉES rattachées à une exploitation
create table public.livestock_groups (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  species_slug text not null,
  name text not null,
  head_count integer check (head_count >= 0),
  system text,
  created_at timestamptz not null default now()
);

create table public.livestock_records (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.livestock_groups(id) on delete cascade,
  record_date date not null,
  record_type text not null check (record_type in ('effectif','naissance','sortie','alimentation','sante','production','autre')),
  value numeric, unit text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.animal_welfare_resources (
  id uuid primary key default gen_random_uuid(),
  species_id uuid references public.livestock_species(id) on delete cascade,
  title text not null,
  url text not null,
  publisher text,
  resource_type text check (resource_type in ('reglementation','guide','avis_scientifique','fiche')),
  published_on date,
  editorial_status public.editorial_status not null default 'a_verifier'
);

create table public.equipment_catalog (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text,
  content jsonb not null default '{}'::jsonb,
  editorial_status public.editorial_status not null default 'en_redaction',
  sources jsonb not null default '[]'::jsonb
);

-- ---------------------------------------------------------------------
-- Éducation
-- ---------------------------------------------------------------------
create table public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  audience text check (audience in ('college','lycee','superieur','professionnel','grand_public','enseignant')),
  description text,
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  path_id uuid references public.learning_paths(id) on delete set null,
  slug text unique not null,
  title text not null,
  level public.content_level not null default 'decouverte',
  description text,
  position smallint not null default 0,
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  body text not null,
  position smallint not null default 0,
  sources jsonb not null default '[]'::jsonb,
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  course_id uuid references public.courses(id) on delete set null,
  level public.content_level not null default 'decouverte',
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  prompt text not null,
  explanation text,
  position smallint not null default 0,
  source_url text
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  is_correct boolean not null default false
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons(id) on delete cascade,
  title text not null,
  statement text not null,
  solution text,
  editorial_status public.editorial_status not null default 'en_redaction'
);

create table public.user_progress (
  user_id uuid references auth.users(id) on delete cascade,
  item_type text not null check (item_type in ('lesson','quiz','course','path')),
  item_id uuid not null,
  status text not null default 'en_cours' check (status in ('en_cours','termine')),
  score numeric(5,2),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create table public.learning_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  issued_at timestamptz not null default now(),
  note text default 'Attestation de suivi AgriTerre — sans valeur de diplôme.'
);

-- RLS
select public.apply_reference_policies(t) from unnest(array[
  'crops','crop_varieties','crop_cycles','crop_calendars','crop_requirements','crop_diseases','crop_pests','crop_rotations',
  'livestock_species','livestock_breeds','livestock_systems','animal_welfare_resources','equipment_catalog',
  'learning_paths','courses','lessons','quizzes','exercises'
]) as t;

-- questions/réponses : lisibles si le quiz est publié
alter table public.questions enable row level security;
create policy questions_read on public.questions for select using (exists (select 1 from public.quizzes q where q.id = quiz_id and (q.editorial_status = 'publie' or public.is_editor())));
create policy questions_write on public.questions for all using (public.is_editor()) with check (public.is_editor());
alter table public.answers enable row level security;
create policy answers_read on public.answers for select using (exists (select 1 from public.questions qu join public.quizzes q on q.id = qu.quiz_id where qu.id = question_id and (q.editorial_status = 'publie' or public.is_editor())));
create policy answers_write on public.answers for all using (public.is_editor()) with check (public.is_editor());

alter table public.livestock_groups enable row level security;
create policy livestock_groups_rw on public.livestock_groups for all using (public.can_read_farm(farm_id)) with check (public.can_write_farm(farm_id));
create or replace function public.livestock_group_farm(gid uuid) returns uuid
language sql stable security definer set search_path = public as $$ select farm_id from public.livestock_groups where id = gid; $$;
alter table public.livestock_records enable row level security;
create policy livestock_records_read on public.livestock_records for select using (public.can_read_farm(public.livestock_group_farm(group_id)));
create policy livestock_records_write on public.livestock_records for insert with check (public.can_write_farm(public.livestock_group_farm(group_id)));
create policy livestock_records_update on public.livestock_records for update using (public.can_write_farm(public.livestock_group_farm(group_id)));
create policy livestock_records_delete on public.livestock_records for delete using (public.can_manage_farm(public.livestock_group_farm(group_id)));

alter table public.user_progress enable row level security;
create policy user_progress_own on public.user_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table public.learning_certificates enable row level security;
create policy learning_certificates_own on public.learning_certificates for select using (user_id = auth.uid());
