# Aqua Campanis

[![CI](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml/badge.svg)](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml)
[![Licencia: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-2FE0CF.svg)](LICENSE)
[![Estado: alpha](https://img.shields.io/badge/estado-alpha-FFC96B.svg)](ROADMAP.md)

Identidad visual y laboratorio de proyectos de **Aqua Campanis**, un proyecto
fan no oficial inspirado en *Oshi no Ko*: estrella de seis puntas, mar y
tipografía Fira Sans.

![Banner Aqua Campanis](brand/png/banner-1600x500.png)

**Web:** <https://aquea-marin.github.io/aqua-campanis/> ·
**Roadmap:** [`ROADMAP.md`](ROADMAP.md) ·
**Devlog:** [`docs/DEVLOG.md`](docs/DEVLOG.md) ·
**Contribuir:** [`CONTRIBUTING.md`](CONTRIBUTING.md)

> **Prueba en vivo:** la web incluye un [generador de sigilos Forge](https://aquea-marin.github.io/aqua-campanis/#demo) que corre en el navegador, sin instalar nada.



## Juegos (Zombies Chapuza Saga) — descarga / código (BETA)

> **BETA**: prototipos jugables. Pueden tener bugs.

**Repo (todo en uno, recomendado):** https://github.com/aquea-marin/zombies-chapuza-saga
```bash
git clone https://github.com/aquea-marin/zombies-chapuza-saga.git
cd zombies-chapuza-saga
./install.sh        # comprueba requisitos; si falta algo pregunta: "¿Te las instalo? [Y/n]"
./jugar.sh
```

Descarga pack listo (6 juegos, Linux x86_64) desde `assets/juegos/`:
- [ZIP portable](assets/juegos/zombie-chapuza-juegos-linux-x86_64.zip)
- [DEB (Debian/Ubuntu)](assets/juegos/zombie-chapuza-saga_0.1.0_amd64.deb)

Incluye: Zombie Chapuza 1, 2 Noche Súper, 3 Furgoneta, 4 Techo, 5 Laboratorio, 6 Última Parada.

### Instalación / requisitos (juegos)
Requisitos básicos: `g++` (C++20), `make`, `pkg-config`, `raylib`.
El instalador (`./install.sh`) detecta lo que falta y pregunta antes de instalar.

Manual:
```bash
# Arch / Manjaro
sudo pacman -S --needed base-devel pkgconf raylib
# Debian / Ubuntu
sudo apt-get install -y build-essential pkg-config libraylib-dev
# Fedora
sudo dnf install -y gcc-c++ make pkgconf-pkg-config raylib-devel
```

### Controles
`WASD` mover · Mouse apuntar · Click disparar · `R` recargar · `G` granada · `ESC` salir/pausa.

### Capturas (solo gameplay)
| | | |
|---|---|---|
| ![1](assets/juegos/zombie-chapuza.gif) | ![2](assets/juegos/zombie-chapuza-2-noche-super.gif) | ![3](assets/juegos/zombie-chapuza-3-furgoneta.gif) |
| ![4](assets/juegos/zombie-chapuza-4-techo.gif) | ![5](assets/juegos/zombie-chapuza-5-laboratorio.gif) | ![6](assets/juegos/zombie-chapuza-6-ultima-parada.gif) |

## Labs nuevos (más allá de terminal/juegos)

- `labs/aqua-focus/` — web estática de Pomodoro (productividad/estudio) con estética Aqua.
- `labs/aqua-breathe/` — ejercicio de respiración guiado (bienestar), 100% local.

Abre los HTML o usa `make serve` y visita `/labs/aqua-focus/` o `/labs/aqua-breathe/`.

## Instalar (clonar y listo)
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
./install.sh
```
Requisitos básicos: `git make g++ python3 node npm` (+ `raylib` opcional para aqua-drift).  
Si falta algo: `Te faltó X cosas. ¿Te las instalo? [Y/n]` (auto-detecta pacman/apt/dnf).

## Clonar (manual)
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
```
## Qué hay aquí

```text
aqua-campanis/
├── brand/                     # identidad visual completa
│   ├── assets/                # banner y logo originales aportados
│   ├── svg/ · png/            # emblema, lockups, banners, favicon
│   ├── dist/                  # ZIP listo para publicar
│   ├── generate-brand.py      # regenera SVG y PNG
│   ├── regenerate.sh          # atajo con venv aislado (+ --zip)
│   ├── preview.html           # vista previa
│   └── BRAND.md               # paleta, tipografía y reglas de uso
├── labs/                      # proyectos reales
│   ├── aqua-wave/             # C++17 · ondas en la terminal
│   ├── aqua-drift/            # C++17 + raylib · mini-juego
│   ├── aqua-fetch/            # Node · panel del sistema
│   └── browser-lab/           # Node + Playwright · automatización
├── nodes/                     # monorepo de bibliotecas y herramientas
│   ├── core/                  # @aqua/core · identidad, auditoría, registro
│   ├── launcher/              # aqua · CLI que descubre y ejecuta
│   ├── atlas/                 # grafo SVG/HTML de dependencias
│   ├── beacon/                # panel HTTP local en vivo
│   ├── forge/                 # sigilos procedurales
│   ├── sentinel/              # auditoría del sistema · solo root
│   └── arcade/                # lanza Aqua Drift
├── web/                       # sitio de marca · HTML + CSS + JS
├── docs/                      # roadmap, devlog, releases y medios
├── scripts/                   # doctor y grabación de demos
├── .github/                   # CI, plantillas de issue y PR
├── .vscode/                   # tareas y launch configs
├── aqua-campanis.code-workspace
├── Makefile                   # puerta de entrada única
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md
├── ROADMAP.md · CHANGELOG.md · COMMUNITY.md
├── LICENSE · LICENSE-BRAND.md # código MIT · marca reservada
└── NOTICE.md                  # proyecto fan + marca de agua
```

## Empezar

Requisitos: g++, make, python3, Node.js 20+ y raylib. Compruébalos con
`make doctor`. Después, todo en un comando:

```bash
make bootstrap      # deps + build + formato + tests
make link           # deja el comando aqua en el PATH del usuario
make run            # Aqua Drift
make serve          # web en http://localhost:8080
```

Con `make link`, la CLI funciona desde cualquier carpeta:

```bash
aqua list
aqua doctor
aqua forge "aqua campanis"
```

`make setup` instala dependencias y compila sin ejecutar tests; `make bootstrap`
añade el formato y los tests. `make` sin argumentos muestra la ayuda. Si
prefieres ir proyecto a proyecto:

```bash
cd labs/aqua-wave   && make run
cd labs/aqua-drift  && make run
cd labs/aqua-fetch  && npm start
cd labs/browser-lab && npm run demo
./web/serve.sh      # web en http://localhost:8080
```

Abrir todo en VS Code:

```bash
code ~/prog/aqua-campanis/aqua-campanis.code-workspace
```

## Por qué existe

Quería un laboratorio propio: pequeño, bonito y real. Mezclo C++17 (porque me
obliga a entender memoria, tiempo y render), raylib (juegos sin motor pesado),
Node (herramientas rápidas) y una estética marina inspirada en *Oshi no Ko*,
pero sin usar arte oficial.

No es una colección de ejercicios sueltos: es un ecosistema con identidad. El
objetivo técnico es explorar cosas concretas — render procedural sin assets,
CLIs sin dependencias, automatización de navegador, y seguridad/privilegios en
`sentinel` (auditoría con `euid === 0`)— y dejar cada pieza documentada,
probada y ejecutable. Hacia adelante: más labs, un release etiquetado y una web
que deje probar cosas sin instalar nada.

## Estado

- **v0.4 en curso:** licencias, onboarding, CI, roadmap y capa social.
- Labs y nodos funcionales, con tests y CI en tres frentes.
- Próximo: primer release etiquetado, Discussions y un GIF jugado a mano.
- Tareas para empezar: [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md).

## Ecosistema

La paleta de Aqua Campanis (`#04121F`, `#2FE0CF`, `#7DF9FF`) y los sigilos de
`forge` están pensados para salir del repo: temas de terminal/Hyprland/Waybar,
widgets y assets reutilizables. La dirección va en
[`ROADMAP.md`](ROADMAP.md).

## Media

![Aqua Drift en juego](docs/media/aqua-drift.gif)

Partida real del modo demo, renderizada por el propio juego. Para regenerarla:

```bash
make record-gif
```

La captura estática está en [`docs/media/aqua-drift.png`](docs/media/aqua-drift.png).

La CLI también tiene demo propia: `aqua list`, `aqua info`, `aqua forge` y
`aqua doctor` en una sola toma.

![Demo de la CLI aqua](docs/media/aqua-cli.gif)

```bash
make record-cli
```

## Nodos

## CLI / paquetes npm (automatizado)

El monorepo `nodes/` se publica como paquetes npm (CLI `aqua` + nodos). La publicación está automatizada con GitHub Actions:

- `.github/workflows/nodes-ci.yml`: CI (Node 20/22) en pushes/PRs que tocan `nodes/` (instala, testea, `npm pack --dry-run`).
- `.github/workflows/publish-cli.yml`: publica a npm al pushear un tag `v*` (o manual con *dry run*).
- `.github/dependabot.yml`: mantiene actualizadas dependencias npm y GitHub Actions.

Instalación local (desde el repo):

```sh
make setup            # instala dependencias (npm ci en nodes/)
make link             # enlaza el CLI `aqua` en ~/.local/bin
aqua --help
```

Publicar una release (mantenedor):

```sh
# 1) subir versiones en nodes/*/package.json (misma versión) y commitear
# 2) crear tag y empujar
git tag v0.1.1
git push origin v0.1.1
```

Requiere el secreto `NPM_TOKEN` en GitHub (con permiso de publicar `@aqua/*` y `aqua-campanis`). El workflow usa provenance (`id-token: write`).


El laboratorio tiene un monorepo de nodos pequeños, cada uno en su carpeta y
con su propio `node.json`. `core` es la biblioteca compartida; el launcher
descubre el resto y lo ejecuta desde una sola puerta. El diagrama y el flujo de
descubrimiento están en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```bash
cd nodes && npm install && npm test

node launcher/bin/aqua.js list
node launcher/bin/aqua.js doctor
node launcher/bin/aqua.js graph       # nodes/atlas/out/atlas.svg + .html
node launcher/bin/aqua.js forge "aqua campanis"
node launcher/bin/aqua.js serve       # http://127.0.0.1:7787/
node launcher/bin/aqua.js play        # compila y lanza Aqua Drift

sudo -E node launcher/bin/aqua.js sentinel
```

| Nodo | Qué aporta |
|---|---|
| `core` | Identidad, auditoría JSONL, registro y runner |
| `launcher` | CLI `aqua`, detección de root y bloqueo exclusivo |
| `atlas` | Grafo radial de dependencias en SVG y HTML |
| `beacon` | Panel local de solo lectura con SSE |
| `forge` | Sigilos simétricos deterministas (ASCII/SVG) |
| `sentinel` | Auditoría del sistema, exclusiva de root |
| `arcade` | Lanza Aqua Drift mostrando el modo de identidad |

### Modo admin real

- Los nodos `admin` solo se ejecutan con `euid === 0`; tener sudo no basta.
- Un intento sin root queda registrado como `denied` y sale con código **77**.
- Mientras hay una operación admin activa, el resto de `run` se rechaza con
  código **75**; consultar `list`, `info`, `admin` y `audit` sigue disponible.
- El registro vive en `~/.local/state/aqua-campanis/audit.log` con permisos
  `0600`. No hay escalada automática de privilegios.
- `aqua admin` muestra usuario, uid/euid, estado de sudo, bloqueo y últimas
  entradas. `aqua audit -n 20` las imprime.

Detalles, arquitectura y cómo añadir un nodo: [`nodes/README.md`](nodes/README.md).

## Marca

| Elemento | Archivo |
|---|---|
| Banner oficial 1600×500 | `brand/png/banner-1600x500.png` |
| Social preview 1280×640 | `brand/png/social-1280x640.png` |
| Logo aportado | `brand/png/logo-1280x640.png` |
| Emblema / avatar | `brand/png/emblem-1024.png` |
| Paleta y reglas | `brand/BRAND.md` |

Paleta base: navy `#04121F`, aqua `#2FE0CF`, cyan `#7DF9FF`, hielo `#EAFDFF`,
espuma `#CFFDFF`, verde profundo `#0E7C86` y oro `#FFC96B`.

## Marca de agua

Todos los proyectos nuevos llevan visible:

```text
Aqua Campanis · proyecto fan no oficial
```

- `aqua-wave` y `aqua-drift`: en pantalla.
- `aqua-fetch`: al pie del panel y en el JSON (`watermark`).
- `browser-lab`: al final de cada ejecución y en el README.
- `nodes`: en la CLI, el Atlas, Forge, Beacon, Sentinel y sus tests.

## Comunidad y proceso

- **Contribuir:** [`CONTRIBUTING.md`](CONTRIBUTING.md) · **Conducta:**
  [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- **Roadmap:** [`ROADMAP.md`](ROADMAP.md) · **Cambios:**
  [`CHANGELOG.md`](CHANGELOG.md) · **Devlog:** [`docs/DEVLOG.md`](docs/DEVLOG.md)
- **Tareas para empezar:** [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md)
- **Publicar versión:** [`docs/RELEASING.md`](docs/RELEASING.md)
- **Canales y chat:** [`COMMUNITY.md`](COMMUNITY.md)
- **Medios y GIFs:** [`docs/media/`](docs/media/)

La calidad se comprueba con `make check` (lo mismo que CI): formato C++,
sintaxis JS/shell, tests de los labs, nodos y web.

## Aviso

Proyecto fan **no oficial**. Inspirado en *Oshi no Ko*; no usa personajes,
logos ni arte oficial. Ver [`NOTICE.md`](NOTICE.md).

- **Código:** licencia [MIT](LICENSE).
- **Nombre, emblema y banners:** reservados, ver
  [`LICENSE-BRAND.md`](LICENSE-BRAND.md).
