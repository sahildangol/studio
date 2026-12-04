#!/usr/bin/env bash
# Start Studio: builds the web app if needed, runs the server on http://localhost:4317 and opens it.
set -e
cd "$(dirname "$0")"
if [ ! -d app/web/dist ] || [ -n "$(find app/web/src -newer app/web/dist -print -quit 2>/dev/null)" ]; then
  (cd app/web && { [ -d node_modules ] || npm install; } && npm run build)
fi
# Per-machine setup that git doesn't carry (works the same under any username or folder).
[ -d engine/node_modules ] || (cd engine && npm install)
[ -x engine/.venv/bin/python ] || echo "note: engine/.venv is missing; video steps will use system python3. Set it up with: python3 -m venv engine/.venv && engine/.venv/bin/pip install -r engine/requirements.txt"
(sleep 1 && open http://localhost:4317) &
exec node app/server/server.js
