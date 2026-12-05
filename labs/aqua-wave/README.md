# aqua-wave

Ondas en la terminal, en C++17 y sin dependencias. Primer proyecto del *lab*
para salir de Python/C: toolchain moderna (g++, CMake, Ninja) y VS Code.

## Compilar y ejecutar

```bash
make            # bin/aqua-wave
make run        # animación interactiva
make test       # smoke test (3 fotogramas, sin color)
```

Con CMake:

```bash
cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build
./build/bin/aqua-wave
```

## Opciones

| Flag | Efecto |
|---|---|
| `--frames N` | dibuja N fotogramas y sale (modo test/CI) |
| `--fps N` | fotogramas por segundo (1–240, por defecto 30) |
| `--no-color` | sin ANSI (ni color ni pantalla alternativa), para logs |
| `-h, --help` | ayuda |

`Ctrl+C` sale limpiamente y restaura el cursor y la pantalla. La cabecera se
acorta automáticamente en terminales estrechas y el último fotograma no deja
un salto de línea extra (evita que la terminal haga scroll).

## VS Code

```bash
code ~/prog/aqua-campanis/labs/aqua-wave
```

- `Ctrl+Shift+B` → compila (`tasks.json`).
- Panel **Run and Debug** → `aqua-wave (gdb)`.
- Para depurar hace falta `gdb` (`sudo apt install gdb`); sin él, usa las tareas
  `run` y `test`.

## Estructura

```
aqua-wave/
├── src/main.cpp          # simulación + render ANSI
├── Makefile              # build rápido con g++
├── CMakeLists.txt        # build portable + ctest
├── .vscode/              # tareas, launch y soporte de C++
└── bin/                  # salida (ignorada por git)
```

---

✦ **Aqua Campanis** · aqua-wave · proyecto fan no oficial.
