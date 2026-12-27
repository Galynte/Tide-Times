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

preview_one "Amazfit Bip Max" "1-Amazfit-Bip-Max"
preview_one "Amazfit Bip 6" "2-Amazfit-Bip-6-only"

cat > "$out/INSTALL.txt" <<'EOF'
Scan 1-Amazfit-Bip-Max.png if the Zepp app shows Amazfit Bip Max.
The Bip Max is also sold as Bip 6 Max. Do not scan the Bip 6 code on a Bip Max.

Scan 2-Amazfit-Bip-6-only.png only if the Zepp app shows Amazfit Bip 6.

Open the Zepp app, go to the watch page, open Developer Mode, and scan from there.
If Zepp says the app does not exist on this device, the scanned code was built for the other watch.
EOF
