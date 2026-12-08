#!/usr/bin/env bash
# Graba una demo de Aqua Drift y la convierte en GIF.
#
# Uso:
#   ./scripts/record-gif.sh [segundos] [salida.gif]
#
# El propio juego renderiza los fotogramas del modo demo (piloto automático) y
# ffmpeg los monta. No captura el escritorio: funciona en Wayland, X11 y CI, y
# el GIF muestra una partida real del juego, no una animación externa.
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
SECONDS_TO_RECORD=${1:-8}
OUTPUT=${2:-"$ROOT/docs/media/aqua-drift.gif"}

if [ -z "${DISPLAY:-}" ]; then
    if command -v xvfb-run >/dev/null 2>&1; then
        exec xvfb-run -a "$0" "$@"
    fi
    echo "record-gif: no hay DISPLAY. Usa xvfb-run o una sesión gráfica." >&2
    exit 1
fi
if ! command -v ffmpeg >/dev/null 2>&1; then
    echo "record-gif: falta ffmpeg." >&2
    exit 1
fi

GAME="$ROOT/labs/aqua-drift/bin/aqua-drift"
if [ ! -x "$GAME" ]; then
    echo "record-gif: compilando Aqua Drift..."
    make -C "$ROOT/labs/aqua-drift" >/dev/null
fi

TMP=$(mktemp -d "${TMPDIR:-/tmp}/aqua-gif.XXXXXX")
FRAMES="$TMP/frames"
trap 'rm -rf "$TMP"' EXIT

mkdir -p "$(dirname "$OUTPUT")"

echo "Renderizando ${SECONDS_TO_RECORD}s de partida demo..."
# Forzamos X11 (XWayland): GLFW puede quedarse esperando al backend Wayland.
(cd "$ROOT/labs/aqua-drift" &&
    env -u WAYLAND_DISPLAY "$GAME" --frames "$FRAMES" --seconds "$SECONDS_TO_RECORD")

COUNT=$(find "$FRAMES" -name 'frame-*.png' 2>/dev/null | wc -l)
if [ "$COUNT" -eq 0 ]; then
    echo "record-gif: el juego no generó fotogramas." >&2
    exit 1
fi
echo "Fotogramas: $COUNT"

ffmpeg -hide_banner -loglevel warning -y \
    -framerate 30 -i "$FRAMES/frame-%04d.png" \
    -vf "fps=15,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" \
    -loop 0 "$OUTPUT"

BYTES=$(stat -c %s "$OUTPUT" 2>/dev/null || stat -f %z "$OUTPUT")
echo "GIF listo: $OUTPUT (${BYTES} bytes)"
echo "Súbelo a docs/media/ y enlázalo desde README o DEVLOG."
