#!/usr/bin/env python3
"""Comprueba enlaces relativos en los Markdown del repositorio.

Ignora enlaces externos, anclas y correos. No necesita dependencias.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "node_modules", "build", "bin", "out"}
LINK = re.compile(r"!?\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")

errors: list[str] = []
checked = 0

for path in sorted(ROOT.rglob("*.md")):
    if any(part in SKIP_DIRS for part in path.parts):
        continue
    text = path.read_text(encoding="utf-8", errors="replace")
    for raw in LINK.findall(text):
        link = raw.strip("<>")
        if not link or link.startswith(("#", "http://", "https://", "mailto:")):
            continue
        target = link.split("#", 1)[0]
        if not target:
            continue
        checked += 1
        resolved = (path.parent / target).resolve()
        try:
            resolved.relative_to(ROOT)
        except ValueError:
            errors.append(f"{path.relative_to(ROOT)}: enlace fuera del repo: {link}")
            continue
        if not resolved.exists():
            errors.append(f"{path.relative_to(ROOT)}: no existe {link}")

if errors:
    print("check-links: ERROR")
    for error in errors:
        print(f"  - {error}")
    sys.exit(1)

print(f"check-links: OK · {checked} enlaces relativos revisados")
