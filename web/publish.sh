#!/usr/bin/env bash
# Publica el contenido de web/ en la rama gh-pages (GitHub Pages).
# Requiere que los cambios de web/ estén ya commiteados en master.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! git diff --quiet -- web || ! git diff --cached --quiet -- web; then
  echo "Hay cambios sin commitear en web/:" >&2
  git status --short -- web >&2
  echo "Commitéalos antes de publicar." >&2
  exit 1
fi

# La rama gh-pages contiene solo el árbol de web/ en la raíz.
git branch -D gh-pages >/dev/null 2>&1 || true
git subtree split --prefix=web -b gh-pages >/dev/null
git push origin gh-pages

echo "Publicado. GitHub Pages reconstruirá el sitio en unos segundos:"
echo "  https://aquea-marin.github.io/aqua-campanis/"
