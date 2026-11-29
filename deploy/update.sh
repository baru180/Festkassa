#!/usr/bin/env bash
# Apply a new Festkassa version: upload the new files over the old ones, then run this. Data is kept.
set -euo pipefail
cd "$(dirname "$0")"
docker compose up -d --build
echo "✓ Updated."
