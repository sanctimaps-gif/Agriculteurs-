#!/usr/bin/env bash
# Applique toutes les migrations sur une base PostgreSQL vierge et exécute les tests RLS.
# Usage : PGHOST=/tmp PGPORT=54329 PGUSER=postgres bash supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB=agriterre_test
psql -q -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists $DB" -c "create database $DB"
psql -q -v ON_ERROR_STOP=1 -d $DB -f tests/00_supabase_stub.sql
for f in migrations/*.sql; do
  echo "→ $f"
  psql -q -v ON_ERROR_STOP=1 -d $DB -f "$f"
done
psql -q -v ON_ERROR_STOP=1 -d $DB -f tests/99_grants.sql
echo "→ tests RLS"
psql -q -v ON_ERROR_STOP=1 -d $DB -f tests/rls_test.sql
echo "OK : migrations et tests RLS réussis"
