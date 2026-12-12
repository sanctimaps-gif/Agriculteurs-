-- =====================================================================
-- AgriTerre — 0004 : registre des sources, bibliothèque documentaire,
-- index RAG (plein texte + pgvector) et assistants IA
-- =====================================================================

create type public.source_status as enum ('verifie','a_verifier','ancien','incomplet','indisponible','conteste','archive');

create table public.sources (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  organisation text not null,
  url text not null check (url ~ '^https://'),
  category text not null,
  country text not null,
  language text not null default 'fr',
  publication_types text[] not null default '{}',
  level smallint not null check (level between 1 and 5),
  access_methods text[] not null default '{web}',
  api_available text not null default 'inconnu' check (api_available in ('oui','non','inconnu')),
  update_frequency text,
  licence text,
  status public.source_status not null default 'a_verifier',
  last_checked_at timestamptz,
  last_http_status smallint,
  sections text[] not null default '{}',     -- rubriques / assistants autorisés
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger sources_touch before update on public.sources for each row execute function public.touch_updated_at();

create table public.source_domains (
  source_id text references public.sources(id) on delete cascade,
  domain text not null check (domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'),
  primary key (source_id, domain)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  source_id text references public.sources(id) on delete set null,
  title text not null,
  authors text[],
  organisation text,
  published_on date,
  version text,
  domain text,                 -- domaine thématique
  category text,
  doc_type text not null check (doc_type in ('article','etude','rapport','publication_scientifique','fiche_technique','guide','texte_reglementaire','document_pedagogique','video','carte','jeu_de_donnees','page_web')),
  url text check (url ~ '^https?://'),
  storage_path text,           -- si document importé (bucket « documents »)
  licence text,
  language text default 'fr',
  territory text,
  keywords text[] not null default '{}',
  sections text[] not null default '{}',
  verification_status public.source_status not null default 'a_verifier',
  indexed_at timestamptz,
  editorial_status public.editorial_status not null default 'a_verifier',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (url is not null or storage_path is not null)
);
create index documents_sections_idx on public.documents using gin (sections);
create index documents_keywords_idx on public.documents using gin (keywords);

create table public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version text not null,
  content_hash text not null,
  fetched_at timestamptz not null default now(),
  unique (document_id, content_hash)
);

create table public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version_id uuid references public.document_versions(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  page_number integer,
  sections text[] not null default '{}',
  tsv tsvector generated always as (to_tsvector('public.fr_unaccent', content)) stored,
  created_at timestamptz not null default now(),
  unique (document_id, version_id, chunk_index)
);
create index document_chunks_tsv_idx on public.document_chunks using gin (tsv);
create index document_chunks_sections_idx on public.document_chunks using gin (sections);

-- Dimension 1024 : compatible avec les modèles d'embedding voyage-3 / voyage-3-large (à adapter)
create table public.document_embeddings (
  chunk_id uuid primary key references public.document_chunks(id) on delete cascade,
  model text not null,
  embedding vector(1024) not null,
  created_at timestamptz not null default now()
);
create index document_embeddings_hnsw on public.document_embeddings using hnsw (embedding vector_cosine_ops);

create table public.citations (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id) on delete cascade,
  cited_in_type text not null,   -- 'crop','institution','ai_message','regulation'…
  cited_in_id text not null,
  quote text,
  locator text,                  -- page, section, paragraphe
  created_at timestamptz not null default now()
);
create index citations_target_idx on public.citations (cited_in_type, cited_in_id);

create table public.indexing_jobs (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references public.documents(id) on delete cascade,
  status text not null default 'en_attente' check (status in ('en_attente','en_cours','termine','erreur')),
  chunks_created integer default 0,
  error text,
  started_at timestamptz, finished_at timestamptz,
  created_at timestamptz not null default now()
);

-- Recherche plein texte (RAG hybride côté SQL)
create or replace function public.search_chunks(q text, filter_sections text[] default null, match_count int default 8)
returns table (chunk_id uuid, document_id uuid, title text, url text, content text, rank real)
language sql stable security invoker set search_path = public as $$
  select c.id, d.id, d.title, d.url, c.content,
         ts_rank_cd(c.tsv, websearch_to_tsquery('public.fr_unaccent', q)) as rank
  from public.document_chunks c
  join public.documents d on d.id = c.document_id
  where c.tsv @@ websearch_to_tsquery('public.fr_unaccent', q)
    and (filter_sections is null or c.sections && filter_sections)
  order by rank desc
  limit least(match_count, 50);
$$;

-- Recherche vectorielle
create or replace function public.match_chunks(query_embedding vector(1024), filter_sections text[] default null, match_count int default 8)
returns table (chunk_id uuid, document_id uuid, title text, url text, content text, similarity float)
language sql stable security invoker set search_path = public as $$
  select c.id, d.id, d.title, d.url, c.content, 1 - (e.embedding <=> query_embedding) as similarity
  from public.document_embeddings e
  join public.document_chunks c on c.id = e.chunk_id
  join public.documents d on d.id = c.document_id
  where filter_sections is null or c.sections && filter_sections
  order by e.embedding <=> query_embedding
  limit least(match_count, 50);
$$;

-- ---------------------------------------------------------------------
-- Assistants IA
-- ---------------------------------------------------------------------
create table public.ai_assistants (
  id text primary key,                 -- persona (agriexpert, agribio…) ou rubrique
  name text not null,
  persona_id text,                     -- pour un assistant de rubrique : persona de base
  section_id text,
  scope text not null,
  enabled boolean not null default true,
  model text,
  updated_at timestamptz not null default now()
);

create table public.ai_instructions (
  id uuid primary key default gen_random_uuid(),
  assistant_id text not null references public.ai_assistants(id) on delete cascade,
  version integer not null,
  instructions text not null,
  active boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (assistant_id, version)
);
create unique index ai_instructions_one_active on public.ai_instructions (assistant_id) where active;

create table public.ai_source_permissions (
  assistant_id text references public.ai_assistants(id) on delete cascade,
  source_id text references public.sources(id) on delete cascade,
  priority smallint not null default 0,
  primary key (assistant_id, source_id)
);

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  assistant_id text not null,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.ai_tool_calls (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.ai_messages(id) on delete cascade,
  tool_name text not null,
  input jsonb,
  output_summary text,
  is_error boolean default false,
  created_at timestamptz not null default now()
);

create table public.ai_usage (
  id bigserial primary key,
  assistant_id text not null,
  day date not null default current_date,
  requests integer not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0,
  unique (assistant_id, day)
);

create table public.ai_feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.ai_messages(id) on delete cascade,
  exchange_id uuid,
  user_id uuid references auth.users(id) on delete set null,
  rating smallint check (rating in (-1, 1)),
  issue text check (issue in ('source_manquante','information_fausse','hors_sujet','obsolete','autre')),
  comment text check (char_length(comment) <= 2000),
  created_at timestamptz not null default now()
);

create table public.ai_evaluations (
  id uuid primary key default gen_random_uuid(),
  assistant_id text not null,
  question text not null,
  expected_points text[],
  forbidden_claims text[],
  last_answer text,
  last_score numeric(5,2),
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

-- Journal anonyme des échanges (contrôle qualité, désactivé par défaut côté application)
create table public.ai_exchanges (
  id uuid primary key default gen_random_uuid(),
  section_id text not null,
  search_mode text,
  question text not null,
  answer text,
  citations jsonb not null default '[]'::jsonb,
  citation_count integer not null default 0,
  unanswered boolean not null default false,
  created_at timestamptz not null default now()
);
create index ai_exchanges_idx on public.ai_exchanges (section_id, created_at desc);

-- RLS
alter table public.sources enable row level security;
create policy sources_read on public.sources for select using (true);
create policy sources_write on public.sources for all using (public.has_permission('sources.manage')) with check (public.has_permission('sources.manage'));
alter table public.source_domains enable row level security;
create policy source_domains_read on public.source_domains for select using (true);
create policy source_domains_write on public.source_domains for all using (public.has_permission('sources.manage')) with check (public.has_permission('sources.manage'));

select public.apply_reference_policies('documents');
do $$
declare t text;
begin
  foreach t in array array['document_versions','document_chunks','document_embeddings','citations'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (true)', t || '_read', t);
    execute format('create policy %I on public.%I for all using (public.has_permission(''sources.manage'')) with check (public.has_permission(''sources.manage''))', t || '_write', t);
  end loop;
  foreach t in array array['indexing_jobs','ai_evaluations','ai_exchanges','ai_usage','ai_tool_calls'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all using (public.has_permission(''ai.manage'') or public.has_permission(''sources.manage'')) with check (public.has_permission(''ai.manage'') or public.has_permission(''sources.manage''))', t || '_admin', t);
  end loop;
  foreach t in array array['ai_assistants','ai_instructions','ai_source_permissions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (true)', t || '_read', t);
    execute format('create policy %I on public.%I for all using (public.has_permission(''ai.manage'')) with check (public.has_permission(''ai.manage''))', t || '_write', t);
  end loop;
end $$;

alter table public.ai_conversations enable row level security;
create policy ai_conversations_own on public.ai_conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table public.ai_messages enable row level security;
create policy ai_messages_own on public.ai_messages for all
  using (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()));
alter table public.ai_feedback enable row level security;
create policy ai_feedback_insert on public.ai_feedback for insert with check (user_id is null or user_id = auth.uid());
create policy ai_feedback_admin on public.ai_feedback for select using (public.has_permission('ai.manage'));
