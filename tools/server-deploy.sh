#!/usr/bin/env bash
# Driftsätter Pixel Zoos server (server/) på Cloudflare: Worker + Durable Object (Hub = spelare, vänner,
# dagens resultat, pushkoder; timjobbet går på hubbens larm, ingen cron) + egen domän pixelzoo.8bitcat.io. Kör i Git Bash.
#   bash tools/server-deploy.sh            # ny kod
#   bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY (Apples .p8) och TEST_NYCKEL (för server/test.mjs)
# Nycklarna läses bara här och skrivs aldrig ut.
set -euo pipefail
cd "$(dirname "$0")/../server"
export CLOUDFLARE_API_TOKEN="$(tr -d '\r\n ' < /c/Users/palss/.secrets/cloudflare-workers.txt)"
# wrangler: egen node_modules om den finns, annars Frostlines (samma version, slipper en stor kopia)
WR="node node_modules/wrangler/bin/wrangler.js"
[ -f node_modules/wrangler/bin/wrangler.js ] || WR="node /d/GamesProjects/frostline-angler/server/node_modules/wrangler/bin/wrangler.js"
export CLOUDFLARE_ACCOUNT_ID="$($WR whoami 2>/dev/null | grep -oE '[0-9a-f]{32}' | head -1)"
$WR deploy 2>&1 | grep -vE "^\s*$" | tail -8
if [ "${1:-}" = "--secrets" ]; then
  tr -d '\r' < /c/Users/palss/Downloads/AuthKey_LSUKCX663J.p8 | $WR secret put APNS_KEY > /dev/null && echo "APNS_KEY satt"
  TESTFIL=/c/Users/palss/.secrets/pixelzoo-test.txt
  [ -s "$TESTFIL" ] || node -e "process.stdout.write(require('crypto').randomBytes(24).toString('hex'))" > "$TESTFIL"
  tr -d '\r\n ' < "$TESTFIL" | $WR secret put TEST_NYCKEL > /dev/null && echo "TEST_NYCKEL satt"
fi
echo "---"; curl -s https://pixelzoo.8bitcat.io/ || true; echo
