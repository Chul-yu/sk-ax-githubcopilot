#!/usr/bin/env bash
# Runs once when the container is created. Included in Codespaces prebuilds.
set -euo pipefail

LAB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SPEC_KIT_REF="v1.4.9"
export PATH="$HOME/.local/bin:$PATH"

echo "==> uv, and PyYAML for the optional Spec Kit scripts (clarify, analyze, checklist read templates with python3 + yaml)"
python3 -m pip install --user --quiet --upgrade uv pyyaml

echo "==> Spec Kit ${SPEC_KIT_REF}"
uv tool install specify-cli --force --from "git+https://github.com/github/spec-kit.git@${SPEC_KIT_REF}"

echo "==> GitHub Copilot CLI"
npm install -g @github/copilot

echo "==> hol command (npm global bin is already on PATH)"
chmod +x "$LAB_ROOT/scripts/hol.mjs"
ln -sf "$LAB_ROOT/scripts/hol.mjs" "$(npm prefix -g)/bin/hol"

bash "$LAB_ROOT/.devcontainer/update-content.sh"
