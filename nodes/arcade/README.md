# Arcade

Envuelve **Aqua Drift** para lanzarlo desde el launcher. Compila si hace falta,
muestra el modo de identidad y deja pasar los argumentos del juego.

```bash
aqua play
aqua play --build
aqua play --dry-run
aqua run arcade -- --smoke
node nodes/arcade/bin/arcade.js
```

## Modos

- **usuario**: `euid !== 0`. Es el modo normal para jugar.
- **admin real**: `euid === 0`. Se avisa de que el juego no necesita root y se
  muestra el modo, pero no se eleva nada más.

```bash
sudo -E aqua play    # muestra "admin real · euid 0"
```

El launcher sigue siendo la puerta de seguridad: mientras hay una operación
admin en curso, `aqua play` se rechaza con código **75**.

## Compilación

```bash
make -C labs/aqua-drift all    # bin/aqua-drift
make -C labs/aqua-drift smoke  # out/smoke.png sin ventana
```

Si falta el binario, Arcade ejecuta `make` automáticamente. `--no-build` lo
prohíbe y falla con un mensaje claro. `--smoke` compila y ejecuta la captura de
humo sin abrir ventana.

## Tests

```bash
npm test
```
