# browser-lab

Automatización de navegador real con **Playwright** (Chromium y Firefox),
en Node.js. Sirve para capturas, comprobaciones, scraping, tests E2E y para
automatizar tareas sobre GitHub.

## Uso

```bash
npm run demo                          # audita 3 repos + previews de marca y web
node demo.mjs https://www.raylib.com  # captura cualquier URL
HEADED=1 npm run demo                 # con ventana, para verlo
BROWSER=firefox npm run demo          # con Firefox
npm test                              # comprueba la sintaxis del script
```

Salida en `out/`: capturas PNG y `report.json` con título, descripción y datos
de la API de GitHub (estrellas, lenguaje, último push).

## Instalación (ya hecha)

```bash
npm install
npx playwright install chromium firefox
```

- Node en `~/.local/opt/node` (symlinks en `~/.local/bin`).
- Navegadores en `~/.cache/ms-playwright` (~400 MB, sin sudo).

## Ideas

- Tests E2E de una web propia (`@playwright/test`).
- Captura programada de precios/noticias → JSON + aviso.
- Rellenar formularios y descargar facturas.
- Regenerar las capturas del README de los repos en cada release.

## Nota

Playwright lanza su propio navegador aislado. No toca tu sesión de Firefox ni
tus contraseñas; para eso está el navegador integrado de OpenCode.

---

✦ **Aqua Campanis** · browser-lab · proyecto fan no oficial.
