#!/usr/bin/env bash
set -euo pipefail

out="${ARTIFACT_DIR:-artifacts}"
mkdir -p "$out"
node scripts/check-display.mjs
node scripts/check-watch-tides.mjs

build_one() {
  local device="$1"
  local dest="$2"
  rm -rf dist
  npx zeus build -t "$device"
  npx zeus prune
  cp "$(ls -t dist/*.zab | head -1)" "$dest"
}

build_one "Amazfit Bip Max" "$out/TideTimes-BipMax.zab"
build_one "Amazfit Bip 6" "$out/TideTimes-Bip6.zab"

python3 scripts/make-store-assets.py
cp store/* "$out/"

ls -lh "$out"
