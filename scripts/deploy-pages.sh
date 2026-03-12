#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/marius/.openclaw/workspace/portfolio-dashboard"
ARCHIVE="/tmp/portfolio-dashboard-pages.zip"
CF_SCRIPT="/home/marius/.openclaw/workspace/skills/cloudflare-compute/scripts/manage_compute.py"
BRANCH="master"

cd "$ROOT"

if [ ! -d node_modules ]; then
  npm install --no-audit --no-fund
fi

npm run build

rm -f "$ARCHIVE"
(
  cd dist
  zip -r "$ARCHIVE" .
)

python "$CF_SCRIPT" deploy-pages --project alfred-portfolio-dashboard --zip "$ARCHIVE" --branch "$BRANCH"
