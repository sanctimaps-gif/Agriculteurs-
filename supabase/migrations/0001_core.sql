-- =====================================================================
-- AgriTerre — 0001 : extensions, rôles applicatifs, profils, préférences
-- Cible : Supabase (PostgreSQL 15+), extensions PostGIS et pgvector.
-- Les utilisateurs (« users ») sont gérés par Supabase Auth (auth.users) ;
-- public.profiles en est le prolongement applicatif (1-1).
-- =====================================================================

create extension if not exists postgis;
create extension if not exists vector;
create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- Configuration de recherche plein texte française sans accents
do $$ begin
  if not exists (select 1 from pg_ts_config where cfgname = 'fr_unaccent') then
    create text search configuration public.fr_unaccent ( copy = pg_catalog.french );
    alter text search configuration public.fr_unaccent
      alter mapping for hword, hword_part, word with unaccent, french_stem;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Rôles et permissions applicatifs
-- ---------------------------------------------------------------------
create table public.roles (
  id text primary key,
  label text not null,
  description text
);

insert into public.roles (id, label, description) values
  ('membre', 'Membre', 'Compte standard'),
  ('eleve', 'Élève', 'Compte élève (protections renforcées si mineur)'),
  ('professionnel', 'Professionnel agricole', 'Accès aux outils de gestion d''exploitation'),
  ('enseignant', 'Enseignant', 'Ressources pédagogiques, suivi de groupes'),
  ('chercheur', 'Chercheur', 'Accès aux jeux de données'),
  ('editeur', 'Éditeur', 'Rédaction et vérification des contenus de référence'),
  ('moderateur', 'Modérateur', 'Modération de la communauté'),
  ('admin', 'Administrateur', 'Administration complète');

create table public.permissions (
  id text primary key,
  description text not null
);

insert into public.permissions (id, description) values
  ('content.edit', 'Créer et modifier les contenus de référence'),
  ('content.verify', 'Valider la vérification d''un contenu ou d''une source'),
  ('community.moderate', 'Modérer publications et commentaires'),
  ('sources.manage', 'Gérer le registre des sources et l''indexation'),
  ('ai.manage', 'Gérer les assistants IA et leurs sources'),
  ('admin.all', 'Toutes les permissions');

create table public.role_permissions (
  role_id text references public.roles(id) on delete cascade,
  permission_id text references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

insert into public.role_permissions values
  ('editeur', 'content.edit'), ('editeur', 'content.verify'), ('editeur', 'sources.manage'),
  ('moderateur', 'community.moderate'),
  ('admin', 'admin.all'), ('admin', 'content.edit'), ('admin', 'content.verify'),
  ('admin', 'community.moderate'), ('admin', 'sources.manage'), ('admin', 'ai.manage');

-- ---------------------------------------------------------------------
-- Profils
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  role text not null default 'membre' references public.roles(id),
  is_minor boolean not null default false,          -- auto-déclaré ; active les protections renforcées
  bio text check (char_length(bio) <= 1000),
  region_code text,                                   -- granularité régionale uniquement (jamais d'adresse)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Profil applicatif. Aucune adresse ni position précise n''est stockée ici.';

create table public.preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reading_level text not null default 'decouverte'
    check (reading_level in ('decouverte','approfondissement','scientifique','professionnel')),
  history_enabled boolean not null default true,
  language text not null default 'fr',
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.interests (
  user_id uuid references auth.users(id) on delete cascade,
  interest text not null check (interest in ('lyceen','etudiant','agriculteur','enseignant','chercheur','citoyen','professionnel_agroalimentaire','conseiller','association')),
  created_at timestamptz not null default now(),
  primary key (user_id, interest)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  title text not null,
  body text,
  url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.notification_subscriptions (
  user_id uuid references auth.users(id) on delete cascade,
  topic text not null,
  channel text not null default 'in_app' check (channel in ('in_app','email','push')),
  primary key (user_id, topic, channel)
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null check (purpose in ('compte','synchronisation','communaute','notifications_email','statistiques_usage','journalisation_ia')),
  granted boolean not null,
  policy_version text not null,
  created_at timestamptz not null default now()
);
create index consents_user_idx on public.consents (user_id, purpose, created_at desc);

-- Favoris et historique synchronisés (facultatif)
create table public.user_favorites (
  user_id uuid references auth.users(id) on delete cascade,
  path text not null check (char_length(path) <= 300),
  title text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, path)
);

-- ---------------------------------------------------------------------
-- Fonctions d'autorisation (SECURITY DEFINER, search_path figé)
-- ---------------------------------------------------------------------
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'anonyme');
$$;

create or replace function public.has_permission(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.role_permissions rp
    where rp.role_id = public.app_role() and (rp.permission_id = p or rp.permission_id = 'admin.all')
  );
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$ select public.app_role() = 'admin'; $$;

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = public as $$ select public.has_permission('content.edit'); $$;

create or replace function public.is_moderator() returns boolean
language sql stable security definer set search_path = public as $$ select public.has_permission('community.moderate'); $$;

create or replace function public.is_minor() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_minor from public.profiles where id = auth.uid()), false);
$$;

-- updated_at automatique
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Empêche un utilisateur de modifier son propre rôle (seul un admin le peut)
-- SECURITY INVOKER volontaire : current_user reflète le rôle réel de l'appelant.
create or replace function public.protect_profile_role() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.role is distinct from old.role and not public.is_admin() and current_user not in ('postgres','service_role','supabase_admin') then
    raise exception 'Modification du rôle réservée aux administrateurs';
  end if;
  return new;
end $$;
create trigger profiles_protect_role before update on public.profiles for each row execute function public.protect_profile_role();

-- Création automatique du profil à l'inscription
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.preferences (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
create policy roles_read on public.roles for select using (true);
create policy permissions_read on public.permissions for select using (true);
create policy role_permissions_read on public.role_permissions for select using (true);

alter table public.profiles enable row level security;
create policy profiles_self_read on public.profiles for select using (id = auth.uid() or public.is_admin() or public.is_moderator());
create policy profiles_self_update on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Vue publique minimale (nom affiché uniquement, jamais pour les mineurs)
create view public.public_profiles with (security_invoker = false) as
  select id, case when is_minor then 'Membre' else coalesce(display_name, 'Membre') end as display_name
  from public.profiles;
grant select on public.public_profiles to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['preferences','interests','notification_subscriptions','consents','user_favorites'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_own', t);
  end loop;
end $$;

alter table public.notifications enable row level security;
create policy notifications_own_read on public.notifications for select using (user_id = auth.uid());
create policy notifications_own_update on public.notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_own_delete on public.notifications for delete using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- Politique générique pour les tables de RÉFÉRENCE (contenus publics) :
-- lecture publique des lignes publiées, écriture réservée aux éditeurs.
-- ---------------------------------------------------------------------
create or replace function public.apply_reference_policies(tbl text, has_status boolean default true)
returns void language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  if has_status then
    execute format('create policy %I on public.%I for select using (editorial_status = ''publie'' or public.is_editor())', tbl || '_read', tbl);
  else
    execute format('create policy %I on public.%I for select using (true)', tbl || '_read', tbl);
  end if;
  execute format('create policy %I on public.%I for insert with check (public.is_editor())', tbl || '_insert', tbl);
  execute format('create policy %I on public.%I for update using (public.is_editor()) with check (public.is_editor())', tbl || '_update', tbl);
  execute format('create policy %I on public.%I for delete using (public.is_admin())', tbl || '_delete', tbl);
end $$;
