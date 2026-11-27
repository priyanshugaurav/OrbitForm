#!/usr/bin/env bash
# ============================================================================
# OrbitForm NanoJS Backend Runner
# Zero Node.js. Powered by custom C++17 NanoJS runtime.
# ============================================================================

set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NANOJS_BIN="${HOME}/.local/bin/nanojs"

# Load .env if present
if [ -f "$DIR/../.env" ]; then
    set -a
    source "$DIR/../.env" 2>/dev/null || true
    set +a
fi

if [ ! -f "$NANOJS_BIN" ]; then
    if command -v nanojs &> /dev/null; then
        NANOJS_BIN="nanojs"
    else
        echo "Error: NanoJS binary not found at $NANOJS_BIN or in PATH."
        exit 1
    fi
fi

echo "🚀 Starting OrbitForm backend with NanoJS..."
exec "$NANOJS_BIN" "$DIR/server.mjs"
