#!/usr/bin/env bash
# Sirve la web en local. Uso: ./serve.sh [puerto]
set -euo pipefail
cd "$(dirname "$0")"
PORT="${1:-8080}"
printf 'Aqua Campanis · web en http://localhost:%s\n' "$PORT"
exec python3 -m http.server "$PORT"
