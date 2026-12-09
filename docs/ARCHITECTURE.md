# Arquitectura

Aqua Campanis se organiza en tres capas que se pueden usar por separado:

| Capa | Qué contiene | Se ejecuta con |
|---|---|---|
| `labs/` | Proyectos completos (juego, ondas, panel, automatización) | Su propio `make` o el `Makefile` raíz |
| `nodes/` | Monorepo de bibliotecas y herramientas pequeñas | `aqua` (launcher) o `npm test` |
| `web/` · `brand/` · `docs/` | Sitio estático, identidad visual y documentación | `make serve` · scripts de marca |

```mermaid
flowchart TB
  user(["Tú"])

  subgraph puerta["Puerta única"]
    launcher["<b>launcher</b><br/>CLI aqua"]
  end

  subgraph nodes["nodes/ · monorepo"]
    core["<b>core</b><br/>registro · identidad<br/>auditoría · runner"]
    atlas["<b>atlas</b><br/>grafo SVG/HTML"]
    beacon["<b>beacon</b><br/>panel HTTP"]
    forge["<b>forge</b><br/>sigilos"]
    sentinel["<b>sentinel</b><br/>auditoría root"]
    arcade["<b>arcade</b><br/>lanza el juego"]
  end

  subgraph labs["labs/ · proyectos"]
    drift["aqua-drift<br/>C++ + raylib"]
    wave["aqua-wave<br/>C++ terminal"]
    fetch["aqua-fetch<br/>Node"]
    browser["browser-lab<br/>Node + Playwright"]
  end

  user -->|"aqua list · doctor · forge · run"| launcher
  launcher --> core
  atlas --> core
  beacon --> core
  forge --> core
  sentinel --> core
  arcade --> core
  arcade -->|exec| drift
```

## Descubrimiento de nodos

El launcher no tiene una lista escrita a mano. Recorre `nodes/`, lee cada
`node.json` y valida el manifiesto antes de ejecutar nada:

1. `id` en minúsculas (`^[a-z][a-z0-9-]*$`), único.
2. `name`, `summary` y `kind` (`library`, `tool`, `service`, `admin` o
   `runner`).
3. Los nodos ejecutables declaran `entry`; los `admin` exigen
   `admin: true` y solo corren con `euid === 0`.
4. `deps` solo puede apuntar a otros ids del registro.

El resultado se ordena por `id`, así que `aqua list` es estable entre
máquinas. `atlas` reutiliza ese mismo registro para dibujar el grafo.

```
nodes/<id>/node.json  ->  registry  ->  launcher  ->  runner
                                      \-> atlas
```

## Flujo de un comando

```text
aqua run forge "aqua campanis"
  │
  ├─ launcher parsea el comando
  ├─ core carga y valida el registro
  ├─ se comprueba el bloqueo exclusivo (~/.local/state/aqua-campanis)
  ├─ runner ejecuta el nodo con su runtime (node o exec)
  └─ audit registra el resultado en audit.log (0600)
```

Los comandos de consulta (`list`, `info`, `doctor`, `audit`) no pasan por el
runner y siguen disponibles aunque haya una operación admin en curso.

## Dónde encaja cada cosa

- **Un lab nuevo** vive en `labs/<nombre>/` con su README, Makefile y test de
  humo. La raíz lo descubre con `make build`/`make test` sin lista central.
- **Una herramienta nueva** vive en `nodes/<id>/` con `node.json`; el launcher
  la ve al instante.
- **La web** consume `brand/` y los medios de `docs/media/`; no importa código
  de los labs.
- **Las reglas de marca y el aviso fan** están en `NOTICE.md`,
  `LICENSE-BRAND.md` y `brand/BRAND.md`.

Para añadir un nodo paso a paso, ver
[`CONTRIBUTING.md`](../CONTRIBUTING.md#añadir-un-nodo).
