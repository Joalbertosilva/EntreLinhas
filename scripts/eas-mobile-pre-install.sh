#!/usr/bin/env bash
# EAS Build: instala dependências do monorepo na raiz (workspace pnpm + pacotes @tcc-sistema/*).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if command -v corepack >/dev/null 2>&1; then
  corepack enable
  corepack prepare pnpm@11.1.2 --activate
fi

pnpm install --frozen-lockfile