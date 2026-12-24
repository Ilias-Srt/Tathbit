#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f "./dist/index.html" ]; then
  echo "Error: Could not find 'dist/index.html' next to this launcher."
  echo "Please extract the entire Tathbit-PC-Offline.zip archive first."
  read -r -p "Press Enter to close..."
  exit 1
fi

PORT=8765
URL="http://127.0.0.1:${PORT}/"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 was not found on this Mac."
  echo "Please install macOS Command Line Tools (xcode-select --install) or Python 3 from python.org."
  read -r -p "Press Enter to close..."
  exit 1
fi

echo ""
echo "====================================================="
echo "  Tathbit Desktop App is running offline at: ${URL}"
echo "====================================================="
echo ""
echo "  - Tathbit opens automatically (Desktop App window if Chrome/Edge/Brave is installed)."
echo "  - Keep this window open (or minimized) while using Tathbit."
echo "  - Press Ctrl+C or close this window to stop."
echo ""

python3 -m http.server "${PORT}" --bind 127.0.0.1 --directory "./dist" &
SERVER_PID=$!

cleanup() {
  if kill -0 "${SERVER_PID}" >/dev/null 2>&1; then
    kill "${SERVER_PID}" >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT INT TERM

sleep 0.7

if [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --app="${URL}" >/dev/null 2>&1 &
elif [ -x "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" ]; then
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" --app="${URL}" >/dev/null 2>&1 &
elif [ -x "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" ]; then
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" --app="${URL}" >/dev/null 2>&1 &
else
  open "${URL}" || true
fi

wait "${SERVER_PID}"
