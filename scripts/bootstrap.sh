#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [ ! -f "$ROOT/.env" ]; then
  cp "$ROOT/.env.example" "$ROOT/.env"
  echo "Created .env from .env.example"
fi

if [ ! -f "$ROOT/config/selectors.json" ]; then
  cp "$ROOT/config/selectors.example.json" "$ROOT/config/selectors.json"
  echo "Created config/selectors.json from selectors.example.json"
fi

echo "Bootstrap complete"
