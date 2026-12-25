#!/bin/sh
set -eu
cd "$(dirname "$0")"

find_python() {
  for cand in python3.15 python3.14 python3.13 python3.12 python3.11 python3.10 python3; do
    if command -v "$cand" >/dev/null 2>&1; then
      if "$cand" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
        command -v "$cand"
        return 0
      fi
    fi
  done
  if [ -x "$HOME/.local/bin/uv" ]; then
    uv_py=$("$HOME/.local/bin/uv" python find ">=3.10" 2>/dev/null || true)
    if [ -n "$uv_py" ] && [ -x "$uv_py" ]; then
      echo "$uv_py"
      return 0
    fi
  fi
  return 1
}

PY_BIN=$(find_python || true)
if [ -z "$PY_BIN" ]; then
  echo "Install Python 3.10+"
  exit 1
fi

if [ ! -x .venv/bin/python ] || ! .venv/bin/python -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
  rm -rf .venv
  "$PY_BIN" -m venv .venv
fi

if ! .venv/bin/python -c 'import fastapi, uvicorn, multipart' 2>/dev/null; then
  .venv/bin/python -m pip install --only-binary=:all: -r requirements.txt
fi

exec .venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-access-log --no-proxy-headers
