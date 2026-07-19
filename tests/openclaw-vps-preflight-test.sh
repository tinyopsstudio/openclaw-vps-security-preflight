#!/usr/bin/env bash

set -euo pipefail

ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
SCRIPT="$ROOT/scripts/openclaw-vps-preflight.sh"
SKILL_SCRIPT="$ROOT/skills/openclaw-vps-security-preflight/scripts/openclaw-vps-preflight.sh"
TMP_DIR=$(mktemp -d)
MOCK_BIN="$TMP_DIR/bin"
trap 'rm -rf "$TMP_DIR"' EXIT
mkdir -p "$MOCK_BIN"

if ! cmp -s "$SCRIPT" "$SKILL_SCRIPT"; then
  printf 'Bundled ClawHub audit script is out of sync.\n' >&2
  exit 1
fi

cat >"$MOCK_BIN/uname" <<'EOF'
#!/usr/bin/env bash
printf 'Linux\n'
EOF

cat >"$MOCK_BIN/openclaw" <<'EOF'
#!/usr/bin/env bash
case "$*" in
  '--version')
    printf '2026.7.18\n'
    ;;
  'config get gateway.bind')
    printf '%s\n' "${MOCK_BIND:-loopback}"
    ;;
  'config get gateway.auth.mode')
    printf '%s\n' "${MOCK_AUTH:-token}"
    ;;
  'config get gateway.port')
    printf '18789\n'
    ;;
  'gateway status --require-rpc')
    exit "${MOCK_RPC_EXIT:-0}"
    ;;
  'security audit --json')
    printf '{"ok":true}\n'
    ;;
  'security audit --deep')
    printf 'deep audit ok\n'
    ;;
  *)
    exit 1
    ;;
esac
EOF

cat >"$MOCK_BIN/ss" <<'EOF'
#!/usr/bin/env bash
if [[ "${MOCK_PUBLIC_LISTENER:-0}" == '1' ]]; then
  printf 'LISTEN 0 128 0.0.0.0:18789 0.0.0.0:*\n'
else
  printf 'LISTEN 0 128 127.0.0.1:18789 0.0.0.0:*\n'
fi
EOF

cat >"$MOCK_BIN/systemctl" <<'EOF'
#!/usr/bin/env bash
case "$*" in
  *'list-unit-files openclaw-gateway*.service'*)
    printf 'openclaw-gateway.service enabled\n'
    ;;
  *'list-units openclaw-gateway*.service'*)
    printf 'openclaw-gateway.service loaded active running\n'
    ;;
  *'is-enabled'*)
    exit 0
    ;;
  *)
    exit 1
    ;;
esac
EOF

cat >"$MOCK_BIN/ufw" <<'EOF'
#!/usr/bin/env bash
printf 'Status: active\n'
EOF

cat >"$MOCK_BIN/sshd" <<'EOF'
#!/usr/bin/env bash
printf 'passwordauthentication no\npermitrootlogin prohibit-password\n'
EOF

cat >"$MOCK_BIN/fail2ban-client" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF

cat >"$MOCK_BIN/timedatectl" <<'EOF'
#!/usr/bin/env bash
printf 'yes\n'
EOF

chmod +x "$MOCK_BIN"/*

PATH="$MOCK_BIN:$PATH" OPENCLAW_BIN=openclaw NO_COLOR=1 \
  bash "$SCRIPT" >"$TMP_DIR/pass.out"
if ! grep -q 'Summary: 14 passed, 0 warned, 0 failed, 2 informational.' "$TMP_DIR/pass.out"; then
  cat "$TMP_DIR/pass.out" >&2
  exit 1
fi

set +e
PATH="$MOCK_BIN:$PATH" OPENCLAW_BIN=openclaw NO_COLOR=1 \
  MOCK_BIND=lan MOCK_AUTH=none MOCK_PUBLIC_LISTENER=1 \
  bash "$SCRIPT" >"$TMP_DIR/fail.out"
status=$?
set -e

if [[ "$status" -eq 0 ]]; then
  printf 'Expected insecure fixture to fail.\n' >&2
  exit 1
fi
grep -q 'FAIL  Gateway bind mode is lan' "$TMP_DIR/fail.out"
grep -q 'FAIL  Gateway port 18789 has a wildcard network listener.' "$TMP_DIR/fail.out"

bash "$SCRIPT" --help >/dev/null
printf 'openclaw-vps-preflight tests passed\n'
