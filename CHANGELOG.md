# Changelog

Todos los cambios notables se documentan aquí. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa
versionado semántico adaptado a un laboratorio (`0.MINOR.PARCHE`).

## [Unreleased]

### Añadido

- Licencia MIT (`LICENSE`), licencia de marca (`LICENSE-BRAND.md`) y aviso fan
  integrado en `NOTICE.md`.
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` y `scripts/doctor.sh`.
- `Makefile` raíz con `bootstrap`, `build`, `test`, `check`, `format`, `run`,
  `serve`, `record-gif` y `doctor`.
- CI de GitHub Actions para C++, Node y calidad (formato, sintaxis, web).
- Plantillas de issue (bug, funcionalidad) y de pull request.
- `ROADMAP.md`, `CHANGELOG.md`, `docs/DEVLOG.md`, `docs/GOOD-FIRST-ISSUES.md`,
  `docs/RELEASING.md` y `COMMUNITY.md`.
- `.clang-format` común y comprobación de formato en CI.
- Campo `bin` en `nodes/package.json` y targets `make link` / `make unlink`:
  la CLI `aqua` queda disponible en el PATH del usuario (`aqua list`,
  `aqua doctor`, `aqua forge`).
- `make setup` instala dependencias de Node **y** compila los labs; `bootstrap`
  añade formato y tests.
- Modo `--demo` con piloto automático y modo `--frames` que renderiza la
  partida a PNG para montar GIFs sin capturar el escritorio.
- Script `scripts/record-gif.sh` para grabar demos reales del juego; funciona
  en X11, Wayland y CI.
- Script `scripts/seed-github.sh` para crear labels, milestones e issues
  iniciales con dry-run por defecto.
- `docs/ARCHITECTURE.md` con diagrama Mermaid, descubrimiento de nodos y flujo
  de un comando.
- `make record-cli` y `docs/media/aqua-cli.tape` para generar una demo de la
  terminal con VHS, sin capturar el escritorio.

### Corregido

- La demo de la CLI ya no se trunca: VHS graba un MP4 a 10 fps y `ffmpeg` monta
  el GIF final, así se conserva la duración real en terminales grandes.
- El test de humo de `aqua-drift` usa ventana oculta, sin vsync y con timeout:
  10 de 10 ejecuciones seguidas terminan en ~1,7 s sin depender del compositor.
- `make doctor` muestra bien la sesión gráfica cuando hay X11 y Wayland.

### Cambiado

- `README.md` con inicio en un comando, requisitos, estado del proyecto y
  enlaces a roadmap, devlog y comunidad.
- El Makefile de `aqua-drift` detecta raylib con backend SDL o GLFW y enlaza
  las bibliotecas correctas en cada caso.

## [0.3.0] - 2026-12-06

### Añadido

- Web oficial con hero animado, proyectos, kit de marca y aviso fan.
- Publicación en GitHub Pages mediante `web/publish.sh`.
- Workspace de VS Code y tareas de build/test.

## [0.2.0] - 2026-12-06

### Añadido

- Monorepo `nodes` con `core`, launcher, atlas, beacon, forge, sentinel y arcade.
- CLI `aqua` con detección de root, bloqueo exclusivo y auditoría JSONL.
- Tests de los nodos y documentación de arquitectura.

## [0.1.0] - 2026-12-05

### Añadido

- `labs/aqua-wave`: ondas en C++17 con Make, CMake y test de humo.
- `labs/aqua-drift`: mini-juego con raylib, récord local y captura de humo.
- `labs/aqua-fetch`: panel del sistema en Node con tests.
- `labs/browser-lab`: automatización con Playwright y capturas.
- Identidad visual, banners y marca de agua de proyecto fan no oficial.
