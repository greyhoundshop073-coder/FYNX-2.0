#!/usr/bin/env bash
set -Eeuo pipefail

fail() {
  printf '::error::%s\n' "$1" >&2
  exit 1
}

# CI-only guard. Never use this verifier against a Neon/Railway/production URL.
[[ "${GITHUB_ACTIONS:-}" == "true" ]] || fail "This verifier runs only inside GitHub Actions."
: "${SOURCE_DATABASE_URL:?SOURCE_DATABASE_URL is required}"
: "${RESTORE_DATABASE_URL:?RESTORE_DATABASE_URL is required}"
: "${GITHUB_SHA:?GITHUB_SHA is required}"
[[ "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ ]] || fail "GITHUB_SHA must be a full commit SHA."

node - "$SOURCE_DATABASE_URL" "$RESTORE_DATABASE_URL" <<'NODE'
const [sourceValue, restoreValue] = process.argv.slice(2);
const source = new URL(sourceValue);
const restore = new URL(restoreValue);
const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
if (!['postgres:', 'postgresql:'].includes(source.protocol) ||
    !['postgres:', 'postgresql:'].includes(restore.protocol)) {
  throw new Error('PostgreSQL URLs are required.');
}
if (!allowedHosts.has(source.hostname) || !allowedHosts.has(restore.hostname)) {
  throw new Error('The verifier refuses non-loopback database hosts.');
}
if (source.pathname !== '/fynx_test' || restore.pathname !== '/fynx_backup_restore') {
  throw new Error('Only fynx_test → fynx_backup_restore is permitted.');
}
NODE

command -v docker >/dev/null 2>&1 || fail "Docker is required for the PostgreSQL 17 client container."
backup_dir="$(mktemp -d "${RUNNER_TEMP:-/tmp}/fynx-postgres-restore.XXXXXX")"
trap 'rm -rf "$backup_dir"' EXIT
backup_marker="phase2-backup-restore:${GITHUB_SHA}"
docker_args=(run --rm --network host --env "SOURCE_DATABASE_URL=$SOURCE_DATABASE_URL" --env "RESTORE_DATABASE_URL=$RESTORE_DATABASE_URL" --env "BACKUP_MARKER=$backup_marker")

# Add a synthetic run marker so the restore verifies data as well as schema.
docker "${docker_args[@]}" postgres:17 psql --no-psqlrc --set=ON_ERROR_STOP=1 \
  "$SOURCE_DATABASE_URL" \
  -c "CREATE SCHEMA IF NOT EXISTS fynx_backup_verification;
      CREATE TABLE IF NOT EXISTS fynx_backup_verification.marker (
        name text PRIMARY KEY,
        value text NOT NULL
      );
      INSERT INTO fynx_backup_verification.marker(name, value)
      VALUES ('ci', '$backup_marker')
      ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value;"

# Create the archive on the runner's temporary filesystem, not in the repository.
docker run --rm --network host --env "SOURCE_DATABASE_URL=$SOURCE_DATABASE_URL" \
  --volume "$backup_dir:/backup" postgres:17 \
  pg_dump --format=custom --no-owner --no-acl \
  --file=/backup/fynx-postgres.dump "$SOURCE_DATABASE_URL"
test -s "$backup_dir/fynx-postgres.dump" || fail "pg_dump produced an empty archive."

# Recreate the restore target, restore, verify the marker/schema, then delete the DB.
docker "${docker_args[@]}" postgres:17 dropdb --if-exists \
  --maintenance-db="$SOURCE_DATABASE_URL" fynx_backup_restore >/dev/null 2>&1 || true
docker "${docker_args[@]}" postgres:17 createdb \
  --maintenance-db="$SOURCE_DATABASE_URL" fynx_backup_restore

cleanup_restore_db() {
  docker "${docker_args[@]}" postgres:17 dropdb --if-exists \
    --maintenance-db="$SOURCE_DATABASE_URL" fynx_backup_restore >/dev/null 2>&1 || true
}
trap 'cleanup_restore_db; rm -rf "$backup_dir"' EXIT

docker run --rm --network host --env "RESTORE_DATABASE_URL=$RESTORE_DATABASE_URL" \
  --volume "$backup_dir:/backup" postgres:17 \
  pg_restore --exit-on-error --no-owner --no-acl \
  --dbname="$RESTORE_DATABASE_URL" /backup/fynx-postgres.dump

restored_marker="$(docker "${docker_args[@]}" postgres:17 psql --no-psqlrc \
  --set=ON_ERROR_STOP=1 --tuples-only --no-align "$RESTORE_DATABASE_URL" \
  -c "SELECT value FROM fynx_backup_verification.marker WHERE name = 'ci';")"
[[ "$restored_marker" == "$backup_marker" ]] || fail "Restored synthetic data marker did not match."

restored_schema="$(docker "${docker_args[@]}" postgres:17 psql --no-psqlrc \
  --set=ON_ERROR_STOP=1 --tuples-only --no-align "$RESTORE_DATABASE_URL" \
  -c "SELECT CASE WHEN
    (SELECT count(*) FROM public.schema_migrations) >= 9
    AND to_regclass('public.outbox_messages') IS NOT NULL
    AND to_regclass('public.identity_users') IS NOT NULL
    AND to_regclass('public.identity_sessions') IS NOT NULL
    AND to_regclass('public.media_assets') IS NOT NULL
    AND to_regclass('public.notification_preferences') IS NOT NULL
    AND to_regclass('public.notifications') IS NOT NULL
    AND to_regclass('public.notification_event_receipts') IS NOT NULL
    THEN 'ok' ELSE 'missing' END;")"
[[ "$restored_schema" == "ok" ]] || fail "One or more required Phase 2 tables/migrations were missing after restore."

printf 'Disposable PostgreSQL backup/restore verification passed (synthetic data, PostgreSQL 17).\n'
