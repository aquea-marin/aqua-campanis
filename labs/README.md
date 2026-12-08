# Labs — Aqua Campanis

Laboratorio para salir de Python/C: C++ moderno, toolchain, editores,
automatización de navegador y utilidades CLI. Cada carpeta es un proyecto
independiente, compilable y con su propio README.

## Proyectos

| Proyecto | Stack | Estado |
|---|---|---|
| [`aqua-wave`](aqua-wave/) | C++17 · Make · CMake · Ninja · VS Code | ✅ compila + test |
| [`aqua-drift`](aqua-drift/) | C++17 + raylib 6.2 (backend SDL) | ✅ compila + smoke test |
| [`aqua-fetch`](aqua-fetch/) | Node 26 · ESM · cero dependencias | ✅ 7 tests |
| [`browser-lab`](browser-lab/) | Node 26 + Playwright (Chromium/Firefox) | ✅ capturas + auditoría |

## Toolchain probada

| Herramienta | Versión | Ubicación |
|---|---|---|
| g++ | 16.2.1 | `/usr/bin/g++` |
| make | 4.4.1 | `/usr/bin/make` |
| cmake | 4.5.0 | `~/.local/bin/cmake` |
| ninja | 1.13 | `~/.local/bin/ninja` |
| VS Code | 1.149 | `~/.local/bin/code` |
| raylib | 6.2 | sistema (`pkg-config`) o `~/.local/opt/raylib` |
| SDL2 (cabeceras) | 2.32.10 | `~/.local/opt/sdl2` (opcional) |
| Node.js | 22.23.5 | `~/.local/opt/node` |
| Playwright | última | `~/prog/aqua-campanis/labs/browser-lab` |

Las versiones son las del equipo de desarrollo; el CI usa Ubuntu con raylib
6.2 compilada desde fuente. `make doctor` comprueba lo esencial en tu máquina.

## Uso rápido

Desde la raíz del repositorio:

```bash
make bootstrap    # deps + build + formato + tests
make build        # solo los labs nativos
make test         # todos los tests
```

O proyecto a proyecto:

```bash
cd aqua-wave && make run          # ondas en la terminal
cd aqua-drift && make run         # juego con raylib
cd aqua-fetch && npm start        # panel del sistema
cd browser-lab && npm run demo    # capturas + auditoría de repos
code ~/prog/aqua-campanis/aqua-campanis.code-workspace
```

## Convenciones

- C++17, `-Wall -Wextra -Wpedantic`, sin avisos.
- Cada proyecto C++: `Makefile` (rápido) + `CMakeLists.txt` (portable) + test.
- Node: ESM, sin dependencias salvo las imprescindibles, `node:test`.
- Salidas en `bin/`, `build/`, `out/` (ignoradas por git).
- **Marca de agua** en todos los proyectos nuevos: `Aqua Campanis · proyecto fan no oficial`.

---

✦ **Aqua Campanis** · proyecto fan no oficial.
