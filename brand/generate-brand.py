#!/usr/bin/env python3
"""
Generador de identidad visual de Aqua Campanis.
Produce SVG (vectorial) y PNG (exportado) en brand/.
Sin dependencias de imágenes de IA: todo es geometría + tipografía.
"""
import math
import os
import cairosvg

BASE = os.path.dirname(os.path.abspath(__file__))
SVG_DIR = os.path.join(BASE, "svg")
PNG_DIR = os.path.join(BASE, "png")
os.makedirs(SVG_DIR, exist_ok=True)
os.makedirs(PNG_DIR, exist_ok=True)

# ---------------------------------------------------------------- paleta
NAVY_DARK = "#04121F"
NAVY = "#071B2C"
NAVY_MID = "#0B3350"
AQUA = "#2FE0CF"
CYAN = "#7DF9FF"
ICE = "#EAFDFF"
SEAFOAM = "#CFFDFF"
DEEP_TEAL = "#0E7C86"
GOLD = "#FFC96B"

LIGHT = "Fira Sans Light"
BOOK = "Fira Sans Book"
MEDIUM = "Fira Sans Medium"
HEAVY = "Fira Sans Heavy"
MONO = "Fira Mono"


def star_path(cx, cy, R, ratio=0.34, points=6, rot=-90.0):
    pts = []
    for i in range(points * 2):
        ang = math.radians(rot + i * 180.0 / points)
        rad = R if i % 2 == 0 else R * ratio
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    return "M " + " L ".join(f"{x:.2f},{y:.2f}" for x, y in pts) + " Z"


def sparkle(cx, cy, s, fill=ICE, op=1.0):
    """Estrella de 4 puntas fina (destello)."""
    return (
        f'<path d="{star_path(cx, cy, s, ratio=0.18, points=4, rot=-90)}" '
        f'fill="{fill}" opacity="{op}"/>'
    )


BUBBLES = [
    (710, 250, 16, .35), (760, 330, 9, .30), (690, 390, 6, .25),
    (820, 170, 7, .28), (860, 420, 12, .20), (640, 160, 5, .20),
]


# ---------------------------------------------------------------- emblema
def emblem_svg(size=1024, with_bg=True, mono=False):
    c = size / 2
    k = size / 1024.0
    ring = 470 * k
    disc = 430 * k
    star_r = 268 * k
    scx, scy = c, c - 20 * k

    if mono:
        bg = ""
        star_fill = "#FFFFFF"
        star_stroke = "#FFFFFF"
        ring_col = "#FFFFFF"
        wave_col = "#FFFFFF"
        glow_op = 0
    else:
        bg = (
            f'<circle cx="{c}" cy="{c}" r="{disc}" fill="url(#discGrad)"/>'
            if with_bg else ""
        )
        star_fill = "url(#starGrad)"
        star_stroke = ICE
        ring_col = "url(#ringGrad)"
        wave_col = AQUA
        glow_op = 0.85

    waves = ""
    if with_bg and not mono:
        waves = f"""
  <g clip-path="url(#discClip)">
    <path d="M {c-disc} {c+150*k} Q {c-215*k} {c+110*k} {c} {c+150*k} T {c+disc} {c+150*k}
             L {c+disc} {c+disc} L {c-disc} {c+disc} Z" fill="{wave_col}" opacity="0.10"/>
    <path d="M {c-disc} {c+235*k} Q {c-215*k} {c+195*k} {c} {c+235*k} T {c+disc} {c+235*k}
             L {c+disc} {c+disc} L {c-disc} {c+disc} Z" fill="{wave_col}" opacity="0.07"/>
    <path d="M {c-disc} {c+320*k} Q {c-215*k} {c+280*k} {c} {c+320*k} T {c+disc} {c+320*k}
             L {c+disc} {c+disc} L {c-disc} {c+disc} Z" fill="{wave_col}" opacity="0.05"/>
  </g>"""

    bubbles = "" if mono else "".join(
        f'<circle cx="{c + (bx-512)*k:.1f}" cy="{c + (by-512)*k:.1f}" r="{br*k:.1f}" '
        f'fill="none" stroke="{CYAN}" stroke-width="{1.6*k:.1f}" opacity="{bo}"/>'
        for bx, by, br, bo in BUBBLES
    )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">
  <defs>
    <radialGradient id="discGrad" cx="42%" cy="34%" r="72%">
      <stop offset="0%" stop-color="#12476E"/>
      <stop offset="55%" stop-color="{NAVY_MID}"/>
      <stop offset="100%" stop-color="{NAVY_DARK}"/>
    </radialGradient>
    <linearGradient id="starGrad" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0%" stop-color="{ICE}"/>
      <stop offset="28%" stop-color="{CYAN}"/>
      <stop offset="62%" stop-color="{AQUA}"/>
      <stop offset="100%" stop-color="{DEEP_TEAL}"/>
    </linearGradient>
    <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{CYAN}"/>
      <stop offset="50%" stop-color="{AQUA}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="{CYAN}"/>
    </linearGradient>
    <radialGradient id="coreGrad">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="{CYAN}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="{CYAN}" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="{26*k:.1f}"/>
    </filter>
    <clipPath id="discClip"><circle cx="{c}" cy="{c}" r="{disc}"/></clipPath>
  </defs>

  {bg}

  <!-- ondas -->
  {waves}

  <!-- anillos -->
  <circle cx="{c}" cy="{c}" r="{ring}" fill="none" stroke="{ring_col}" stroke-width="{5*k:.1f}" opacity="0.95"/>
  <circle cx="{c}" cy="{c}" r="{disc}" fill="none" stroke="{CYAN}" stroke-width="{1.4*k:.1f}" opacity="0.45"/>

  <!-- estrella: halo + cuerpo -->
  <path d="{star_path(scx, scy, star_r)}" fill="{star_fill}" filter="url(#glow)" opacity="{glow_op}"/>
  <path d="{star_path(scx, scy, star_r)}" fill="{star_fill}" stroke="{star_stroke}"
        stroke-width="{4.5*k:.1f}" stroke-linejoin="round" opacity="1"/>
  <circle cx="{scx}" cy="{scy}" r="{72*k:.1f}" fill="url(#coreGrad)"/>
  <circle cx="{scx}" cy="{scy}" r="{14*k:.1f}" fill="#FFFFFF" opacity="0.9"/>

  <!-- destellos -->
  {sparkle(scx + 74*k, scy - 96*k, 44*k, ICE, .95)}
  {sparkle(scx - 118*k, scy + 44*k, 22*k, CYAN, .8)}
  {sparkle(scx + 120*k, scy + 96*k, 15*k, CYAN, .6)}

  {bubbles}
</svg>
'''


# ---------------------------------------------------------------- wordmark
def wordmark(cx, cy, scale=1.0, mono=False, align="start"):
    """Devuelve el bloque de texto (nombre + tagline)."""
    aqua_col = "#FFFFFF" if mono else SEAFOAM
    name_col = "#FFFFFF" if mono else "#F4FFFD"
    tag_col = "#FFFFFF" if mono else "#79E9DF"
    rule_col = "#FFFFFF" if mono else AQUA

    return f'''
  <g transform="translate({cx},{cy}) scale({scale})" text-anchor="{align}">
    <text x="0" y="0" font-family="{LIGHT}" font-size="104" letter-spacing="8" fill="{aqua_col}">AQUA</text>
    <text x="318" y="0" font-family="{HEAVY}" font-size="104" letter-spacing="4" fill="{name_col}">CAMPANIS</text>
    <line x1="2" y1="34" x2="168" y2="34" stroke="{rule_col}" stroke-width="3" opacity="0.7"/>
    <text x="2" y="80" font-family="{MEDIUM}" font-size="23" letter-spacing="7" fill="{tag_col}" opacity="0.95">ESTUDIO CREATIVO · CÓDIGO Y OCÉANO</text>
  </g>'''


# ---------------------------------------------------------------- logo horizontal
def logo_horizontal_svg(w=1600, h=500, mono=False, with_bg=True):
    em = 420
    ey = (h - em) / 2
    emb = emblem_svg(1024, with_bg=with_bg, mono=mono)
    body = emb[emb.index(">") + 1: emb.rindex("</svg>")]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <g transform="translate(40,{ey}) scale({em/1024})">{body}</g>
  {wordmark(510, 268, 1.0, mono=mono)}
</svg>
'''


# ---------------------------------------------------------------- banner
def banner_svg(w=1500, h=500, social=False):
    H = h
    star_cx, star_cy = (w * 0.72, h * 0.5) if not social else (w * 0.78, h * 0.53)
    star_R = (150 if not social else 158)
    tx, ty = (88, 150) if not social else (76, 258)

    bubbles = [
        (w*0.52, h*0.22, 9, .28), (w*0.57, h*0.68, 14, .20),
        (w*0.61, h*0.38, 5, .26), (w*0.90, h*0.18, 7, .22),
        (w*0.86, h*0.80, 10, .18), (w*0.48, h*0.86, 6, .16),
        (w*0.95, h*0.55, 4, .30), (w*0.66, h*0.12, 6, .18),
    ]
    bubbles_svg = "".join(
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="none" stroke="{CYAN}" '
        f'stroke-width="1.6" opacity="{o}"/>' for x, y, r, o in bubbles
    )

    rays = "".join(
        f'<path d="M 0 0 L 130 0 L 300 1200 L 120 1200 Z" fill="url(#ray)" opacity="{o}" '
        f'transform="translate({x},-120) rotate({a} 0 0)"/>'
        for x, a, o in [(560, 22, .10), (700, 8, .07), (420, 34, .06)]
    )

    jelly = f'''
  <g transform="translate({w*0.90:.0f},{h*0.72:.0f})" opacity="0.5">
    <path d="M -46 0 A 46 42 0 0 1 46 0 Z" fill="{AQUA}" opacity="0.20" stroke="{CYAN}" stroke-width="1.5"/>
    <path d="M -22 4 q 6 26 -4 48" fill="none" stroke="{CYAN}" stroke-width="1.4" opacity="0.7"/>
    <path d="M 0 6 q 8 30 0 52" fill="none" stroke="{CYAN}" stroke-width="1.4" opacity="0.6"/>
    <path d="M 22 4 q -6 26 4 44" fill="none" stroke="{CYAN}" stroke-width="1.4" opacity="0.7"/>
  </g>'''

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="{NAVY}"/>
      <stop offset="55%" stop-color="{NAVY_MID}"/>
      <stop offset="100%" stop-color="{NAVY_DARK}"/>
    </linearGradient>
    <radialGradient id="halo" cx="72%" cy="50%" r="55%">
      <stop offset="0%" stop-color="{AQUA}" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="{AQUA}" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="{AQUA}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{CYAN}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="{CYAN}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="starGradB" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="{ICE}"/>
      <stop offset="30%" stop-color="{CYAN}"/>
      <stop offset="65%" stop-color="{AQUA}"/>
      <stop offset="100%" stop-color="{DEEP_TEAL}"/>
    </linearGradient>
    <linearGradient id="wave1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{AQUA}" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="{AQUA}" stop-opacity="0.02"/>
    </linearGradient>
    <linearGradient id="wave2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="{CYAN}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="{CYAN}" stop-opacity="0.01"/>
    </linearGradient>
    <filter id="glowB" x="-70%" y="-70%" width="240%" height="240%">
      <feGaussianBlur stdDeviation="30"/>
    </filter>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>

  <rect width="{w}" height="{h}" fill="url(#bg)"/>
  <rect width="{w}" height="{h}" fill="url(#halo)"/>
  <g>{rays}</g>

  <!-- constelación -->
  <g opacity="0.9">
    <path d="M {star_cx-150} {star_cy+40} L {star_cx-40} {star_cy-40} L {star_cx+95} {star_cy-95}"
          fill="none" stroke="{CYAN}" stroke-width="1" stroke-dasharray="3 7" opacity="0.35"/>
    <circle cx="{star_cx+120}" cy="{star_cy-120}" r="3" fill="{ICE}" opacity="0.8"/>
    <circle cx="{star_cx-165}" cy="{star_cy+52}" r="2" fill="{CYAN}" opacity="0.7"/>
  </g>

  <path d="{star_path(star_cx, star_cy, star_R)}" fill="url(#starGradB)" filter="url(#glowB)" opacity="0.75"/>
  <path d="{star_path(star_cx, star_cy, star_R)}" fill="url(#starGradB)" stroke="{ICE}"
        stroke-width="3" stroke-linejoin="round"/>
  <circle cx="{star_cx}" cy="{star_cy}" r="{star_R*0.30:.0f}" fill="{CYAN}" opacity="0.15" filter="url(#soft)"/>
  {sparkle(star_cx + star_R*0.40, star_cy - star_R*0.52, star_R*0.20, ICE, .95)}
  {sparkle(star_cx - star_R*0.55, star_cy + star_R*0.30, star_R*0.10, CYAN, .8)}

  <!-- ondas inferiores -->
  <path d="M 0 {h*0.80:.0f} Q {w*0.18} {h*0.72:.0f} {w*0.36} {h*0.80:.0f} T {w*0.72} {h*0.80:.0f} T {w} {h*0.78:.0f} L {w} {h} L 0 {h} Z" fill="url(#wave1)"/>
  <path d="M 0 {h*0.90:.0f} Q {w*0.22} {h*0.84:.0f} {w*0.44} {h*0.90:.0f} T {w*0.86} {h*0.90:.0f} T {w} {h*0.88:.0f} L {w} {h} L 0 {h} Z" fill="url(#wave2)"/>

  {jelly}
  {bubbles_svg}

  {wordmark(tx, ty, 0.86, mono=False)}
</svg>
'''


# ---------------------------------------------------------------- favicon
def favicon_svg(size=512):
    c = size / 2
    k = size / 512
    r = 112 * k
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">
  <defs>
    <linearGradient id="fbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#12476E"/>
      <stop offset="100%" stop-color="{NAVY_DARK}"/>
    </linearGradient>
    <linearGradient id="fst" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="{ICE}"/>
      <stop offset="35%" stop-color="{CYAN}"/>
      <stop offset="100%" stop-color="{AQUA}"/>
    </linearGradient>
    <filter id="fglow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="{10*k:.1f}"/>
    </filter>
  </defs>
  <rect x="0" y="0" width="{size}" height="{size}" rx="{96*k:.1f}" fill="url(#fbg)"/>
  <path d="{star_path(c, c, r)}" fill="url(#fst)" filter="url(#fglow)" opacity="0.8"/>
  <path d="{star_path(c, c, r)}" fill="url(#fst)" stroke="{ICE}" stroke-width="{3*k:.1f}" stroke-linejoin="round"/>
  <circle cx="{c}" cy="{c}" r="{18*k:.1f}" fill="#FFFFFF" opacity="0.9"/>
</svg>
'''


def save(name, svg, png_sizes):
    path = os.path.join(SVG_DIR, name + ".svg")
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    for png_name, w in png_sizes:
        cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(PNG_DIR, png_name),
                         output_width=w)
        print("  ", png_name)


def banner_from_source(src):
    """Compone el banner oficial a partir de la imagen aportada (logo con alfa)
    sobre el fondo de marca. Genera 1600x500, 1500x500 y social 1280x640."""
    from PIL import Image, ImageDraw, ImageFilter

    logo_original = Image.open(src).convert("RGBA")
    bbox = logo_original.getchannel("A").getbbox()
    logo = logo_original.crop(bbox) if bbox else logo_original

    def fondo(w, h):
        top, bot = (11, 51, 80), (4, 18, 31)
        base = Image.new("RGB", (w, h), bot)
        d = ImageDraw.Draw(base)
        for y in range(h):
            t = y / max(1, h - 1)
            d.line([(0, y), (w, y)],
                   fill=tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
        # halo aguamarina central
        glow = Image.new("L", (w, h), 0)
        gd = ImageDraw.Draw(glow)
        r = int(min(w, h) * 0.95)
        cx, cy = w // 2, int(h * 0.50)
        gd.ellipse([cx - r, cy - int(r * 0.62), cx + r, cy + int(r * 0.62)], fill=255)
        glow = glow.filter(ImageFilter.GaussianBlur(r // 3))
        aqua = Image.new("RGB", (w, h), (47, 224, 207))
        base = Image.composite(aqua, base, glow.point(lambda v: int(v * 0.16)))
        return base

    def componer(w, h, margen=0.0):
        bg = fondo(w, h).convert("RGBA")
        ancho = int(w * (1 - 2 * margen))
        alto = round(logo.height * ancho / logo.width)
        l = logo.resize((ancho, alto), Image.LANCZOS)
        bg.alpha_composite(l, ((w - ancho) // 2, (h - alto) // 2))
        return bg

    # 1) exacto tal cual lo aportó el usuario (con transparencia)
    logo_original.save("png/banner-transparent-1600x500.png")
    # 2) banner oficial sobre fondo de marca (contenido centrado)
    componer(1600, 500, margen=0.10).convert("RGB").save("png/banner-1600x500.png")
    componer(1500, 500, margen=0.10).convert("RGB").save("png/banner-1500x500.png")
    # 3) social preview GitHub 1280x640
    componer(1280, 640, margen=0.08).convert("RGB").save("png/social-1280x640.png")
    print("   banner-1600x500.png · banner-1500x500.png · social-1280x640.png (imagen aportada)")


print("Generando identidad Aqua Campanis…")
save("emblem", emblem_svg(), [("emblem-1024.png", 1024), ("emblem-512.png", 512)])
save("emblem-mono", emblem_svg(mono=True), [("emblem-mono-512.png", 512)])
save("logo-horizontal", logo_horizontal_svg(), [("logo-horizontal-1600.png", 1600), ("logo-horizontal-800.png", 800)])
save("logo-horizontal-mono", logo_horizontal_svg(mono=True), [("logo-horizontal-mono-1600.png", 1600)])
save("logo-horizontal-transparent", logo_horizontal_svg(with_bg=False),
     [("logo-horizontal-transparent-1600.png", 1600)])
save("banner-1500x500", banner_svg(1500, 500), [])
save("social-1280x640", banner_svg(1280, 640, social=True), [])
save("favicon", favicon_svg(), [("favicon-512.png", 512), ("favicon-64.png", 64)])

FUENTE_BANNER = os.path.join(BASE, "assets", "banner-source.png")
if os.path.exists(FUENTE_BANNER):
    banner_from_source(FUENTE_BANNER)
else:
    cairosvg.svg2png(url=os.path.join(SVG_DIR, "banner-1500x500.svg"),
                     write_to=os.path.join(PNG_DIR, "banner-1500x500.png"), output_width=1500)
    cairosvg.svg2png(url=os.path.join(SVG_DIR, "social-1280x640.svg"),
                     write_to=os.path.join(PNG_DIR, "social-1280x640.png"), output_width=1280)
print("Listo.")
