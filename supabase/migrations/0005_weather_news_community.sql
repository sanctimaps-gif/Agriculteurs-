-- =====================================================================
-- AgriTerre — 0005 : météo, actualités, communauté
-- =====================================================================

create table public.weather_sources (
  id text primary key,
  name text not null,
  url text not null,
  licence text,
  requires_key boolean not null default false,
  enabled boolean not null default true
);
insert into public.weather_sources values
  ('open-meteo', 'Open-Meteo', 'https://open-meteo.com/', 'CC BY 4.0', false, true),
  ('meteo-france', 'Météo-France (portail API)', 'https://portail-api.meteofrance.fr/', 'Licence Ouverte (selon jeu)', true, false);

-- Lieux suivis (privés) : coordonnées arrondies à 2 décimales (~1 km)
create table public.weather_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  latitude numeric(5,2) not null check (latitude between -90 and 90),
  longitude numeric(5,2) not null check (longitude between -180 and 180),
  plot_id uuid references public.plots(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.weather_observations (
  id bigserial primary key,
  source_id text not null references public.weather_sources(id),
  latitude numeric(5,2) not null, longitude numeric(5,2) not null,
  observed_at timestamptz not null,
  variable text not null,
  value numeric not null,
  unit text not null,
  fetched_at timestamptz not null default now(),
  unique (source_id, latitude, longitude, observed_at, variable)
);

create table public.weather_forecasts (
  id bigserial primary key,
  source_id text not null references public.weather_sources(id),
  latitude numeric(5,2) not null, longitude numeric(5,2) not null,
  issued_at timestamptz not null,
  valid_for date not null,
  variable text not null,
  value numeric not null,
  unit text not null,
  model text,
  fetched_at timestamptz not null default now()
);
create index weather_forecasts_idx on public.weather_forecasts (latitude, longitude, valid_for);

create table public.weather_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  location_id uuid not null references public.weather_locations(id) on delete cascade,
  alert_type text not null check (alert_type in ('gel','chaleur','pluie_forte','vent','secheresse')),
  threshold numeric not null,
  unit text not null,
  enabled boolean not null default true,
  last_triggered_at timestamptz
);

create table public.news_sources (
  id text primary key,
  source_id text references public.sources(id) on delete set null,
  name text not null,
  feed_url text not null check (feed_url ~ '^https://'),
  feed_type text not null default 'rss' check (feed_type in ('rss','atom','api')),
  default_category text,
  territory text check (territory in ('france','europe','monde')),
  enabled boolean not null default false,
  last_fetched_at timestamptz,
  last_error text
);

create table public.news_categories (
  id text primary key,
  label text not null
);
insert into public.news_categories values
  ('france','Actualités françaises'),('europe','Actualités européennes'),('monde','Actualités mondiales'),
  ('syndicats','Syndicats'),('ministeres','Ministères'),('institutions','Institutions'),('bio','Agriculture biologique'),
  ('ogm','OGM'),('recherche','Recherche'),('elevage','Élevage'),('cultures','Cultures'),('economie','Économie'),
  ('environnement','Environnement'),('eau','Eau'),('climat','Climat'),('reglementation','Réglementation'),
  ('commerce','Commerce international'),('metiers','Métiers et formations');

create table public.news_articles (
  id uuid primary key default gen_random_uuid(),
  news_source_id text references public.news_sources(id) on delete set null,
  title text not null,
  url text not null unique check (url ~ '^https?://'),
  author text,
  published_at timestamptz,
  event_date date,
  territory text,
  category_id text references public.news_categories(id),
  nature text check (nature in ('fait','declaration','revendication','annonce','analyse','texte_adopte')),
  summary text,          -- résumé fourni par la source (jamais généré sans le signaler)
  summary_is_ai boolean not null default false,
  related_documents jsonb not null default '[]'::jsonb,
  fetched_at timestamptz not null default now()
);
create index news_articles_pub_idx on public.news_articles (published_at desc);

create table public.news_tags (
  article_id uuid references public.news_articles(id) on delete cascade,
  tag text not null,
  primary key (article_id, tag)
);

-- ---------------------------------------------------------------------
-- Communauté
-- ---------------------------------------------------------------------
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  category text,
  visibility text not null default 'public' check (visibility in ('public','prive')),
  minors_allowed boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.group_members (
  group_id uuid references public.groups(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  member_role text not null default 'membre' check (member_role in ('membre','animateur')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  group_id uuid references public.groups(id) on delete cascade,
  category text not null check (category in ('cultures','elevage','materiel','bio','sols','eau','recherche','formation','metiers','environnement','actualites','territoires')),
  post_type text not null default 'discussion' check (post_type in ('discussion','question','evenement','ressource')),
  title text not null check (char_length(title) between 3 and 200),
  body text not null check (char_length(body) between 1 and 20000),
  media_paths text[] not null default '{}',
  event_date date,
  status text not null default 'publie' check (status in ('publie','masque','supprime')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index posts_idx on public.posts (status, created_at desc);
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  status text not null default 'publie' check (status in ('publie','masque','supprime')),
  created_at timestamptz not null default now()
);

create table public.reactions (
  user_id uuid references auth.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  reaction text not null check (reaction in ('utile','merci','interessant')),
  primary key (user_id, post_id, reaction)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users(id) on delete set null,
  target_type text not null check (target_type in ('post','comment','profil')),
  target_id uuid not null,
  reason text not null check (reason in ('spam','harcelement','desinformation','contenu_illicite','donnees_personnelles','mineur_en_danger','autre')),
  details text check (char_length(details) <= 2000),
  status text not null default 'ouvert' check (status in ('ouvert','traite','rejete')),
  created_at timestamptz not null default now()
);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references auth.users(id),
  report_id uuid references public.reports(id) on delete set null,
  target_type text not null,
  target_id uuid not null,
  action text not null check (action in ('masquer','supprimer','restaurer','avertir','suspendre')),
  reason text,
  created_at timestamptz not null default now()
);

-- RLS météo
do $$
declare t text;
begin
  foreach t in array array['weather_locations','weather_alerts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_own', t);
  end loop;
  foreach t in array array['weather_sources','weather_observations','weather_forecasts','news_sources','news_categories','news_articles','news_tags'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (true)', t || '_read', t);
    execute format('create policy %I on public.%I for all using (public.is_editor()) with check (public.is_editor())', t || '_write', t);
  end loop;
end $$;

-- RLS communauté
create or replace function public.is_group_member(gid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = gid and user_id = auth.uid());
$$;

alter table public.groups enable row level security;
create policy groups_read on public.groups for select using (
  (visibility = 'public' or public.is_group_member(groups.id) or public.is_moderator())
  and (minors_allowed or not public.is_minor())
);
create policy groups_insert on public.groups for insert with check (auth.uid() is not null and created_by = auth.uid() and not public.is_minor());
create policy groups_update on public.groups for update using (created_by = auth.uid() or public.is_moderator());

alter table public.group_members enable row level security;
create policy group_members_read on public.group_members for select using (user_id = auth.uid() or public.is_moderator() or public.is_group_member(group_members.group_id));
create policy group_members_join on public.group_members for insert with check (user_id = auth.uid() and exists (select 1 from public.groups g where g.id = group_id and g.visibility = 'public' and (g.minors_allowed or not public.is_minor())));
create policy group_members_leave on public.group_members for delete using (user_id = auth.uid() or public.is_moderator());

-- Les publications publiées sont visibles des membres connectés ; les visiteurs anonymes n'y ont pas accès
alter table public.posts enable row level security;
create policy posts_read on public.posts for select using (
  (status = 'publie' and auth.uid() is not null) or author_id = auth.uid() or public.is_moderator()
);
create policy posts_insert on public.posts for insert with check (author_id = auth.uid() and status = 'publie');
create policy posts_update_own on public.posts for update using (author_id = auth.uid() or public.is_moderator()) with check (author_id = auth.uid() or public.is_moderator());
create policy posts_delete_own on public.posts for delete using (author_id = auth.uid() or public.is_moderator());

alter table public.comments enable row level security;
create policy comments_read on public.comments for select using ((status = 'publie' and auth.uid() is not null) or author_id = auth.uid() or public.is_moderator());
create policy comments_insert on public.comments for insert with check (author_id = auth.uid() and status = 'publie');
create policy comments_update on public.comments for update using (author_id = auth.uid() or public.is_moderator());
create policy comments_delete on public.comments for delete using (author_id = auth.uid() or public.is_moderator());

alter table public.reactions enable row level security;
create policy reactions_read on public.reactions for select using (auth.uid() is not null);
create policy reactions_own on public.reactions for insert with check (user_id = auth.uid());
create policy reactions_del on public.reactions for delete using (user_id = auth.uid());

alter table public.reports enable row level security;
create policy reports_insert on public.reports for insert with check (reporter_id = auth.uid());
create policy reports_read on public.reports for select using (reporter_id = auth.uid() or public.is_moderator());
create policy reports_update on public.reports for update using (public.is_moderator());

alter table public.moderation_actions enable row level security;
create policy moderation_actions_mod on public.moderation_actions for all using (public.is_moderator()) with check (public.is_moderator() and moderator_id = auth.uid());
