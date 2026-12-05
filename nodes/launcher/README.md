# Launcher `aqua`

Puerta única del monorepo. Descubre los nodos por su `node.json`, los lista,
los ejecuta y protege las operaciones root.

```bash
aqua list
aqua info sentinel
aqua run atlas
aqua play
aqua admin
sudo -E aqua sentinel
```

## Detección de admin

- `aqua admin` muestra usuario, uid/euid, estado de sudo, bloqueo y últimas
  entradas de auditoría.
- Los nodos `kind: "admin"` solo se ejecutan si `euid === 0`; no basta con
  tener sudo. Si no eres root, el intento queda registrado como `denied` y
  `aqua` sale con código **77**.
- Mientras una operación admin está en marcha, se crea un bloqueo exclusivo y
  el resto de ejecuciones se rechazan con código **75**.
- `--dry-run` muestra el comando sin comprobar root ni abrir el bloqueo.

## Registro

`~/.local/state/aqua-campanis/audit.log`, JSON Lines, permisos `0600`.

```bash
aqua audit -n 10
aqua audit --json
```

## Tests

```bash
npm test
```
