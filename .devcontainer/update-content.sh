#!/usr/bin/env bash
# Warms npm and uv caches with the team starter so installs during the lab take seconds.
# Runs on creation and again when repository content changes (Codespaces prebuild).
set -euo pipefail

LAB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$HOME/.local/bin:$PATH"

WARM="$(mktemp -d)"
trap 'rm -rf "$WARM"' EXIT

echo "==> Warm caches with the team starter"
node "$LAB_ROOT/plugins/team-web-standards/skills/team-starter/scripts/scaffold.mjs" "$WARM" --name "Cache Warmup"
(cd "$WARM/frontend" && npm install --no-audit --no-fund)
uv sync --directory "$WARM/backend"

echo "==> Workspace"
node "$LAB_ROOT/scripts/hol.mjs" setup
