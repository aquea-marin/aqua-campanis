**Idiomas / Languages / Langues:** [Español](README.md) · [English](README.en.md) · [Français](README.fr.md)

---
# Aqua Campanis

[![CI](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml/badge.svg)](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-2FE0CF.svg)](LICENSE)
[![Status: alpha](https://img.shields.io/badge/status-alpha-FFC96B.svg)](ROADMAP.md)

Visual identity and project lab for **Aqua Campanis**, an unofficial fan project
inspired by *Oshi no Ko*: six-pointed star, sea, and Fira Sans typography.

![Aqua Campanis Banner](brand/png/banner-1600x500.png)

**Web:** <https://aquea-marin.github.io/aqua-campanis/> ·
**Roadmap:** [`ROADMAP.md`](ROADMAP.md) ·
**Devlog:** [`docs/DEVLOG.md`](docs/DEVLOG.md) ·
**Contribute:** [`CONTRIBUTING.md`](CONTRIBUTING.md)

> **Live demo:** the web includes a [Forge sigil generator](https://aquea-marin.github.io/aqua-campanis/#demo) that runs in the browser, no install needed.



## Games (Zombies Chapuza Saga) — download / source (BETA)

> **BETA**: playable prototypes. They may have bugs.

**Repo (all-in-one, recommended):** https://github.com/aquea-marin/zombies-chapuza-saga
```bash
git clone https://github.com/aquea-marin/zombies-chapuza-saga.git
cd zombies-chapuza-saga
./install.sh        # checks requirements; if something is missing asks: "Install them? [Y/n]"
./jugar.sh
```

Ready-to-download pack (6 games, Linux x86_64) from `assets/juegos/`:
- [Portable ZIP](assets/juegos/zombie-chapuza-juegos-linux-x86_64.zip)
- [DEB (Debian/Ubuntu)](assets/juegos/zombie-chapuza-saga_0.1.0_amd64.deb)

Includes: Zombie Chapuza 1, 2 Super Night, 3 Van, 4 Rooftop, 5 Laboratory, 6 Last Stop.

### Install / requirements (games)
Basic requirements: `g++` (C++20), `make`, `pkg-config`, `raylib`.
The installer (`./install.sh`) detects what's missing and asks before installing.

Manual:
```bash
# Arch / Manjaro
sudo pacman -S --needed base-devel pkgconf raylib
# Debian / Ubuntu
sudo apt-get install -y build-essential pkg-config libraylib-dev
# Fedora
sudo dnf install -y gcc-c++ make pkgconf-pkg-config raylib-devel
```

### Controls
`WASD` move · Mouse aim · Click shoot · `R` reload · `G` grenade · `ESC` quit/pause.

### Screenshots (gameplay only)
| | | |
|---|---|---|
| ![1](assets/juegos/zombie-chapuza.gif) | ![3](assets/juegos/zombie-chapuza-3-furgoneta.gif) | ![4](assets/juegos/zombie-chapuza-4-techo.gif) |


## New labs (beyond terminal/games)

- `labs/aqua-focus/` — static Pomodoro web app (productivity/study) with Aqua aesthetics.
- `labs/aqua-breathe/` — guided breathing exercise (wellness), 100% local.

Open the HTML files or use `make serve` and visit `/labs/aqua-focus/` or `/labs/aqua-breathe/`.

## Install (clone and go)
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
./install.sh
```
Basic requirements: `git make g++ python3 node npm` (+ `raylib` optional for aqua-drift).  
If something is missing: `Te faltó X cosas. ¿Te las instalo? [Y/n]` (auto-detects pacman/apt/dnf).

## Manual clone
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
```
## What's here

```text
aqua-campanis/
├── brand/                     # full visual identity
│   ├── assets/                # original contributed banner and logo
│   ├── svg/ · png/            # emblem, lockups, banners, favicon
│   ├── dist/                  # ZIP ready to publish
│   ├── generate-brand.py      # regenerates SVG and PNG
│   ├── regenerate.sh          # shortcut with isolated venv (+ --zip)
│   ├── preview.html           # preview
│   └── BRAND.md               # palette, typography and usage rules
├── labs/                      # real projects
│   ├── aqua-wave/             # C++17 · waves in the terminal
│   ├── aqua-drift/            # C++17 + raylib · mini-game
│   ├── aqua-fetch/            # Node · system panel
│   └── browser-lab/           # Node + Playwright · automation
├── nodes/                     # library and tools monorepo
│   ├── core/                  # @aqua/core · identity, audit, registry
│   ├── launcher/              # aqua · CLI that discovers and runs
│   ├── atlas/                 # SVG/HTML dependency graph
│   ├── beacon/                # live local HTTP panel
│   ├── forge/                 # procedural sigils
│   ├── sentinel/              # system audit · root only
│   └── arcade/                # launches Aqua Drift
├── web/                       # brand site · HTML + CSS + JS
├── docs/                      # roadmap, devlog, releases and media
├── scripts/                   # doctor and demo recording
├── .github/                   # CI, issue and PR templates
├── .vscode/                   # tasks and launch configs
├── aqua-campanis.code-workspace
├── Makefile                   # single entry point
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md
├── ROADMAP.md · CHANGELOG.md · COMMUNITY.md
├── LICENSE · LICENSE-BRAND.md # code MIT · brand reserved
└── NOTICE.md                  # fan project + watermark
```

## Getting started

Requirements: g++, make, python3, Node.js 20+ and raylib. Check them with
`make doctor`. Then, everything in one command:

```bash
make bootstrap      # deps + build + format + tests
make link           # puts the aqua command in the user PATH
make run            # Aqua Drift
make serve          # web at http://localhost:8080
```

With `make link`, the CLI works from any folder:

```bash
aqua list
aqua doctor
aqua forge "aqua campanis"
```

`make setup` installs dependencies and builds without running tests; `make bootstrap`
adds formatting and tests. `make` with no args shows help. If you prefer project by project:

```bash
cd labs/aqua-wave   && make run
cd labs/aqua-drift  && make run
cd labs/aqua-fetch  && npm start
cd labs/browser-lab && npm run demo
./web/serve.sh      # web at http://localhost:8080
```

Open everything in VS Code:

```bash
code ~/prog/aqua-campanis/aqua-campanis.code-workspace
```

## Why it exists

I wanted my own lab: small, pretty, and real. I mix C++17 (because it forces me
to understand memory, time and rendering), raylib (games without a heavy engine),
Node (quick tools) and a sea aesthetic inspired by *Oshi no Ko*,
but without using official art.

It's not a collection of loose exercises: it's an ecosystem with identity. The
technical goal is to explore concrete things — procedural rendering without assets,
dependency-free CLIs, browser automation, and security/privileges in
`sentinel` (audit with `euid === 0`) — and leave each piece documented,
tested and runnable. Going forward: more labs, a tagged release and a web
that lets you try things without installing anything.

## Status

- **v0.4 in progress:** licenses, onboarding, CI, roadmap and social layer.
- Labs and nodes functional, with tests and CI on three fronts.
- Next: first tagged release, Discussions and a hand-played GIF.
- Tasks to start with: [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md).

## Ecosystem

The Aqua Campanis palette (`#04121F`, `#2FE0CF`, `#7DF9FF`) and `forge` sigils
are meant to go beyond the repo: terminal/Hyprland/Waybar themes,
widgets and reusable assets. Direction is in
[`ROADMAP.md`](ROADMAP.md).

## Media

![Aqua Drift in-game](docs/media/aqua-drift.gif)

Real demo-mode gameplay, rendered by the game itself. To regenerate it:

```bash
make record-gif
```

The static capture is at [`docs/media/aqua-drift.png`](docs/media/aqua-drift.png).

The CLI also has its own demo: `aqua list`, `aqua info`, `aqua forge` and
`aqua doctor` in one take.

![aqua CLI demo](docs/media/aqua-cli.gif)

```bash
make record-cli
```

## Nodes

## CLI / npm packages (automated)

The `nodes/` monorepo is published as npm packages (`aqua` CLI + nodes). Publishing is automated with GitHub Actions:

- `.github/workflows/nodes-ci.yml`: CI (Node 20/22) on pushes/PRs touching `nodes/` (install, test, `npm pack --dry-run`).
- `.github/workflows/publish-cli.yml`: publishes to npm on pushing a `v*` tag (or manually with *dry run*).
- `.github/dependabot.yml`: keeps npm and GitHub Actions dependencies updated.

Local install (from the repo):

```sh
make setup            # installs dependencies (npm ci in nodes/)
make link             # links the `aqua` CLI in ~/.local/bin
aqua --help
```

Publish a release (maintainer):

```sh
# 1) bump versions in nodes/*/package.json (same version) and commit
# 2) create tag and push
git tag v0.1.1
git push origin v0.1.1
```

Requires the `NPM_TOKEN` secret in GitHub (with permission to publish `@aqua/*` and `aqua-campanis`). The workflow uses provenance (`id-token: write`).


The lab has a monorepo of small nodes, each in its own folder with its own `node.json`. `core` is the shared library; the launcher discovers the rest and runs it from a single entry point. Diagram and discovery flow are in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

```bash
cd nodes && npm install && npm test

node launcher/bin/aqua.js list
node launcher/bin/aqua.js doctor
node launcher/bin/aqua.js graph       # nodes/atlas/out/atlas.svg + .html
node launcher/bin/aqua.js forge "aqua campanis"
node launcher/bin/aqua.js serve       # http://127.0.0.1:7787/
node launcher/bin/aqua.js play        # builds and launches Aqua Drift

sudo -E node launcher/bin/aqua.js sentinel
```

| Node | What it provides |
|---|---|
| `core` | Identity, JSONL audit, registry and runner |
| `launcher` | `aqua` CLI, root detection and exclusive lock |
| `atlas` | Radial dependency graph in SVG and HTML |
| `beacon` | Read-only local panel with SSE |
| `forge` | Deterministic symmetric sigils (ASCII/SVG) |
| `sentinel` | System audit, root-only |
| `arcade` | Launches Aqua Drift showing identity mode |

### Real admin mode

- `admin` nodes only run with `euid === 0`; having sudo is not enough.
- A non-root attempt is recorded as `denied` and exits with code **77**.
- While an admin operation is active, the rest of `run` is rejected with
  code **75**; querying `list`, `info`, `admin` and `audit` remains available.
- The log lives at `~/.local/state/aqua-campanis/audit.log` with
  `0600` permissions. There is no automatic privilege escalation.
- `aqua admin` shows user, uid/euid, sudo status, lock and latest
  entries. `aqua audit -n 20` prints them.

Details, architecture and how to add a node: [`nodes/README.md`](nodes/README.md).

## Brand

| Element | File |
|---|---|
| Official banner 1600×500 | `brand/png/banner-1600x500.png` |
| Social preview 1280×640 | `brand/png/social-1280x640.png` |
| Contributed logo | `brand/png/logo-1280x640.png` |
| Emblem / avatar | `brand/png/emblem-1024.png` |
| Palette and rules | `brand/BRAND.md` |

Base palette: navy `#04121F`, aqua `#2FE0CF`, cyan `#7DF9FF`, ice `#EAFDFF`,
foam `#CFFDFF`, deep green `#0E7C86` and gold `#FFC96B`.

## Watermark

All new projects visibly carry:

```text
Aqua Campanis · unofficial fan project
```

- `aqua-wave` and `aqua-drift`: on screen.
- `aqua-fetch`: at the bottom of the panel and in JSON (`watermark`).
- `browser-lab`: at the end of each run and in the README.
- `nodes`: in the CLI, Atlas, Forge, Beacon, Sentinel and their tests.

## Community and process

- **Contribute:** [`CONTRIBUTING.md`](CONTRIBUTING.md) · **Conduct:**
  [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- **Roadmap:** [`ROADMAP.md`](ROADMAP.md) · **Changes:**
  [`CHANGELOG.md`](CHANGELOG.md) · **Devlog:** [`docs/DEVLOG.md`](docs/DEVLOG.md)
- **Good first issues:** [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md)
- **Releasing:** [`docs/RELEASING.md`](docs/RELEASING.md)
- **Channels and chat:** [`COMMUNITY.md`](COMMUNITY.md)
- **Media and GIFs:** [`docs/media/`](docs/media/)

Quality is checked with `make check` (same as CI): C++ formatting,
JS/shell syntax, labs/nodes/web tests.

## Notice

**Unofficial** fan project. Inspired by *Oshi no Ko*; it uses no characters,
logos or official art. See [`NOTICE.md`](NOTICE.md).

- **Code:** [MIT](LICENSE) license.
- **Name, emblem and banners:** reserved, see
  [`LICENSE-BRAND.md`](LICENSE-BRAND.md).
