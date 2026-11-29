#!/usr/bin/env bash
# Checks GitHub for a new Festkassa version and applies it. Run by the festkassa-update.timer every 2 minutes.
# Your data lives in a Docker volume and is never touched by updates.
set -euo pipefail
cd "$(dirname "$0")/.."
BRANCH="${FESTKASSA_BRANCH:-main}"
git fetch -q origin "$BRANCH"
if [ "$(git rev-parse HEAD)" = "$(git rev-parse "origin/$BRANCH")" ]; then exit 0; fi
echo "Updating Festkassa: $(git rev-parse --short HEAD) → $(git rev-parse --short "origin/$BRANCH")  ($(git log -1 --format=%s "origin/$BRANCH"))"
git reset -q --hard "origin/$BRANCH"     # keeps deploy/.env (not tracked)
cd deploy
docker compose up -d --build
docker image prune -f >/dev/null
echo "✓ Festkassa updated."
