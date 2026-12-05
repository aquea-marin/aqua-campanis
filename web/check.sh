#!/usr/bin/env bash
# Comprueba que todos los recursos locales de la web existen.
set -euo pipefail
cd "$(dirname "$0")"

python3 - <<'PY'
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import sys

ROOT = Path.cwd()
INDEX = ROOT / "index.html"
errors = []

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src"):
            value = attrs.get(key)
            if value:
                self.urls.append(value)

def local_path(url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc:
        return None
    if not parts.path or parts.path.startswith("#"):
        return None
    return ROOT / parts.path.lstrip("/")

parser = Links()
parser.feed(INDEX.read_text(encoding="utf-8"))

for url in sorted(set(parser.urls)):
    path = local_path(url)
    if path is None:
        continue
    if not path.exists():
        errors.append(f"falta {url}")

required = [
    "index.html", "css/styles.css", "js/main.js", "robots.txt",
    "sitemap.xml", ".nojekyll", "assets/favicon.svg",
    "assets/banner-1600x500.png", "assets/social-1280x640.png",
    "assets/emblem-1024.png", "assets/logo-horizontal-transparent-1600.png",
    "assets/aqua-campanis-brand.zip",
]
for name in required:
    if not (ROOT / name).is_file():
        errors.append(f"falta {name}")

if errors:
    print("web check: ERROR")
    for error in errors:
        print(f"  - {error}")
    sys.exit(1)

print(f"web check: OK · {len(set(parser.urls))} enlaces/recursos revisados")
PY
