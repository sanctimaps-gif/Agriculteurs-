-- =====================================================================
-- 0009 — Espace professionnel « AgriTerre Exploitation »
--   * rôles étendus et matrice de droits par catégorie (même référence que
--     src/lib/pro/permissions.ts : ROLE_MATRIX) ;
--   * tables de gestion d'exploitation (sites, campagnes, interventions détaillées,
--     élevage individuel, maintenance, stocks par mouvements, économie, tâches,
--     irrigation, documents, indicateurs, IA, synchronisation, journal) ;
--   * RLS sur chaque table : isolation stricte par exploitation, puis droits par
--     catégorie (un salarié ne lit pas l'économie, un comptable ne lit pas les parcelles…).
-- Principes : aucune donnée n'est partagée avec un tiers ; les journaux sont en ajout seul ;
-- la nature des valeurs (mesurée / déclarée / estimée / prévisionnelle / simulée) est stockée.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Rôles et matrice de droits
-- ---------------------------------------------------------------------
alter table public.farm_members drop constraint if exists farm_members_member_role_check;
alter table public.farm_members add constraint farm_members_member_role_check check (member_role in (
  'proprietaire','associe','salarie','famille','stagiaire','conseiller','comptable','prestataire',
  -- rôles historiques (0002), conservés pour compatibilité
  'gestionnaire','saisie','lecteur'));
alter table public.farm_members add column if not exists invited_by uuid references auth.users(id);
alter table public.farm_members add column if not exists valid_until date;

create table public.farm_role_permissions (
  member_role text not null,
  action text not null check (action in ('lire','ecrire','exporter','gerer')),
  category text not null check (category in ('exploitation','parcelles','cultures','interventions','sols','elevage','materiel','stocks','recoltes','eau','economie','documents','calendrier')),
  primary key (member_role, action, category)
);
comment on table public.farm_role_permissions is 'Matrice des droits par rôle et catégorie — miroir de ROLE_MATRIX (src/lib/pro/permissions.ts).';

do $$
declare
  all_c text[] := array['exploitation','parcelles','cultures','interventions','sols','elevage','materiel','stocks','recoltes','eau','economie','documents','calendrier'];
  terrain text[] := array['parcelles','cultures','interventions','sols','elevage','materiel','stocks','recoltes','eau','calendrier'];
  m jsonb := jsonb_build_object(
    'proprietaire', jsonb_build_object('lire', to_jsonb(all_c), 'ecrire', to_jsonb(all_c), 'exporter', to_jsonb(all_c), 'gerer', to_jsonb(all_c)),
    'gestionnaire', jsonb_build_object('lire', to_jsonb(all_c), 'ecrire', to_jsonb(all_c), 'exporter', to_jsonb(all_c), 'gerer', to_jsonb(all_c)),
    'associe',      jsonb_build_object('lire', to_jsonb(all_c), 'ecrire', to_jsonb(all_c), 'exporter', to_jsonb(all_c), 'gerer', '[]'::jsonb),
    'salarie',      jsonb_build_object('lire', to_jsonb(terrain || 'exploitation'::text), 'ecrire', '["interventions","cultures","elevage","stocks","recoltes","eau","calendrier"]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'saisie',       jsonb_build_object('lire', to_jsonb(terrain || 'exploitation'::text), 'ecrire', '["interventions","cultures","elevage","stocks","recoltes","eau","calendrier","parcelles","sols","materiel"]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'famille',      jsonb_build_object('lire', to_jsonb(terrain || 'exploitation'::text), 'ecrire', '["interventions","calendrier"]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'stagiaire',    jsonb_build_object('lire', '["parcelles","cultures","interventions","elevage","materiel","calendrier"]'::jsonb, 'ecrire', '["interventions"]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'conseiller',   jsonb_build_object('lire', '["exploitation","parcelles","cultures","interventions","sols","elevage","recoltes","eau"]'::jsonb, 'ecrire', '[]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'lecteur',      jsonb_build_object('lire', to_jsonb(all_c), 'ecrire', '[]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb),
    'comptable',    jsonb_build_object('lire', '["exploitation","economie","documents","stocks"]'::jsonb, 'ecrire', '[]'::jsonb, 'exporter', '["economie"]'::jsonb, 'gerer', '[]'::jsonb),
    'prestataire',  jsonb_build_object('lire', '["parcelles","interventions","calendrier"]'::jsonb, 'ecrire', '["interventions"]'::jsonb, 'exporter', '[]'::jsonb, 'gerer', '[]'::jsonb));
  r text; a text; c text;
begin
  for r in select jsonb_object_keys(m) loop
    for a in select jsonb_object_keys(m -> r) loop
      for c in select jsonb_array_elements_text(m -> r -> a) loop
        insert into public.farm_role_permissions values (r, a, c) on conflict do nothing;
      end loop;
    end loop;
  end loop;
end $$;

alter table public.farm_role_permissions enable row level security;
create policy farm_role_permissions_read on public.farm_role_permissions for select using (true);

-- Droit d'un utilisateur sur une catégorie d'une exploitation (membre actif uniquement).
create or replace function public.farm_can(fid uuid, act text, cat text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.farm_members m
    join public.farm_role_permissions p on p.member_role = m.member_role
    where m.farm_id = fid and m.user_id = auth.uid()
      and (m.valid_until is null or m.valid_until >= current_date)
      and p.action = act and p.category = cat);
$$;

-- Les fonctions historiques suivent désormais la matrice.
create or replace function public.can_write_farm(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.farm_role(fid) in ('proprietaire','gestionnaire','saisie','associe','salarie'); $$;

-- ---------------------------------------------------------------------
-- 2. Tables historiques : droits par catégorie
-- ---------------------------------------------------------------------
create or replace function pg_temp.farm_policies(t text, cat text, fexpr text) returns void language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', t);
  execute format('drop policy if exists %I on public.%I', t || '_read', t);
  execute format('drop policy if exists %I on public.%I', t || '_insert', t);
  execute format('drop policy if exists %I on public.%I', t || '_update', t);
  execute format('drop policy if exists %I on public.%I', t || '_delete', t);
  execute format('create policy %I on public.%I for select using (public.farm_can(%s, ''lire'', %L))', t || '_read', t, fexpr, cat);
  execute format('create policy %I on public.%I for insert with check (public.farm_can(%s, ''ecrire'', %L))', t || '_insert', t, fexpr, cat);
  execute format('create policy %I on public.%I for update using (public.farm_can(%s, ''ecrire'', %L)) with check (public.farm_can(%s, ''ecrire'', %L))', t || '_update', t, fexpr, cat, fexpr, cat);
  execute format('create policy %I on public.%I for delete using (public.farm_can(%s, ''gerer'', %L))', t || '_delete', t, fexpr, cat);
end $$;

select pg_temp.farm_policies(t, c, 'farm_id') from (values
  ('farm_locations','exploitation'), ('farm_documents','documents'), ('farm_equipment','materiel'),
  ('farm_activities','interventions'), ('farm_stocks','stocks'), ('plots','parcelles')) v(t, c);
select pg_temp.farm_policies(t, c, 'public.plot_farm(plot_id)') from (values
  ('plot_geometries','parcelles'), ('plot_history','parcelles'), ('plot_soil_data','sols'), ('plot_crops','cultures'),
  ('plot_observations','cultures'), ('plot_interventions','interventions'), ('plot_harvests','recoltes')) v(t, c);
drop policy if exists livestock_groups_rw on public.livestock_groups;
select pg_temp.farm_policies('livestock_groups', 'elevage', 'farm_id');

-- ---------------------------------------------------------------------
-- 3. Nouvelles tables (toutes rattachées à une exploitation)
--    Colonnes communes ajoutées plus bas : created_by, updated_by, origin, rev,
--    deleted_at (corbeille), created_at, updated_at.
-- ---------------------------------------------------------------------
create table public.farm_sites (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  site_type text check (site_type in ('siege','batiment','stockage','atelier','pature','autre')),
  address text, lat numeric(8,5) check (lat between -90 and 90), lon numeric(8,5) check (lon between -180 and 180), notes text);

create table public.farm_settings (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null unique references public.farms(id) on delete cascade,
  profiles text[] not null default '{}', production_mode text, ui_mode text not null default 'simple' check (ui_mode in ('simple','avance')),
  modules jsonb not null default '{}', alerts jsonb not null default '{}', reminder_days smallint not null default 7 check (reminder_days between 1 and 60));

-- Préférences personnelles (tableaux de bord) : propres à chaque utilisateur.
create table public.farm_preferences (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  dashboards jsonb not null default '[]', active_dashboard text, unique (farm_id, user_id));

create table public.plot_photos (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  plot_id uuid references public.plots(id) on delete cascade, taken_on date, storage_path text not null, caption text,
  exif_removed boolean not null default true);

create table public.crop_campaigns (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, starts_on date, ends_on date, status text check (status in ('preparation','en_cours','cloturee')), notes text,
  check (ends_on is null or starts_on is null or ends_on >= starts_on));

create table public.crop_planning (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  campaign_id uuid references public.crop_campaigns(id) on delete cascade, plot_id uuid references public.plots(id) on delete set null,
  crop text not null, variety text, area_ha numeric(10,4) check (area_ha >= 0), sowing_on date, harvest_on date,
  objective numeric(12,3), objective_unit text, status text check (status in ('prevue','semee','en_place','recoltee','detruite','abandonnee')),
  value_nature text check (value_nature in ('mesure','declare','estime','prevision','simule')), notes text);

create table public.activity_types (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  code text not null, label text not null, unique (farm_id, code));

create table public.activity_templates (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, activity_type text, product text, quantity numeric(14,3), unit text, equipment_id uuid references public.farm_equipment(id) on delete set null,
  duration_h numeric(6,2) check (duration_h >= 0), notes text);

create table public.activity_inputs (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  activity_id uuid not null references public.farm_activities(id) on delete cascade,
  product text not null, quantity numeric(14,3), unit text, lot_number text,
  -- Aucune autorisation n'est présumée : le statut réglementaire est renseigné par l'utilisateur, jamais déduit.
  authorization_reference text, notes text);

create table public.activity_operators (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  activity_id uuid not null references public.farm_activities(id) on delete cascade,
  operator_name text not null, hours numeric(6,2) check (hours >= 0));

create table public.activity_documents (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  activity_id uuid not null references public.farm_activities(id) on delete cascade,
  document_id uuid not null references public.farm_documents(id) on delete cascade);

create table public.livestock_animals (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  group_id uuid references public.livestock_groups(id) on delete set null,
  identifier text not null, name text, species text, breed text, sex text check (sex in ('femelle','male','inconnu')),
  born_on date, entered_on date, exited_on date, exit_reason text, mother_identifier text, father_identifier text, notes text,
  unique (farm_id, identifier));

create table public.livestock_movements (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  animal_id uuid references public.livestock_animals(id) on delete cascade, group_id uuid references public.livestock_groups(id) on delete cascade,
  moved_on date not null, movement_type text not null check (movement_type in ('entree','sortie','transfert','naissance','mort','vente','achat')),
  head_count integer check (head_count >= 0), origin_place text, destination_place text, notes text);

create table public.livestock_events (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  animal_id uuid references public.livestock_animals(id) on delete cascade, group_id uuid references public.livestock_groups(id) on delete cascade,
  event_on date not null, event_type text not null, description text);

-- Soins : enregistrement de ce qui a été fait ou prescrit. Aucun diagnostic n'est produit par l'application.
create table public.livestock_health (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  animal_id uuid references public.livestock_animals(id) on delete cascade, group_id uuid references public.livestock_groups(id) on delete cascade,
  treated_on date not null, observation text, treatment text, prescribed_by text, withdrawal_until date, notes text);

create table public.livestock_feed (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  group_id uuid references public.livestock_groups(id) on delete cascade, fed_on date not null, feed text not null,
  quantity numeric(12,3) check (quantity >= 0), unit text, value_nature text check (value_nature in ('mesure','declare','estime','prevision','simule')));

create table public.livestock_production (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  animal_id uuid references public.livestock_animals(id) on delete cascade, group_id uuid references public.livestock_groups(id) on delete cascade,
  produced_on date not null, product text not null, quantity numeric(14,3) check (quantity >= 0), unit text,
  value_nature text check (value_nature in ('mesure','declare','estime','prevision','simule')));

create table public.equipment_maintenance (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  equipment_id uuid not null references public.farm_equipment(id) on delete cascade,
  planned_on date, done_on date, maintenance_type text, counter_hours numeric(10,1) check (counter_hours >= 0),
  cost_eur numeric(12,2) check (cost_eur >= 0), notes text);

create table public.equipment_repairs (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  equipment_id uuid not null references public.farm_equipment(id) on delete cascade,
  occurred_on date not null, description text not null, downtime_days numeric(6,1) check (downtime_days >= 0),
  cost_eur numeric(12,2) check (cost_eur >= 0), repaired_by text);

create table public.equipment_documents (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  equipment_id uuid not null references public.farm_equipment(id) on delete cascade,
  document_id uuid not null references public.farm_documents(id) on delete cascade);

create table public.inventory_locations (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  site_id uuid references public.farm_sites(id) on delete set null, name text not null, notes text);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, category text, contact text, notes text);

create table public.inventory_items (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, category text, unit text not null, min_quantity numeric(14,3) check (min_quantity >= 0),
  location_id uuid references public.inventory_locations(id) on delete set null, supplier_id uuid references public.suppliers(id) on delete set null,
  -- Le statut réglementaire d'un produit n'est jamais présumé par l'application.
  authorization_reference text, notes text);

create table public.inventory_lots (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  item_id uuid not null references public.inventory_items(id) on delete cascade, lot_number text not null, expires_on date, notes text);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  item_id uuid not null references public.inventory_items(id) on delete cascade, lot_id uuid references public.inventory_lots(id) on delete set null,
  moved_on date not null, movement_type text not null check (movement_type in ('entree','sortie','inventaire','perte','correction')),
  quantity numeric(14,3) not null, activity_id uuid references public.farm_activities(id) on delete set null, notes text);

create table public.farm_expenses (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  spent_on date not null, category text not null, amount_eur numeric(14,2) not null, vat_eur numeric(14,2),
  amount_nature text not null default 'reel' check (amount_nature in ('reel','estime','prevision','simulation')),
  supplier_id uuid references public.suppliers(id) on delete set null, campaign_id uuid references public.crop_campaigns(id) on delete set null,
  plot_id uuid references public.plots(id) on delete set null, document_id uuid references public.farm_documents(id) on delete set null, notes text);

create table public.farm_revenues (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  received_on date not null, category text not null, amount_eur numeric(14,2) not null,
  amount_nature text not null default 'reel' check (amount_nature in ('reel','estime','prevision','simulation')),
  customer text, campaign_id uuid references public.crop_campaigns(id) on delete set null, crop text,
  document_id uuid references public.farm_documents(id) on delete set null, notes text);

create table public.farm_invoices (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  direction text not null check (direction in ('achat','vente')), invoice_number text, issued_on date, due_on date,
  amount_ht_eur numeric(14,2), amount_ttc_eur numeric(14,2), paid_on date, document_id uuid references public.farm_documents(id) on delete set null);

create table public.financial_scenarios (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, hypotheses jsonb not null default '{}', results jsonb not null default '{}', notes text);

create table public.farm_tasks (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  title text not null, planned_on date not null, done_on date,
  status text not null default 'a_faire' check (status in ('a_faire','en_cours','faite','annulee')),
  priority text check (priority in ('basse','normale','haute')), recurrence text check (recurrence in ('aucune','hebdo','mensuelle','annuelle')),
  plot_id uuid references public.plots(id) on delete set null, equipment_id uuid references public.farm_equipment(id) on delete set null, notes text);

create table public.task_assignments (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  task_id uuid not null references public.farm_tasks(id) on delete cascade, user_id uuid references auth.users(id) on delete cascade, assignee_name text);

create table public.farm_events (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  title text not null, starts_at timestamptz not null, ends_at timestamptz, location text, notes text);

create table public.farm_deadlines (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  title text not null, due_on date not null, source_url text, -- échéance saisie par l'utilisateur, avec sa source
  notes text);

create table public.irrigation_installations (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, installation_type text, resource text, meter_reference text,
  -- Référence d'autorisation saisie par l'utilisateur : un calcul de l'application ne vaut jamais autorisation.
  authorized_volume_m3 numeric(14,1) check (authorized_volume_m3 >= 0), authorization_reference text, notes text);

create table public.irrigation_records (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  installation_id uuid references public.irrigation_installations(id) on delete set null, plot_id uuid references public.plots(id) on delete set null,
  irrigated_on date not null, volume_m3 numeric(14,1) check (volume_m3 >= 0), depth_mm numeric(8,1) check (depth_mm >= 0),
  meter_start numeric(14,1), meter_end numeric(14,1), duration_h numeric(6,2),
  value_nature text not null default 'mesure' check (value_nature in ('mesure','declare','estime','prevision','simule')), notes text);

create table public.document_links (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  document_id uuid not null references public.farm_documents(id) on delete cascade,
  target_table text not null check (target_table ~ '^[a-z_]{3,60}$'), target_id uuid not null);

-- Résultat d'une lecture assistée : conservé seulement si l'utilisateur l'a validé.
create table public.document_extractions (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  document_id uuid not null references public.farm_documents(id) on delete cascade,
  extracted jsonb not null, validated_by uuid references auth.users(id), validated_at timestamptz,
  check ((validated_by is null) = (validated_at is null)));

create table public.farm_indicators (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  code text not null, period text not null, value numeric, unit text, formula text not null, data_used text, limits text,
  reliability text check (reliability in ('bonne','moyenne','faible','non_calcule')));

create table public.farm_reports (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  title text not null, period text, storage_path text, generated_at timestamptz not null default now());

create table public.farm_scenarios (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null, description text, hypotheses jsonb not null default '{}');

-- Simulations : jamais présentées comme des résultats garantis.
create table public.farm_simulations (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  simulator text not null, name text not null, inputs jsonb not null default '{}', outputs jsonb not null default '{}',
  disclaimer text not null default 'Simulation : résultat indicatif, non garanti.');

-- ---------------------------------------------------------------------
-- 4. Colonnes communes, déclencheurs et RLS par catégorie
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  for r in select * from (values
    ('farm_sites','exploitation'), ('farm_settings','exploitation'), ('plot_photos','parcelles'),
    ('crop_campaigns','cultures'), ('crop_planning','cultures'), ('activity_types','interventions'), ('activity_templates','interventions'),
    ('activity_inputs','interventions'), ('activity_operators','interventions'), ('activity_documents','interventions'),
    ('livestock_animals','elevage'), ('livestock_movements','elevage'), ('livestock_events','elevage'), ('livestock_health','elevage'),
    ('livestock_feed','elevage'), ('livestock_production','elevage'),
    ('equipment_maintenance','materiel'), ('equipment_repairs','materiel'), ('equipment_documents','materiel'),
    ('inventory_locations','stocks'), ('suppliers','stocks'), ('inventory_items','stocks'), ('inventory_lots','stocks'), ('inventory_movements','stocks'),
    ('farm_expenses','economie'), ('farm_revenues','economie'), ('farm_invoices','economie'), ('financial_scenarios','economie'), ('farm_simulations','economie'),
    ('farm_tasks','calendrier'), ('task_assignments','calendrier'), ('farm_events','calendrier'), ('farm_deadlines','calendrier'),
    ('irrigation_installations','eau'), ('irrigation_records','eau'),
    ('document_links','documents'), ('document_extractions','documents'),
    ('farm_indicators','exploitation'), ('farm_reports','exploitation'), ('farm_scenarios','exploitation')
  ) v(t, c) loop
    execute format($f$alter table public.%I
      add column created_by uuid default auth.uid() references auth.users(id) on delete set null,
      add column updated_by uuid references auth.users(id) on delete set null,
      add column origin text not null default 'saisie' check (origin in ('saisie','import','demo','modele','duplication','fusion','restauration','automatique')),
      add column rev integer not null default 1,
      add column deleted_at timestamptz,
      add column created_at timestamptz not null default now(),
      add column updated_at timestamptz not null default now()$f$, r.t);
    execute format('create index on public.%I (farm_id)', r.t);
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_at()', r.t || '_touch', r.t);
    perform pg_temp.farm_policies(r.t, r.c, 'farm_id');
  end loop;
end $$;

-- Préférences : chacun ne voit et ne modifie que les siennes, dans une exploitation dont il est membre.
alter table public.farm_preferences enable row level security;
create policy farm_preferences_own on public.farm_preferences for all
  using (user_id = auth.uid() and public.can_read_farm(farm_id))
  with check (user_id = auth.uid() and public.can_read_farm(farm_id));

-- ---------------------------------------------------------------------
-- 5. Assistants IA : autorisations explicites, conversations privées, actions à valider
-- ---------------------------------------------------------------------
create table public.farm_ai_permissions (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  assistant_id text not null, categories text[] not null default '{}', -- aucune catégorie par défaut
  updated_at timestamptz not null default now(), unique (farm_id, user_id, assistant_id));

create table public.farm_ai_conversations (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  assistant_id text not null, title text, created_at timestamptz not null default now());

create table public.farm_ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.farm_ai_conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')), content text not null check (char_length(content) <= 20000),
  categories_shared text[] not null default '{}', created_at timestamptz not null default now());

-- Action proposée par un assistant : rien n'est appliqué sans validation humaine.
create table public.farm_ai_actions (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  conversation_id uuid references public.farm_ai_conversations(id) on delete set null,
  proposal jsonb not null, status text not null default 'proposee' check (status in ('proposee','validee','refusee')),
  decided_at timestamptz, created_at timestamptz not null default now());

alter table public.farm_ai_permissions enable row level security;
alter table public.farm_ai_conversations enable row level security;
alter table public.farm_ai_messages enable row level security;
alter table public.farm_ai_actions enable row level security;
create policy farm_ai_permissions_own on public.farm_ai_permissions for all
  using (user_id = auth.uid() and public.can_read_farm(farm_id)) with check (user_id = auth.uid() and public.can_read_farm(farm_id));
create policy farm_ai_conversations_own on public.farm_ai_conversations for all
  using (user_id = auth.uid() and public.can_read_farm(farm_id)) with check (user_id = auth.uid() and public.can_read_farm(farm_id));
create policy farm_ai_messages_own on public.farm_ai_messages for all
  using (exists (select 1 from public.farm_ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.farm_ai_conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy farm_ai_actions_own on public.farm_ai_actions for all
  using (user_id = auth.uid() and public.can_read_farm(farm_id)) with check (user_id = auth.uid() and public.can_read_farm(farm_id));

-- ---------------------------------------------------------------------
-- 6. Synchronisation, exports, intégrations, journaux
-- ---------------------------------------------------------------------
create table public.sync_jobs (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade, device text,
  status text not null default 'en_cours' check (status in ('en_cours','terminee','echec')),
  pushed integer not null default 0, pulled integer not null default 0, started_at timestamptz not null default now(), finished_at timestamptz);

-- Conflits : présentés à l'utilisateur, jamais tranchés automatiquement.
create table public.sync_conflicts (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_table text not null, target_id uuid not null, local_version jsonb not null, remote_version jsonb not null,
  resolution text check (resolution in ('local','distante')), resolved_at timestamptz, created_at timestamptz not null default now());

create table public.export_jobs (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  format text not null check (format in ('json','csv','geojson','pdf')), scope text[] not null default '{}',
  status text not null default 'en_attente' check (status in ('en_attente','pret','expire','echec')), storage_path text,
  expires_at timestamptz, created_at timestamptz not null default now());

-- Connecteurs : le statut est explicite. Aucun secret n'est stocké ici (coffre côté serveur).
create table public.external_integrations (
  id uuid primary key default gen_random_uuid(), farm_id uuid not null references public.farms(id) on delete cascade,
  provider text not null, status text not null default 'indisponible' check (status in ('operationnel','a_configurer','en_developpement','indisponible')),
  scopes text[] not null default '{}', consented_by uuid references auth.users(id), consented_at timestamptz, last_sync_at timestamptz,
  created_at timestamptz not null default now());

create table public.farm_change_log (
  id bigint generated always as identity primary key, farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  target_table text not null, target_id uuid, action text not null check (action in ('create','update','delete','restore','purge','farm')),
  origin text, before jsonb, after jsonb, reverted_by bigint references public.farm_change_log(id), at timestamptz not null default now());

create table public.farm_audit_logs (
  id bigint generated always as identity primary key, farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  event text not null, details jsonb not null default '{}', at timestamptz not null default now());

alter table public.sync_jobs enable row level security;
alter table public.sync_conflicts enable row level security;
alter table public.export_jobs enable row level security;
alter table public.external_integrations enable row level security;
alter table public.farm_change_log enable row level security;
alter table public.farm_audit_logs enable row level security;

create policy sync_jobs_own on public.sync_jobs for all using (user_id = auth.uid() and public.can_read_farm(farm_id)) with check (user_id = auth.uid() and public.can_write_farm(farm_id));
create policy sync_conflicts_own on public.sync_conflicts for all using (user_id = auth.uid() and public.can_read_farm(farm_id)) with check (user_id = auth.uid() and public.can_write_farm(farm_id));
-- Export : seulement les rôles autorisés à exporter au moins une catégorie.
create policy export_jobs_own on public.export_jobs for all
  using (user_id = auth.uid() and public.can_read_farm(farm_id))
  with check (user_id = auth.uid() and exists (select 1 from unnest(scope) s where public.farm_can(farm_id, 'exporter', s)) and
              not exists (select 1 from unnest(scope) s where not public.farm_can(farm_id, 'exporter', s)));
create policy external_integrations_read on public.external_integrations for select using (public.farm_can(farm_id, 'gerer', 'exploitation'));
create policy external_integrations_write on public.external_integrations for all using (public.farm_can(farm_id, 'gerer', 'exploitation')) with check (public.farm_can(farm_id, 'gerer', 'exploitation'));
-- Journaux en ajout seul : lecture par les responsables, écriture par les membres pouvant écrire, ni modification ni suppression.
create policy farm_change_log_read on public.farm_change_log for select using (public.farm_can(farm_id, 'gerer', 'exploitation') or user_id = auth.uid());
create policy farm_change_log_insert on public.farm_change_log for insert with check (public.can_write_farm(farm_id) and user_id = auth.uid());
create policy farm_audit_logs_read on public.farm_audit_logs for select using (public.farm_can(farm_id, 'gerer', 'exploitation'));
create policy farm_audit_logs_insert on public.farm_audit_logs for insert with check (public.can_read_farm(farm_id) and user_id = auth.uid());
