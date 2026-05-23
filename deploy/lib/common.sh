#!/usr/bin/env bash
# Helpers cho script deploy (prompt, không log mật khẩu).

deploy_read_line() {
  local prompt="$1"
  local default="${2:-}"
  local input
  if [[ -n "$default" ]]; then
    read -r -p "${prompt} [${default}]: " input || true
    echo "${input:-$default}"
  else
    read -r -p "${prompt}: " input || true
    echo "${input:-}"
  fi
}

deploy_read_secret() {
  local prompt="$1"
  local s
  read -r -s -p "${prompt}: " s || true
  printf '\n' >&2
  printf '%s' "$s"
}

deploy_read_secret_confirm() {
  local prompt="$1"
  local a b
  while true; do
    a="$(deploy_read_secret "${prompt}")"
    b="$(deploy_read_secret "Nhập lại ${prompt}")"
    if [[ "$a" == "$b" ]]; then
      echo -n "$a"
      return 0
    fi
    echo "Hai lần nhập không khớp, thử lại." >&2
  fi
}

deploy_require_cmd() {
  local c
  for c in "$@"; do
    command -v "$c" >/dev/null 2>&1 || {
      echo "Thiếu lệnh: $c" >&2
      exit 1
    }
  done
}

# Bash 3.2–safe (không dùng ${var,,})
deploy_is_yes() {
  local x
  x="$(echo "${1:-}" | tr '[:upper:]' '[:lower:]')"
  [[ "$x" == "y" || "$x" == "yes" ]]
}
