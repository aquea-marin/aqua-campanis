#!/usr/bin/env bash
# Doctor de Aqua Campanis: comprueba el entorno antes de compilar o testear.
# Solo lee versiones; no instala ni modifica nada.
set -uo pipefail

ok=0
fail=0
warn=0

row() {
    printf '  %-16s %-34s %s\n' "$1" "$2" "$3"
}

need() {
    local name=$1 hint=$2
    if command -v "$name" >/dev/null 2>&1; then
        row "$name" "$(command -v "$name")" "OK"
        ok=$((ok + 1))
    else
        row "$name" "no encontrado" "FALTA"
        printf '    → %s\n' "$hint"
        fail=$((fail + 1))
    fi
}

want() {
    local name=$1 hint=$2
    if command -v "$name" >/dev/null 2>&1; then
        row "$name" "$(command -v "$name")" "OK"
        ok=$((ok + 1))
    else
        row "$name" "no encontrado" "opcional"
        printf '    → %s\n' "$hint"
        warn=$((warn + 1))
    fi
}

echo "Aqua Campanis · doctor"
echo
echo "Obligatorio:"
need g++ "instala g++ (build-essential)"
need make "instala make"
need python3 "instala python3 (web/check.sh y brand/)"
need node "instala Node.js >= 20"
need npm "viene con Node.js"
need git "instala git"

echo
echo "Recomendado:"
want clang-format "make format y CI de formato"
want pkg-config "detección de raylib en aqua-drift"
want ffmpeg "grabar GIFs del juego"
want convert "ImageMagick, para recortar capturas"

echo
echo "Versiones:"
if command -v g++ >/dev/null 2>&1; then
    printf '  g++            %s\n' "$(g++ --version | head -1)"
fi
if command -v node >/dev/null 2>&1; then
    printf '  node           %s\n' "$(node --version)"
fi
if command -v npm >/dev/null 2>&1; then
    printf '  npm            %s\n' "$(npm --version)"
fi
if command -v python3 >/dev/null 2>&1; then
    printf '  python3        %s\n' "$(python3 --version)"
fi
if command -v pkg-config >/dev/null 2>&1 && pkg-config --exists raylib; then
    printf '  raylib         %s\n' "$(pkg-config --modversion raylib)"
else
    printf '  raylib         no detectado (aqua-drift no compilará)\n'
fi

echo
if [ -n "${DISPLAY:-}" ] || [ -n "${WAYLAND_DISPLAY:-}" ]; then
    printf '  pantalla       DISPLAY=%s' "${DISPLAY:-<vacío>}"
    if [ -n "${WAYLAND_DISPLAY:-}" ]; then
        printf ' · WAYLAND_DISPLAY=%s' "$WAYLAND_DISPLAY"
    fi
    printf '\n'
elif command -v xvfb-run >/dev/null 2>&1; then
    printf '  pantalla       sin sesión gráfica; se usará xvfb-run\n'
else
    printf '  pantalla       sin sesión gráfica ni xvfb-run (los tests de aqua-drift fallarán)\n'
    warn=$((warn + 1))
fi

echo
printf 'Resumen: %d OK · %d avisos · %d fallos\n' "$ok" "$warn" "$fail"
if [ "$fail" -gt 0 ]; then
    echo "Faltan dependencias obligatorias. Revisa CONTRIBUTING.md."
    exit 1
fi
echo "Entorno listo."
