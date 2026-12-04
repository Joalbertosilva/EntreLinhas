#!/usr/bin/env bash
# Dispara EAS Build (APK) sem passar por `pnpm exec` (evita deps check que falha no pnpm 11).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# EAS usa os.tmpdir() para shallow-clone + tarball.
# - /tmp cheio → git exit 128
# - TMPDIR *dentro* do repo → EINVAL (não pode copiar o projeto para subpasta de si mesmo)
if [[ -z "${TMPDIR:-}" ]]; then
  _parent="$(dirname "$ROOT")"
  if [[ -d "$_parent" && "$_parent" != "$ROOT" ]]; then
    export TMPDIR="$_parent/.eas-upload-tmp"
  else
    export TMPDIR="${XDG_CACHE_HOME:-$HOME/.cache}/eas-upload-tmp"
  fi
fi
mkdir -p "$TMPDIR"
EAS="$ROOT/node_modules/.bin/eas"
if [[ ! -x "$EAS" ]]; then
  echo "eas-cli não encontrado. Rode na raiz: pnpm install"
  exit 1
fi
cd "$ROOT/apps/mobile"
# --no-wait: não bloqueia horas no terminal (acompanhe em expo.dev → Builds).
DEFAULT_ARGS=(--profile preview --platform android --no-wait)
if (($# == 0)); then
  exec "$EAS" build "${DEFAULT_ARGS[@]}"
else
  exec "$EAS" build "${DEFAULT_ARGS[@]}" "$@"
fi