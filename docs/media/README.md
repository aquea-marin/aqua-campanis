# Medios

Capturas y GIFs usados en el README, el devlog y las notas de release.

| Archivo | Qué muestra | Cómo se genera |
|---|---|---|
| `aqua-drift.png` | Estado jugable de Aqua Drift | `make -C labs/aqua-drift test` |
| `aqua-drift.gif` | Partida real de 8 s | `make record-gif` |

El GIF lo renderiza el propio juego en modo demo: no se captura el escritorio,
así que funciona igual en X11, Wayland y CI (con `xvfb`).

## Reglas

- Nada de datos personales, rutas privadas ni tokens en la imagen.
- La marca de agua de proyecto fan no oficial debe verse.
- GIFs de menos de 5 MB y 960 px de ancho; el README carga más rápido.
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
