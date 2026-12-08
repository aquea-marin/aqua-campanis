#!/usr/bin/env bash
# Regenera la identidad visual de Aqua Campanis (SVG + PNG).
#
# Usa un entorno virtual aislado con cairosvg y pillow, así que no toca el
# Python del sistema. Uso:
#
#   ./regenerate.sh          # regenera svg/ y png/
#   ./regenerate.sh --zip    # además reconstruye el kit descargable
#
# Variables:
#   BRAND_VENV=/ruta/al/venv  para usar otro entorno.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"

VENV="${BRAND_VENV:-$HOME/.local/opt/brand-venv}"

if [ ! -x "$VENV/bin/python" ]; then
  echo "· creando entorno virtual en $VENV"
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install --quiet --upgrade pip
fi

if ! "$VENV/bin/python" -c 'import cairosvg, PIL' >/dev/null 2>&1; then
  echo "· instalando cairosvg y pillow en $VENV"
  "$VENV/bin/pip" install --quiet cairosvg pillow
fi

echo "· regenerando SVG y PNG en $HERE"
"$VENV/bin/python" generate-brand.py

if [ "${1:-}" = "--zip" ]; then
  echo "· empaquetando el kit de marca"
  python3 - "$HERE" <<'PY'
import datetime
import pathlib
import shutil
import sys
import zipfile

root = pathlib.Path(sys.argv[1])
files = []
for sub in ("svg", "png", "assets"):
    folder = root / sub
    if folder.is_dir():
        files.extend(sorted(p for p in folder.iterdir() if p.is_file()))
for extra in ("BRAND.md", "generate-brand.py", "preview.html", "regenerate.sh"):
    path = root / extra
    if path.is_file():
        files.append(path)

today = datetime.date.today().isoformat()
dest = root / "dist" / f"aqua-campanis-brand-{today}.zip"
dest.parent.mkdir(parents=True, exist_ok=True)

with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as zf:
    for path in files:
        arcname = path.name if path.parent == root else f"{path.parent.name}/{path.name}"
        zf.write(path, arcname)

web_assets = root.parent / "web" / "assets"
if web_assets.is_dir():
    shutil.copy2(dest, web_assets / "aqua-campanis-brand.zip")
    print(f"  → {web_assets / 'aqua-campanis-brand.zip'}")
print(f"  → {dest}")
PY
else
  echo "· el ZIP de dist/ no se ha tocado (usa --zip para reconstruirlo)"
fi
