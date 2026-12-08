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

## Modo demo y grabación

```bash
./bin/aqua-drift --demo                      # piloto automático, sin teclado
./bin/aqua-drift --frames /tmp/f --seconds 8 # 240 fotogramas para un GIF
```

`--demo` conduce la partida solo (busca burbujas y esquiva medusas) y no guarda
récords. `--frames` usa ese modo y guarda `frame-0000.png`… para montar vídeo o
GIF con `ffmpeg`; es lo que hace `make record-gif` desde la raíz.

Con CMake:

```bash
cmake -S . -B build -G Ninja
cmake --build build
./build/bin/aqua-drift
```

## Dependencias

El `Makefile` detecta raylib automáticamente:

- **raylib local** en `~/.local/opt/raylib` (build estático con backend SDL), o
- **raylib del sistema** vía `pkg-config` (paquete `raylib`, p. ej. en Manjaro/Arch).

También puedes forzar una ruta con `make RAYLIB=/ruta/a/raylib SDL2=/ruta/a/sdl2`.
No hace falta `sudo` para compilar.

## Estructura

```
aqua-drift/
├── src/main.cpp     # juego completo, sin assets externos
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
