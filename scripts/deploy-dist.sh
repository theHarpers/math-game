#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
PID_FILE="/tmp/math-game-server.pid"
LOG_FILE="/tmp/math-game-server.log"

echo "=== Build ==="
cd "$PROJECT_DIR"
npm run build

echo "=== Stop old server ==="
if [ -f "$PID_FILE" ]; then
  OLD_PID="$(cat "$PID_FILE")"
  if kill -0 "$OLD_PID" 2>/dev/null; then
    echo "Stopping server (PID $OLD_PID)..."
    kill "$OLD_PID"
    # Wait up to 5 seconds for graceful shutdown
    for i in $(seq 1 10); do
      if ! kill -0 "$OLD_PID" 2>/dev/null; then
        echo "Server stopped."
        break
      fi
      sleep 0.5
    done
    # Force kill if still running
    if kill -0 "$OLD_PID" 2>/dev/null; then
      echo "Force killing server (PID $OLD_PID)..."
      kill -9 "$OLD_PID" 2>/dev/null || true
    fi
  else
    echo "Stale PID file (PID $OLD_PID not running), removing."
  fi
  rm -f "$PID_FILE"
fi

echo "=== Start server ==="
cd "$PROJECT_DIR"
nohup node server/index.js >> "$LOG_FILE" 2>&1 &
SERVER_PID=$!
echo "$SERVER_PID" > "$PID_FILE"
echo "Server started (PID $SERVER_PID). Logs: $LOG_FILE"

echo "=== Deploy complete ==="
