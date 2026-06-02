#!/usr/bin/env bash
set -euo pipefail

REPO_RAW="${REPO_RAW:-https://raw.githubusercontent.com/eddielyh/hermes-agent-command-centre/main}"
HERMES_HOME_DIR="${HERMES_HOME:-$HOME/.hermes}"
PLUGIN_ROOT="$HERMES_HOME_DIR/plugins/agent-command-centre"
DASHBOARD_DIR="$PLUGIN_ROOT/dashboard"

mkdir -p "$DASHBOARD_DIR/dist"

curl -fsSL "$REPO_RAW/dashboard/manifest.json" -o "$DASHBOARD_DIR/manifest.json"
curl -fsSL "$REPO_RAW/dashboard/dist/index.js" -o "$DASHBOARD_DIR/dist/index.js"
curl -fsSL "$REPO_RAW/dashboard/dist/style.css" -o "$DASHBOARD_DIR/dist/style.css"

printf '\n✅ Agent Command Centre installed to:\n  %s\n\n' "$DASHBOARD_DIR"
printf 'Next steps:\n'
printf '  1. Start or restart the dashboard:\n     hermes dashboard --no-open --tui\n\n'
printf '  2. Open:\n     http://127.0.0.1:9119/command-centre\n\n'
printf 'If the dashboard is already running, refresh the page. If the tab does not appear, run:\n  hermes dashboard --stop && hermes dashboard --no-open --tui\n\n'
