#!/usr/bin/env bash
# Bounded retry wrapper for Gradle dependency resolution against transient
# repository failures (HTTP 429/502/503/504, socket read/connect timeouts,
# connection resets). Genuine build failures are never retried and the
# command's own exit status is always propagated.
#
# Usage: gradle_retry_build.sh <max_attempts> <command> [args...]
# Environment: GRADLE_RETRY_BASE_DELAY_SECONDS (default 20); backoff is
# linear (base * attempt) capped at 180 seconds per wait.
set -euo pipefail

usage() {
  echo "usage: gradle_retry_build.sh <max_attempts> <command> [args...]" >&2
  exit 2
}

[ "$#" -ge 2 ] || usage
max_attempts="$1"
shift
case "$max_attempts" in
  ''|*[!0-9]*) echo "max_attempts must be a positive integer" >&2; exit 2 ;;
esac
[ "$max_attempts" -ge 1 ] || { echo "max_attempts must be >= 1" >&2; exit 2; }

base_delay="${GRADLE_RETRY_BASE_DELAY_SECONDS:-20}"
case "$base_delay" in
  ''|*[!0-9]*) echo "GRADLE_RETRY_BASE_DELAY_SECONDS must be a non-negative integer" >&2; exit 2 ;;
esac

# Patterns that identify a transient repository/network failure. Anything
# else (compilation error, test failure, lint error, missing SDK) is treated
# as a real failure and is reported immediately without a retry.
retryable='HTTP (429|502|503|504)|Too Many Requests|Received status code (429|502|503|504)|Could not (GET|HEAD|POST) .*(429|502|503|504)|Read timed out|Connect timed out|Connection reset|Remote host terminated the handshake'

log="$(mktemp)"
trap 'rm -f "$log"' EXIT

attempt=1
while :; do
  echo "==> Attempt ${attempt}/${max_attempts}: $*"
  set +e
  "$@" 2>&1 | tee "$log"
  status="${PIPESTATUS[0]}"
  set -e

  if [ "$status" -eq 0 ]; then
    exit 0
  fi

  if ! grep -Eq "$retryable" "$log"; then
    echo "==> Build failed with a non-retryable error (exit ${status}); no retry attempted." >&2
    exit "$status"
  fi

  if [ "$attempt" -ge "$max_attempts" ]; then
    echo "==> Repository still failing after ${attempt} attempt(s) (exit ${status}); giving up." >&2
    exit "$status"
  fi

  delay=$(( base_delay * attempt ))
  if [ "$delay" -gt 180 ]; then delay=180; fi
  echo "==> Transient repository failure detected (exit ${status}); retrying in ${delay}s."
  sleep "$delay"
  attempt=$(( attempt + 1 ))
done
