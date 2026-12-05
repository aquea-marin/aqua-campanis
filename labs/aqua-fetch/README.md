# aqua-fetch

Panel de información del sistema para la terminal, con la identidad de
**Aqua Campanis**. Cero dependencias, Node ≥ 18, Linux primero.

```text
           ✦           sysadmin@pop-os
         ╱   ╲         ─────────────────
      ✦ ╱  ◈  ╲ ✦      OS         Pop!_OS 22.04 LTS
         ╲   ╱         Kernel     7.2.15
           ✦           Uptime     1h 54m
    ╲ ╱ ╲ ╱ ╲ ╱        Shell      bash
      AQUA CAMPANIS    CPU        Intel Celeron N3060 (2) @ 2.5 GHz
        aqua-fetch     Memoria    3.1 GiB / 7.6 GiB (41%)
                       Disco      26.8 GiB / 93.6 GiB (29%)
                       Escritorio pop:GNOME · x11
                       Resolución 1366×768
                       Node       v26.14.0

✦ Aqua Campanis · aqua-fetch · proyecto fan no oficial
```

## Uso

```bash
npm start                 # panel
npm run demo              # panel con color forzado
node bin/aqua-fetch.js --json
node bin/aqua-fetch.js --plain
```

Instalación global local (sin sudo):

```bash
npm link                  # deja `aqua-fetch` en ~/.local/bin
aqua-fetch
```

## Opciones

| Opción | Efecto |
|---|---|
| `--json` | datos en JSON (incluye la marca de agua) |
| `--no-color` | sin ANSI |
| `--color` | fuerza ANSI aunque la salida no sea terminal |
| `--no-logo` | oculta el emblema lateral |
| `--plain` | sin logo y sin color |
| `-h`, `--help` | ayuda |
| `-v`, `--version` | versión |

## Qué lee

| Dato | Fuente |
|---|---|
| OS | `/etc/os-release` |
| Kernel / uptime | `os.release()`, `os.uptime()` |
| CPU | `/proc/cpuinfo` (modelo, núcleos, frecuencia máx.) |
| Memoria | `/proc/meminfo` (`MemTotal`, `MemAvailable`) |
| Disco | `fs.statfsSync("/")` |
| Resolución | `xrandr --current` (X11), `wlr-randr` o `swaymsg` (Wayland) |
| Shell / terminal | `$SHELL`, `$TERM` |
| Escritorio | `$XDG_CURRENT_DESKTOP`, `$XDG_SESSION_TYPE` |

## Tests

```bash
npm test
```

10 pruebas con `node:test`: parseo de `/proc`, formato de bytes y uptime,
render sin color, marca de agua, JSON y la CLI real (`--plain`, `--json` y
opciones desconocidas). Respeta `NO_COLOR` y `TERM=dumb`.

## Marca de agua

Todo panel termina con:

```text
✦ Aqua Campanis · aqua-fetch · proyecto fan no oficial
```

También va en `--json` (`watermark`) y en el pie de este README.

## Vista en VS Code

Abre la carpeta del proyecto o el workspace `aqua-campanis.code-workspace`:

- `Ctrl+Shift+B` → `npm test`.
- Panel **Run and Debug** → `aqua-fetch (panel)` o `aqua-fetch (JSON)`.

## Licencia

Código MIT. La marca **Aqua Campanis** y su arte son de sus autores.
Proyecto fan no oficial, sin relación con *Oshi no Ko* ni sus licenciantes.
