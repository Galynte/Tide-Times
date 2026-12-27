#!/usr/bin/env bash
set -euo pipefail

out="${ARTIFACT_DIR:-artifacts}"
mkdir -p "$out"
node scripts/restore-zeus-login.mjs

status="$(npx zeus status)"
printf '%s\n' "$status"
if printf '%s\n' "$status" | grep -q "no login"; then
  echo "Zepp login was not restored. Refresh the ZEUS_CONFIG secret."
  exit 1
fi

preview_one() {
  local device="$1"
  local slug="$2"
  local url_file
  url_file="$(mktemp)"
  rm -rf dist
  ZEUS_PREVIEW_URL_FILE="$url_file" NODE_OPTIONS="--require ./scripts/zeus-preview-hook.cjs" \
    npx zeus preview -t "$device"
  if [[ ! -s "$url_file" ]]; then
    echo "Zeus did not return a preview URL for ${device}."
    exit 1
  fi
  node scripts/write-qr.mjs "$url_file" "$out/${slug}.png"
  rm -f "$url_file"
}

preview_one "Amazfit Bip Max" "TideTimes-BipMax"
preview_one "Amazfit Bip 6" "TideTimes-Bip6"
