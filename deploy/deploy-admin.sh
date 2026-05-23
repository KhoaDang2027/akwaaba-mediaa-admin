#!/usr/bin/env bash
# Deploy Admin: rsync + pnpm build + pm2.
#
# Chạy từ root repo akwaaba-media-admin:
#   bash deploy/deploy-admin.sh
#
# Biến tuỳ chọn:
#   DEPLOY_HOST, DEPLOY_USER, DEPLOY_SSH_PASSWORD
#   DEPLOY_ADMIN_DIR, DEPLOY_ADMIN_PM2
#   DEPLOY_SKIP_BUILD — "1" = bỏ qua build (chỉ rsync)
#
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/lib/common-remote.sh"

ADMIN_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

DEPLOY_HOST="${DEPLOY_HOST:-}"
DEPLOY_USER="${DEPLOY_USER:-root}"
DEPLOY_SSH_PASSWORD="${DEPLOY_SSH_PASSWORD:-}"
DEPLOY_ADMIN_DIR="${DEPLOY_ADMIN_DIR:-/root/akwaaba-media-admin}"
DEPLOY_ADMIN_PM2="${DEPLOY_ADMIN_PM2:-akwaaba-admin}"

deploy_remote_require_cmd sshpass rsync ssh

if [[ -z "$DEPLOY_HOST" ]]; then
  read -r -p "SSH host (IP hoặc domain): " DEPLOY_HOST
fi
[[ -n "$DEPLOY_HOST" ]] || {
  echo "Cần DEPLOY_HOST." >&2
  exit 1
}

deploy_remote_load_ssh_password
cleanup() {
  unset SSHPASS 2>/dev/null || true
}
trap cleanup EXIT

echo ""
echo "============================================================"
echo "  AKWAABA MEDIA — Deploy Admin"
echo "============================================================"
echo "  Host:     ${DEPLOY_USER}@${DEPLOY_HOST}"
echo "  Remote:   ${DEPLOY_ADMIN_DIR}"
echo "  PM2:      ${DEPLOY_ADMIN_PM2}"
echo "============================================================"
echo ""

echo ">>> [1/2] Rsync..."
deploy_remote_rsync \
  --exclude node_modules \
  --exclude .next \
  --exclude .turbo \
  --exclude dist \
  --exclude .git \
  --exclude '*.log' \
  "$ADMIN_ROOT/" "${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_ADMIN_DIR}/"
echo "    OK"

if [[ "${DEPLOY_SKIP_BUILD:-}" == "1" ]]; then
  echo ""
  echo ">>> [SKIP] Build — DEPLOY_SKIP_BUILD=1"
  echo "=== Xong (chỉ rsync) ==="
  exit 0
fi

echo ""
echo ">>> [2/2] Build & restart..."
deploy_remote_ssh_base \
  "set -euo pipefail
cd '${DEPLOY_ADMIN_DIR}'
pnpm install
pnpm build
pm2 restart '${DEPLOY_ADMIN_PM2}' || pm2 start npm --name '${DEPLOY_ADMIN_PM2}' -- start
echo ''
pm2 status
"

echo ""
echo "============================================================"
echo "  === DEPLOY ADMIN HOÀN TẤT ==="
echo "============================================================"
echo ""
echo "Kiểm tra:"
echo "  Status:  pm2 status"
echo "  Logs:    pm2 logs ${DEPLOY_ADMIN_PM2}"
echo ""
