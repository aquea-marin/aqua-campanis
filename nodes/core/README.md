# @aqua/core

Librería base del monorepo de nodos. No tiene dependencias externas.

## Qué aporta

| Módulo | Función |
|---|---|
| `identity`, `assertAdmin`, `sudoState` | Detectar root/sudo y proteger acciones |
| `AuditLog` | Registro JSONL con fecha, uid/euid, acción y resultado |
| `AdminLock` | Bloqueo exclusivo de operaciones admin |
| `loadRegistry` | Descubrir y validar los `node.json` |
| `runNode` | Ejecutar un nodo con su entorno y directorio |
| `repoRoot`, `stateDir` | Rutas canónicas del repo y del estado |
| `palette`, `colorsEnabled` | Color de terminal respetando `NO_COLOR` |

## Uso

```js
import {
  AuditLog,
  assertAdmin,
  identity,
  loadRegistry,
  runNode,
} from "@aqua/core";

const nodes = loadRegistry();
const audit = new AuditLog();

assertAdmin({ action: "sentinel", audit });
const result = await runNode(nodes.find((n) => n.id === "atlas"));
console.log(identity().isRoot ? "root" : "usuario");
```

## Seguridad

- `assertAdmin` comprueba `euid === 0`; no basta con pertenecer al grupo sudo.
- Un intento denegado se registra como `status: "denied"`.
- El registro se guarda en `~/.local/state/aqua-campanis/audit.log` (0600).
- El bloqueo evita dos operaciones admin simultáneas y detecta bloqueos
  huérfanos por PID.

## Tests

```bash
npm test
```
