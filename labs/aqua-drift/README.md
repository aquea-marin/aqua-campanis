# Aqua Drift

Mini-juego de **Aqua Campanis** en C++17 + [raylib](https://www.raylib.com/).
Todo el arte es procedural: no hay imágenes ni sonidos externos.

## Jugar

```bash
make run
```

- **WASD / flechas** — mover la estrella.
- **ENTER** — empezar / reintentar.
- **ESC** — volver al menú.
- Recoge burbujas (+10) y esquiva medusas. Tienes 3 vidas.
- **ESC** vuelve al menú y conserva el récord; al salir también se guarda.
- El récord se guarda junto al ejecutable (`bin/aqua-drift.best` con `make`).

## Compilar

```bash
make            # g++ directo
make smoke      # 150 frames + captura en out/smoke.png (test sin jugar)
make test       # alias de make smoke
```

Con CMake:

```bash
cmake -S . -B build -G Ninja
cmake --build build
./build/bin/aqua-drift
```

## Dependencias (ya instaladas en este equipo)

| Pieza | Ruta |
|---|---|
| raylib 6.2 (estático, backend SDL) | `~/.local/opt/raylib` |
| Cabeceras SDL2 2.32 | `~/.local/opt/sdl2/include` |
| SDL2 runtime | `/lib/x86_64-linux-gnu/libSDL2-2.0.so.0` |

No hace falta `sudo`: todo vive en `~/.local/opt`.

## Estructura

```
aqua-drift/
├── src/main.cpp     # juego completo (~450 líneas)
├── Makefile
├── CMakeLists.txt
└── bin/             # ejecutable (ignorado por git)
```

## Ideas para seguir

- Sonido procedural (`InitAudioDevice` + `Wave`).
- Enemigos con patrones y power-ups (imán, escudo, cámara lenta).
- Guardar récords con nombre y tabla local.
- Exportar a WebAssembly con `emscripten` (raylib lo soporta).

## Marca de agua

La esquina inferior derecha muestra siempre:

```text
AQUA CAMPANIS · PROYECTO FAN NO OFICIAL
```

---

✦ **Aqua Campanis** · aqua-drift · proyecto fan no oficial.
