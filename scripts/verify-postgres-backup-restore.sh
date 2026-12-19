#!/usr/bin/env bash
set -euo pipefail

# CI-only PostgreSQL logical backup/restore mechanics check.
# Refuse non-loopback targets and require an explicit synthetic-test flag.
if [[ "${FYNX_P2_006_SYNTHETIC_RESTORE:-}" != "1" ]]; then
  echo "Refusing to run: set FYNX_P2_006_SYNTHETIC_RESTORE=1 for the disposable CI database." >&2
  exit 2
fi

PGHOST="${PGHOST:-127.0.0.1}"
PGPORT="${PGPORT:-5432}"
PGUSER="${PGUSER:-fynx}"
PGPASSWORD="${PGPASSWORD:?PGPASSWORD must be set for the disposable CI PostgreSQL service}"
POSTGRES_CLIENT_IMAGE="${POSTGRES_CLIENT_IMAGE:-public.ecr.aws/docker/library/postgres:17}"

case "$PGHOST" in
  127.0.0.1|localhost) ;;
  *) echo "Refusing non-loopback PostgreSQL host: $PGHOST" >&2; exit 2 ;;
esac

client() {
  docker run --rm --interactive --network host \
    --env PGPASSWORD="$PGPASSWORD" \
    --env PGUSER="$PGUSER" \
    "$POSTGRES_CLIENT_IMAGE" "$@"
}

source_db="fynx_p2_006_backup_source"
restored_db="fynx_p2_006_backup_restored"
backup_file="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/fynx-p2-006-${GITHUB_RUN_ID:-local}.dump"

cleanup() {
  client dropdb --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" --if-exists "$restored_db" >/dev/null 2>&1 || true
  client dropdb --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" --if-exists "$source_db" >/dev/null 2>&1 || true
  rm -f "$backup_file"
}
trap cleanup EXIT

ready=0
for attempt in $(seq 1 30); do
  if client pg_isready -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 2
done
if [[ "$ready" != "1" ]]; then
  echo "Disposable PostgreSQL service did not become ready." >&2
  exit 1
fi

client createdb --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" "$source_db"
client psql --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" --dbname "$source_db" --set ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE public.restore_probe (
  id integer PRIMARY KEY,
  marker text NOT NULL CONSTRAINT restore_probe_marker_nonempty CHECK (length(marker) > 0),
  created_at timestamptz NOT NULL
);
CREATE INDEX restore_probe_marker_idx ON public.restore_probe (marker);
INSERT INTO public.restore_probe (id, marker, created_at) VALUES
  (1, 'FYNX-P2-006-SYNTHETIC-RESTORE-ONE', '2026-12-12T00:00:00Z'),
  (2, 'FYNX-P2-006-SYNTHETIC-RESTORE-TWO', '2026-12-12T00:01:00Z');
SQL

client pg_dump --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --format=custom --no-owner --no-acl "$source_db" > "$backup_file"
test -s "$backup_file"
client pg_restore --list < "$backup_file" >/dev/null

client createdb --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" "$restored_db"
client pg_restore --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --dbname "$restored_db" --no-owner --no-acl --exit-on-error < "$backup_file"

actual_count="$(client psql --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --dbname "$restored_db" --no-align --tuples-only \
  --command "SELECT count(*) FROM public.restore_probe;")"
actual_markers="$(client psql --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --dbname "$restored_db" --no-align --tuples-only \
  --command "SELECT string_agg(marker, ',' ORDER BY id) FROM public.restore_probe;")"
actual_index_count="$(client psql --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --dbname "$restored_db" --no-align --tuples-only \
  --command "SELECT count(*) FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'restore_probe_marker_idx';")"
actual_constraint_count="$(client psql --host "$PGHOST" --port "$PGPORT" --username "$PGUSER" \
  --dbname "$restored_db" --no-align --tuples-only \
  --command "SELECT count(*) FROM pg_constraint WHERE conname = 'restore_probe_marker_nonempty';")"

expected_markers="FYNX-P2-006-SYNTHETIC-RESTORE-ONE,FYNX-P2-006-SYNTHETIC-RESTORE-TWO"
[[ "$actual_count" == "2" ]] || { echo "Expected 2 restored rows, found $actual_count" >&2; exit 1; }
[[ "$actual_markers" == "$expected_markers" ]] || { echo "Restored synthetic markers do not match." >&2; exit 1; }
[[ "$actual_index_count" == "1" ]] || { echo "Restored marker index is missing." >&2; exit 1; }
[[ "$actual_constraint_count" == "1" ]] || { echo "Restored CHECK constraint is missing." >&2; exit 1; }

echo "PASS synthetic PostgreSQL logical backup/restore: 2 rows, exact markers, index and CHECK constraint restored."
echo "Scope: disposable PostgreSQL 17 CI service only; no Neon, Railway, production or customer data was used."
