# Beacon

Panel HTTP **local y de solo lectura** con el estado del monorepo, la identidad
efectiva, el bloqueo y la auditoría. No ejecuta nodos ni acepta acciones.

```bash
aqua serve
node nodes/beacon/bin/beacon.js --port 7787
node nodes/beacon/bin/beacon.js --port 0   # puerto libre
```

Por defecto escucha en `127.0.0.1:7787`.

## Rutas

| Ruta | Contenido |
|---|---|
| `/` | Panel oscuro con nodos, identidad y auditoría |
| `/api/health` | `{ ok, uptimeSeconds }` |
| `/api/status` | Estado completo (identidad, nodos, contadores, auditoría) |
| `/api/nodes` | Solo nodos y contadores |
| `/api/audit?limit=N` | Últimas entradas del registro |
| `/events` | Stream SSE que reenvía el estado cada 3 s |

## Seguridad

- Solo `GET` y `HEAD`; el resto responde `405`.
- CSP estricta, `nosniff`, `no-referrer` y `no-store`.
- El servidor no escribe nada: el registro se lee, no se modifica.
- No expone rutas fuera de `public/` y no acepta parámetros de ejecución.
- Escucha en localhost salvo que se pase `--host` de forma explícita.

## Tests

```bash
npm test
```
