#!/usr/bin/env bash
# ProfileSEO — VPS1 deploy script.
#
# Builds the static export locally and rsyncs to /opt/profileseo/<timestamp>/
# on the VPS, then atomically flips the `current` symlink.
#
# Usage: ./deploy/deploy.sh
#
# Required:
#  - SSH access to VPS1 as your usual user (key-based)
#  - Caddy snippet in deploy/Caddyfile.snippet already merged into
#    /srv/vps-infrastructure/infrastructure/caddy/Caddyfile (the live, bind-mounted file)
#  - /var/www/profileseo bind mount added to the Caddy compose
#  - DNS A record profileseo.fr → 72.60.89.147

set -euo pipefail

VPS_HOST="${PROFILESEO_VPS_HOST:-72.60.89.147}"
VPS_USER="${PROFILESEO_VPS_USER:-root}"
REMOTE_BASE="/var/www/profileseo"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
REMOTE_DIR="${REMOTE_BASE}/releases/${STAMP}"
CURRENT_LINK="${REMOTE_BASE}/current"

echo "→ Building static export..."
NEXT_PUBLIC_UMAMI_URL="${NEXT_PUBLIC_UMAMI_URL:-https://analytics.guia.fr}" \
NEXT_PUBLIC_UMAMI_WEBSITE_ID="${NEXT_PUBLIC_UMAMI_WEBSITE_ID:-}" \
  npm run build

if [ ! -d "out" ]; then
  echo "❌ out/ not found after build. Aborting." >&2
  exit 1
fi

echo "→ Preparing remote directory ${REMOTE_DIR}..."
ssh "${VPS_USER}@${VPS_HOST}" "mkdir -p ${REMOTE_DIR}"

echo "→ Rsyncing out/ → ${VPS_HOST}:${REMOTE_DIR}..."
rsync -avz --delete out/ "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/"

echo "→ Flipping symlink ${CURRENT_LINK} → ${REMOTE_DIR}..."
ssh "${VPS_USER}@${VPS_HOST}" "ln -sfn ${REMOTE_DIR} ${CURRENT_LINK}"

echo "→ Reloading Caddy (via safe-caddy-reload.sh on VPS1)..."
ssh "${VPS_USER}@${VPS_HOST}" "/usr/local/bin/safe-caddy-reload.sh"

echo "→ Smoke test..."
sleep 2
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://profileseo.fr/" || echo "fail")
if [ "$HTTP_CODE" = "200" ]; then
  echo "✅ Deploy OK — https://profileseo.fr/ returned 200"
else
  echo "⚠️  Deploy completed but smoke test got HTTP ${HTTP_CODE}"
fi

# Prune old releases — keep the 5 most recent
ssh "${VPS_USER}@${VPS_HOST}" "ls -1t ${REMOTE_BASE}/releases | tail -n +6 | xargs -I {} rm -rf ${REMOTE_BASE}/releases/{}"
echo "✅ Done. Release: ${STAMP}"
