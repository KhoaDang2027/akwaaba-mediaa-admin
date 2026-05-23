#!/usr/bin/env bash
# Dùng chung cho script deploy SSH: nhập mật khẩu, không in ra log.
#
# Ưu tiên mật khẩu: SSHPASS → DEPLOY_SSH_PASSWORD → nhập ẩn (read -s)

deploy_remote_require_cmd() {
  local c
  for c in "$@"; do
    command -v "$c" >/dev/null 2>&1 || {
      echo "Thiếu lệnh: $c (ví dụ: brew install ${c})" >&2
      exit 1
    }
  done
}

deploy_remote_load_ssh_password() {
  if [[ -n "${SSHPASS:-}" ]]; then
    export SSHPASS
    return 0
  fi
  if [[ -n "${DEPLOY_SSH_PASSWORD:-}" ]]; then
    export SSHPASS="$DEPLOY_SSH_PASSWORD"
    return 0
  fi
  local s
  read -r -s -p "Mật khẩu SSH (${DEPLOY_USER}@${DEPLOY_HOST}): " s || true
  printf '\n' >&2
  export SSHPASS="$s"
}

deploy_remote_ssh_base() {
  sshpass -e ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null \
    "${DEPLOY_USER}@${DEPLOY_HOST}" "$@"
}

deploy_remote_rsync() {
  local rsync_ssh='ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null'
  sshpass -e rsync -az -e "$rsync_ssh" "$@"
}
