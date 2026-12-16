#!/usr/bin/env bash
# CPU verification pipeline: check + build + local wrangler dev + site audit + interactions + screenshots.
# Prints compact summaries only so agents don't pull huge logs into context.
set -uo pipefail
cd "$(dirname "$0")/.."
PORT="${PORT:-8788}"
BASE="${BASE_URL:-http://127.0.0.1:${PORT}}"
export BASE_URL="$BASE"

node scripts/sync-routes.mjs >/dev/null
echo "== check =="
bun run check 2>&1 | tail -n 4 || exit 1
echo "== build =="
bun run build 2>&1 | tail -n 2 || exit 1

if [ "${BASE_URL:-}" != "http://127.0.0.1:${PORT}" ]; then
  # Audit an already-running/deployed URL (e.g. BASE_URL=https://site.workers.dev).
  echo "== site audit =="; node scripts/check-site.mjs 2>&1 | tail -n 25
  echo "== interactions =="; node scripts/check-interactions.mjs 2>&1 | tail -n 10
  exit $?
fi

LOG="/tmp/wrangler-dev-$$.log"
WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true CI=1 bunx wrangler dev --port "$PORT" --ip 127.0.0.1 --local >"$LOG" 2>&1 &
WPID=$!
trap 'kill $WPID 2>/dev/null || true; rm -f "$LOG"' EXIT
curl -sS --retry 20 --retry-connrefused --retry-delay 1 --max-time 60 -o /dev/null "$BASE/" || { echo "wrangler dev did not start"; tail -n 20 "$LOG"; exit 1; }

echo "== site audit =="; node scripts/check-site.mjs 2>&1 | tail -n 25
echo "== interactions =="; node scripts/check-interactions.mjs 2>&1 | tail -n 10
if [ "${SKIP_SCREENSHOTS:-0}" != "1" ]; then
  echo "== screenshots =="; node scripts/screenshots.mjs 2>&1 | tail -n 8
fi
