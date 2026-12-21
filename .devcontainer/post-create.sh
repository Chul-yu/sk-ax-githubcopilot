#!/usr/bin/env bash
# Copyright (c) Microsoft Corporation.
# SPDX-License-Identifier: MIT
#
# Runs for each participant after the codespace is created.
set -euo pipefail

LAB_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$HOME/.local/bin:$PATH"

node "$LAB_ROOT/scripts/hol.mjs" setup

cat <<'MSG'

Github-Copilot Lab 준비 완료.
  1) 터미널에서 hol doctor 를 실행합니다.
  2) 실습 가이드: https://github.com/daeungo1/sk-ax-githubcopilot/blob/main/labs/README.md
MSG
