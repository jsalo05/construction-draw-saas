#!/bin/bash
set -euo pipefail

# Only run in Claude Code remote (web) sessions
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
KIDS_DIR="$REPO_ROOT/alger-kids-corner"

echo "==> Installing Alger Heights Kids Corner dependencies..."
cd "$KIDS_DIR"
npm install

echo "==> Dependencies installed successfully."
