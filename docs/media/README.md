# Medios

Capturas y GIFs usados en el README, el devlog y las notas de release.

| Archivo | Qué muestra | Cómo se genera |
|---|---|---|
| `aqua-drift.png` | Estado jugable de Aqua Drift | `make -C labs/aqua-drift test` |
| `aqua-drift.gif` | Partida real de 8 s | `make record-gif` |
| `aqua-cli.gif` | `aqua list`, `forge` y `doctor` | `make record-cli` (VHS) |

El GIF lo renderiza el propio juego en modo demo: no se captura el escritorio,
así que funciona igual en X11, Wayland y CI (con `xvfb`).

## Reglas

- Nada de datos personales, rutas privadas ni tokens en la imagen.
- La marca de agua de proyecto fan no oficial debe verse.
- GIFs de menos de 5 MB y 1280 px de ancho; el README carga más rápido.
- Si cambias el HUD o los controles, actualiza la captura.

## Grabar un GIF

```bash
make record-gif                 # 8 segundos, docs/media/aqua-drift.gif
./scripts/record-gif.sh 12      # duración personalizada
```

Necesita `ffmpeg` y una sesión gráfica (o `xvfb-run`). El juego avanza la
partida con su piloto automático y guarda cada fotograma; `ffmpeg` los monta en
un GIF de 15 fps y 960 px. La partida es real: mismas físicas, mismos enemigos
y mismo HUD que cuando juegas tú.

## Grabar la CLI con VHS

La demo de terminal se genera con [VHS](https://github.com/charmbracelet/vhs),
sin capturar el escritorio:

```bash
make link          # deja aqua en el PATH
make record-cli    # docs/media/aqua-cli.gif
```

El guion está en `docs/media/aqua-cli.tape`: edítalo para cambiar los comandos,
el tamaño o el tema. Necesita `vhs` (`sudo pacman -S --needed vhs` en
Manjaro/Arch) y `ffmpeg`.

VHS graba primero un MP4 a 10 fps y `make record-cli` lo convierte a GIF con
`ffmpeg`. Esa intermedia evita la pérdida de fotogramas que sufre VHS al grabar
GIF a 25 fps en terminales grandes: el resultado mantiene la duración real y el
texto sigue siendo legible.
