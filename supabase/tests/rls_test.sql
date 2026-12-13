-- Tests des politiques RLS. Chaque bloc échoue (exception) si une règle est violée.
\set ON_ERROR_STOP 1

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'alice@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'bob@example.test'),
  ('00000000-0000-0000-0000-00000000000c', 'admin@example.test'),
  ('00000000-0000-0000-0000-00000000000d', 'mineur@example.test');
update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000c';
update public.profiles set is_minor = true where id = '00000000-0000-0000-0000-00000000000d';

create or replace function pg_temp.as_user(uid text) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', uid, false);
  execute 'set role authenticated';
end $$;

-- 1. Profil créé automatiquement
do $$ begin
  if (select count(*) from public.profiles) <> 4 then raise exception 'profils non créés automatiquement'; end if;
end $$;

-- 2. Alice crée une exploitation et une parcelle
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.farms (id, name, owner_id) values ('10000000-0000-0000-0000-000000000001', 'Ferme d''Alice', '00000000-0000-0000-0000-00000000000a');
insert into public.plots (id, farm_id, name, area_ha) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Les Grands Champs', 12.5);
insert into public.plot_interventions (plot_id, intervention_date, intervention_type, product, dose, dose_unit)
  values ('20000000-0000-0000-0000-000000000001', '2026-03-10', 'semis', 'Blé tendre', 180, 'kg/ha');
insert into public.plot_geometries (plot_id, geom) values ('20000000-0000-0000-0000-000000000001',
  st_multi(st_geomfromtext('POLYGON((2.0 48.0, 2.01 48.0, 2.01 48.01, 2.0 48.01, 2.0 48.0))', 4326)));
do $$ begin
  if (select count(*) from public.plots) <> 1 then raise exception 'Alice ne voit pas sa parcelle'; end if;
  if (select computed_area_ha from public.plot_geometries) not between 80 and 90 then raise exception 'surface calculée incohérente: %', (select computed_area_ha from public.plot_geometries); end if;
end $$;
reset role;

-- 3. Bob ne voit rien de la ferme d'Alice et ne peut pas écrire dedans
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.farms) <> 0 then raise exception 'Bob voit la ferme d''Alice'; end if;
  if (select count(*) from public.plots) <> 0 then raise exception 'Bob voit les parcelles d''Alice'; end if;
  if (select count(*) from public.plot_interventions) <> 0 then raise exception 'Bob voit les interventions d''Alice'; end if;
end $$;
do $$ begin
  begin
    insert into public.plots (farm_id, name, area_ha) values ('10000000-0000-0000-0000-000000000001', 'Intrusion', 1);
    raise exception 'ÉCHEC : Bob a pu insérer une parcelle chez Alice';
  exception when insufficient_privilege then null;
  end;
end $$;
-- Bob ne peut pas s'attribuer le rôle admin
do $$ begin
  begin
    update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000b';
    raise exception 'ÉCHEC : élévation de rôle possible';
  exception when raise_exception then
    if sqlerrm like 'ÉCHEC%' then raise; end if;
  end;
end $$;
-- Bob ne peut pas modifier le profil d'Alice
update public.profiles set display_name = 'pirate' where id = '00000000-0000-0000-0000-00000000000a';
reset role;
do $$ begin
  if (select display_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a') is not distinct from 'pirate' then raise exception 'Bob a modifié le profil d''Alice'; end if;
end $$;

-- 4. Contenus de référence : lecture publique des contenus publiés uniquement, écriture éditeurs
insert into public.crops (slug, common_name, category, editorial_status) values ('ble-tendre', 'Blé tendre', 'cereale', 'publie'), ('brouillon', 'Brouillon', 'cereale', 'en_redaction');
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$ begin
  if (select count(*) from public.crops) <> 1 then raise exception 'anon devrait voir uniquement les fiches publiées'; end if;
end $$;
do $$ begin
  begin
    insert into public.crops (slug, common_name, category) values ('x', 'X', 'cereale');
    raise exception 'ÉCHEC : anon peut écrire une fiche';
  exception when insufficient_privilege then null;
  end;
end $$;
-- Les publications communautaires ne sont pas visibles des anonymes
do $$ begin
  if (select count(*) from public.posts) <> 0 then raise exception 'anon voit des publications'; end if;
end $$;
reset role;

-- 5. Une déclaration individuelle ne peut pas être marquée position officielle
insert into public.agricultural_organizations (id, slug, name, type_id, official_url) values ('30000000-0000-0000-0000-000000000001', 'org-test', 'Org test', 'syndicat', 'https://example.org/');
do $$ begin
  begin
    insert into public.organization_statements (organization_id, topic_id, statement_date, statement_type, is_official_position, summary, source_url)
    values ('30000000-0000-0000-0000-000000000001', 'eau', '2026-01-01', 'declaration_individuelle', true, 'x', 'https://example.org/a');
    raise exception 'ÉCHEC : déclaration individuelle acceptée comme position officielle';
  exception when check_violation then null;
  end;
end $$;
-- Une position doit s'appuyer sur au moins une déclaration
do $$ begin
  begin
    insert into public.organization_positions (organization_id, topic_id, position_summary, based_on_statement_ids, as_of)
    values ('30000000-0000-0000-0000-000000000001', 'eau', 'x', '{}', '2026-01-01');
    raise exception 'ÉCHEC : position sans preuve acceptée';
  exception when check_violation then null;
  end;
end $$;

-- 6. Liens Parcoursup : seuls les domaines officiels sont acceptés
do $$ begin
  begin
    insert into public.parcoursup_links (url) values ('https://exemple-frauduleux.fr/formation');
    raise exception 'ÉCHEC : lien Parcoursup non officiel accepté';
  exception when check_violation then null;
  end;
end $$;

-- 7. Communauté : un mineur ne peut pas créer de groupe ; un membre voit les posts publiés
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
do $$ begin
  begin
    insert into public.groups (slug, name, created_by) values ('g-mineur', 'Groupe', '00000000-0000-0000-0000-00000000000d');
    raise exception 'ÉCHEC : un mineur a créé un groupe';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.posts (author_id, category, title, body) values ('00000000-0000-0000-0000-00000000000a', 'sols', 'Question sur les couverts', 'Quels couverts avant un maïs ?');
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.posts) <> 1 then raise exception 'Bob ne voit pas le post publié'; end if;
end $$;
-- Bob ne peut pas publier au nom d'Alice
do $$ begin
  begin
    insert into public.posts (author_id, category, title, body) values ('00000000-0000-0000-0000-00000000000a', 'sols', 'Usurpation', 'x');
    raise exception 'ÉCHEC : usurpation d''auteur';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- 8. L'admin lit le journal d'audit ; un membre non
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.audit_logs) <> 0 then raise exception 'un membre lit le journal d''audit'; end if;
end $$;
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
do $$ begin
  if (select count(*) from public.audit_logs) = 0 then raise exception 'l''admin ne voit pas le journal (changement de rôle attendu)'; end if;
end $$;
reset role;

-- 9. Recherche plein texte
insert into public.documents (id, title, doc_type, url, sections, editorial_status) values ('40000000-0000-0000-0000-000000000001', 'Guide des couverts végétaux', 'guide', 'https://example.org/guide', '{sols}', 'publie');
insert into public.document_chunks (document_id, chunk_index, content, sections) values ('40000000-0000-0000-0000-000000000001', 0, 'Les couverts végétaux limitent l''érosion et améliorent la structure du sol.', '{sols}');
do $$ begin
  if (select count(*) from public.search_chunks('erosion des sols', '{sols}')) <> 1 then raise exception 'search_chunks ne trouve pas le passage (accents ignorés attendus)'; end if;
end $$;


-- ===== 0008 — modules complémentaires =====
-- A. Exploitation virtuelle : privée à son propriétaire (table principale et tables filles)
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.virtual_farms (id, name, orientation) values ('30000000-0000-0000-0000-000000000001', 'Ferme virtuelle d''Alice', 'grandes_cultures');
insert into public.virtual_farm_plots (farm_id, name, area_ha) values ('30000000-0000-0000-0000-000000000001', 'P1', 10);
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.virtual_farms) <> 0 or (select count(*) from public.virtual_farm_plots) <> 0 then
    raise exception 'Bob voit l''exploitation virtuelle d''Alice'; end if;
  begin
    insert into public.virtual_farm_plots (farm_id, name, area_ha) values ('30000000-0000-0000-0000-000000000001', 'Intrus', 1);
    raise exception 'Bob a pu ajouter une parcelle chez Alice';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- B. Lieux : coordonnées exactes d'une exploitation privée masquées sans autorisation explicite
insert into public.agricultural_place_types (id, label) values ('ferme', 'Exploitation volontaire');
insert into public.agricultural_places (id, type_id, name, is_private_farm, editorial_status) values
  ('40000000-0000-0000-0000-000000000001', 'ferme', 'Ferme privée', true, 'publie'),
  ('40000000-0000-0000-0000-000000000002', 'ferme', 'Ferme qui accepte', true, 'publie');
insert into public.place_locations (place_id, geom, precision, publish_exact) values
  ('40000000-0000-0000-0000-000000000001', st_setsrid(st_point(2.1, 48.1), 4326), 'exacte', false),
  ('40000000-0000-0000-0000-000000000002', st_setsrid(st_point(2.2, 48.2), 4326), 'exacte', true);
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.place_locations) <> 1 then raise exception 'coordonnée exacte d''une exploitation privée exposée'; end if;
end $$;
reset role;

-- C. Débats : un commentaire est en attente de modération et n'est visible que de son auteur
insert into public.debate_topics (id, slug, title, editorial_status) values ('50000000-0000-0000-0000-000000000001', 'eau', 'Gestion de l''eau', 'publie');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.debate_comments (topic_id, body) values ('50000000-0000-0000-0000-000000000001', 'Ma question');
do $$ begin
  begin
    insert into public.debate_comments (topic_id, body, status) values ('50000000-0000-0000-0000-000000000001', 'Auto-publié', 'publie');
    raise exception 'un membre a pu publier sans modération';
  exception when insufficient_privilege then null; end;
end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.debate_comments) <> 0 then raise exception 'commentaire non modéré visible par un tiers'; end if;
end $$;
reset role;

-- D. Attestations : impossible de s'en délivrer une soi-même
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  begin
    insert into public.user_certificates (user_id, path_id, kind) values ('00000000-0000-0000-0000-00000000000a', gen_random_uuid(), 'reussite');
    raise exception 'un utilisateur a pu se délivrer une attestation';
  exception when insufficient_privilege then null; end;
end $$;
reset role;


-- =====================================================================
-- Espace professionnel (0009) : droits par rôle et par catégorie
-- =====================================================================
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into public.farm_members (farm_id, user_id, member_role) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000b', 'salarie');
insert into public.crop_campaigns (id, farm_id, name) values ('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Campagne 2026');
insert into public.farm_expenses (farm_id, spent_on, category, amount_eur, campaign_id) values ('10000000-0000-0000-0000-000000000001', '2026-03-01', 'semences', 1200, '40000000-0000-0000-0000-000000000001');
insert into public.farm_change_log (farm_id, target_table, action, after) values ('10000000-0000-0000-0000-000000000001', 'farm_expenses', 'create', '{"amount": 1200}');
insert into public.farm_ai_conversations (farm_id, assistant_id, title) values ('10000000-0000-0000-0000-000000000001', 'agrigestion', 'Conversation privée d''Alice');
do $$ begin
  if (select count(*) from public.farm_expenses) <> 1 then raise exception 'Alice ne voit pas ses dépenses'; end if;
  if (select origin from public.farm_expenses) <> 'saisie' or (select amount_nature from public.farm_expenses) <> 'reel' then raise exception 'provenance ou nature par défaut incorrecte'; end if;
end $$;
reset role;

-- Bob, salarié : lit les parcelles et le calendrier, écrit des tâches, ne voit pas l'économie
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.plots) <> 1 then raise exception 'le salarié ne voit pas les parcelles'; end if;
  if (select count(*) from public.farm_expenses) <> 0 then raise exception 'le salarié voit les dépenses'; end if;
  if (select count(*) from public.farm_change_log) <> 0 then raise exception 'le salarié lit le journal du responsable'; end if;
  if (select count(*) from public.farm_ai_conversations) <> 0 then raise exception 'conversation IA d''Alice visible par Bob'; end if;
end $$;
insert into public.farm_tasks (farm_id, title, planned_on) values ('10000000-0000-0000-0000-000000000001', 'Vidange tracteur', '2026-04-01');
do $$ begin
  begin
    insert into public.farm_expenses (farm_id, spent_on, category, amount_eur) values ('10000000-0000-0000-0000-000000000001', '2026-03-02', 'carburant', 90);
    raise exception 'le salarié a pu saisir une dépense';
  exception when insufficient_privilege then null; end;
  begin
    insert into public.export_jobs (farm_id, format, scope) values ('10000000-0000-0000-0000-000000000001', 'csv', '{parcelles}');
    raise exception 'le salarié a pu lancer un export';
  exception when insufficient_privilege then null; end;
  begin
    update public.farm_members set member_role = 'proprietaire' where user_id = auth.uid();
    if (select member_role from public.farm_members where user_id = auth.uid()) = 'proprietaire' then raise exception 'le salarié s''est promu responsable'; end if;
  end;
  delete from public.farm_tasks;
  if (select count(*) from public.farm_tasks) <> 1 then raise exception 'le salarié a supprimé définitivement une tâche'; end if;
end $$;
reset role;

-- Bob devient comptable : il voit l'économie mais plus les parcelles ; il peut exporter l'économie seulement
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
update public.farm_members set member_role = 'comptable' where user_id = '00000000-0000-0000-0000-00000000000b';
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.farm_expenses) <> 1 then raise exception 'le comptable ne voit pas les dépenses'; end if;
  if (select count(*) from public.plots) <> 0 then raise exception 'le comptable voit les parcelles'; end if;
  if (select count(*) from public.farm_tasks) <> 0 then raise exception 'le comptable voit le calendrier'; end if;
end $$;
insert into public.export_jobs (farm_id, format, scope) values ('10000000-0000-0000-0000-000000000001', 'csv', '{economie}');
do $$ begin
  begin
    insert into public.export_jobs (farm_id, format, scope) values ('10000000-0000-0000-0000-000000000001', 'csv', '{economie,parcelles}');
    raise exception 'le comptable a pu exporter les parcelles';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Accès limité dans le temps : un membre expiré ne voit plus rien
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
update public.farm_members set valid_until = current_date - 1 where user_id = '00000000-0000-0000-0000-00000000000b';
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  if (select count(*) from public.farm_expenses) <> 0 then raise exception 'un accès expiré donne encore accès'; end if;
end $$;
reset role;

-- Isolation : un utilisateur sans lien ne voit aucune donnée professionnelle
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
do $$ begin
  if (select count(*) from public.farm_expenses) + (select count(*) from public.farm_tasks) + (select count(*) from public.crop_campaigns)
     + (select count(*) from public.export_jobs) + (select count(*) from public.farm_change_log) <> 0 then
    raise exception 'données professionnelles visibles hors exploitation';
  end if;
end $$;
reset role;

-- Journal en ajout seul : même le responsable ne peut pas le modifier
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  update public.farm_change_log set after = '{"amount": 1}';
  delete from public.farm_change_log;
  if (select after->>'amount' from public.farm_change_log limit 1) <> '1200' then raise exception 'journal modifiable'; end if;
end $$;
reset role;

\echo 'Tous les tests RLS sont passés.'

-- Toutes les tables du schéma public (hors extensions) doivent avoir la RLS activée.
do $$
declare missing text;
begin
  select string_agg(c.relname, ', ') into missing
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
    -- tables appartenant à une extension (ex. spatial_ref_sys de PostGIS) exclues
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e');
  if missing is not null then
    raise exception 'Tables sans RLS : %', missing;
  end if;
end $$;
