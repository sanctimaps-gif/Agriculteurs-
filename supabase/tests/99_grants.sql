-- Reproduit les privilèges par défaut de Supabase (la sécurité repose sur RLS).
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
