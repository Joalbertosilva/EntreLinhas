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
# Padrão: --no-wait (não bloqueia o terminal). Para esperar o APK no fim: MOBILE_EAS_WAIT=1 pnpm mobile:build:apk
WAIT="${MOBILE_EAS_WAIT:-}"
if [[ "$WAIT" == "1" ]]; then
  DEFAULT_ARGS=(--profile preview --platform android)
else
  DEFAULT_ARGS=(--profile preview --platform android --no-wait)
fi
if (($# == 0)); then
  "$EAS" build "${DEFAULT_ARGS[@]}"
else
  "$EAS" build "${DEFAULT_ARGS[@]}" "$@"
fi
if [[ "$WAIT" != "1" ]]; then
  echo ""
  echo "O build continua na nuvem. Baixe o APK só quando o status for FINISHED em expo.dev → Builds."
  echo "Instale esse APK (desinstale o app antigo antes). Versão esperada: app.json version + android.versionCode."
  echo "Para o terminal esperar e mostrar o link do artefato: MOBILE_EAS_WAIT=1 pnpm mobile:build:apk"
fi