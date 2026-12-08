# Aqua Campanis — Identidad visual

Marca: **Aqua Campanis** · *Estudio creativo · Código y océano*
Concepto: agua (aqua) + campana/estrella del mar. Mezcla el océano con el motivo
de estrella de seis puntas inspirado en el imaginario de *Oshi no Ko* (homenaje,
no reproduce personajes ni logotipos oficiales).

---

## Paleta

| Uso | Nombre | Hex |
|---|---|---|
| Fondo profundo | Navy Dark | `#04121F` |
| Fondo base | Navy | `#071B2C` |
| Fondo medio | Navy Mid | `#0B3350` |
| Acento principal | Aqua | `#2FE0CF` |
| Brillo / líneas | Cyan | `#7DF9FF` |
| Texto claro | Ice | `#EAFDFF` |
| Texto suave | Seafoam | `#CFFDFF` |
| Sombra de agua | Deep Teal | `#0E7C86` |
| Acento cálido (opcional) | Star Gold | `#FFC96B` |

## Tipografía

- **Titular:** Fira Sans Heavy (nombre), Fira Sans Light (AQUA).
- **Apoyo:** Fira Sans Medium (tagline), Fira Mono (código).
- Fira Sans es libre (SIL Open Font License). Si falta, el SVG usará la fuente
  del sistema: instala `fonts-firacode`/`fira-sans` o usa los PNG.

## Archivos

```
brand/
├── svg/                                  # vectores editables (fuente de verdad)
│   ├── emblem.svg                        # emblema circular 1:1
│   ├── emblem-mono.svg                   # emblema blanco, fondo transparente
│   ├── logo-horizontal.svg               # lockup horizontal con fondo
│   ├── logo-horizontal-transparent.svg   # lockup sin fondo
│   ├── logo-horizontal-mono.svg          # lockup blanco
│   ├── banner-1500x500.svg               # banner alternativo (arte generado)
│   ├── social-1280x640.svg               # social preview alternativo
│   └── favicon.svg                       # icono de app / avatar
├── assets/
│   ├── banner-source.png                 # banner original aportado por el usuario
│   └── logo-source.png                   # logo original aportado por el usuario
├── png/                                  # exportaciones listas para usar
│   ├── logo-1280x640.png                 # logo aportado (tal cual)
│   ├── emblem-1024.png · emblem-512.png
│   ├── emblem-mono-512.png
│   ├── logo-horizontal-1600.png · -800.png
│   ├── logo-horizontal-transparent-1600.png
│   ├── logo-horizontal-mono-1600.png
│   ├── banner-1600x500.png · banner-1500x500.png
│   ├── banner-transparent-1600x500.png
│   ├── social-1280x640.png
│   └── favicon-512.png · favicon-64.png
├── preview.html                          # vista previa de todo
├── generate-brand.py                     # regenera SVG y PNG
├── regenerate.sh                         # atajo con venv aislado (+ --zip)
└── BRAND.md
```

Regenerar: `./regenerate.sh` (crea un venv aislado con `cairosvg` y `pillow`,
sin tocar el Python del sistema). Añade `--zip` para reconstruir además el kit
descargable en `dist/` y `web/assets/`. Si ya tienes las dependencias, también
puedes ejecutar directamente `python3 generate-brand.py`.

> **Banner oficial:** es la imagen aportada por el usuario
> (`assets/banner-source.png`, 1600×500 con transparencia). El generador la
> recorta a su contenido, la centra y la monta sobre el fondo de marca para
> producir `banner-1600x500`, `banner-1500x500` y `social-1280x640`.
> El banner ilustrado original queda solo como alternativa en `svg/`.
>
> **Logo oficial:** `assets/logo-source.png` (1280×640, RGB, sin transparencia),
> copiado tal cual a `png/logo-1280x640.png`. Pensado para fondos oscuros.
> Los emblemas y lockups vectoriales siguen disponibles para avatar, impresión
> y fondos claros.

## Uso

- **Avatar / perfil:** `favicon-512.png` o `emblem-512.png`.
- **Cabecera de repo (social preview):** `social-1280x640.png` en
  GitHub → Settings → Social preview.
- **Banner web / X:** `banner-1500x500.png` (X pide 1500×500).
- **README / docs:** `logo-horizontal-transparent-1600.png` sobre fondo oscuro.
- **Fondos claros o impresión 1 tinta:** `logo-horizontal-mono-1600.png`.
- **App / escritorio:** `svg/favicon.svg` + `png/favicon-512.png`.

### Reglas rápidas
- Espacio libre mínimo alrededor del logo: la altura de la estrella (≈ 1/3 del emblema).
- Tamaño mínimo del lockup horizontal: 240 px de ancho (o 30 mm impreso).
- Tamaño mínimo del emblema: 24 px.
- No deformar, no rotar, no recolorear fuera de la paleta, no añadir sombras duras.
- Sobre fondos claros usa la versión mono en negro/teal, no la de color.

## Aviso

Proyecto fan/independiente. *Oshi no Ko* es propiedad de sus autores y editorial.
Esta identidad es original (geometría propia) y no usa logotipos, personajes ni
tipografías oficiales. No implica afiliación ni patrocinio.
