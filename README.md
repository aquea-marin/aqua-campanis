# Aqua Campanis

Identidad visual y laboratorio de proyectos de **Aqua Campanis**, un proyecto
fan no oficial inspirado en *Oshi no Ko*: estrella de seis puntas, mar y
tipografía Fira Sans.

![Banner Aqua Campanis](brand/png/banner-1600x500.png)

**Web del proyecto:** <https://aquea-marin.github.io/aqua-campanis/>

## Qué hay aquí

```text
aqua-campanis/
├── brand/                     # identidad visual completa
│   ├── assets/                # banner y logo originales aportados
│   ├── svg/ · png/            # emblema, lockups, banners, favicon
│   ├── dist/                  # ZIP listo para publicar
│   ├── generate-brand.py      # regenera todo
│   ├── preview.html           # vista previa
│   └── BRAND.md               # paleta, tipografía y reglas de uso
├── labs/                      # proyectos reales
│   ├── aqua-wave/             # C++17 · ondas en la terminal
│   ├── aqua-drift/            # C++17 + raylib · mini-juego
│   ├── aqua-fetch/            # Node · panel del sistema
│   └── browser-lab/           # Node + Playwright · automatización
├── nodes/                     # monorepo de bibliotecas y herramientas
│   ├── core/                  # @aqua/core · identidad, auditoría, registro
│   ├── launcher/              # aqua · CLI que descubre y ejecuta
│   ├── atlas/                 # grafo SVG/HTML de dependencias
│   ├── beacon/                # panel HTTP local en vivo
│   ├── forge/                 # sigilos procedurales
│   ├── sentinel/              # auditoría del sistema · solo root
│   └── arcade/                # lanza Aqua Drift
├── web/                       # sitio de marca · HTML + CSS + JS
├── .vscode/                   # tareas y launch configs
├── aqua-campanis.code-workspace
└── NOTICE.md                  # proyecto fan + marca de agua
```

## Empezar

```bash
cd labs/aqua-wave   && make run
cd labs/aqua-drift  && make run
cd labs/aqua-fetch  && npm start
cd labs/browser-lab && npm run demo
./web/serve.sh      # web en http://localhost:8080
```

Abrir todo en VS Code:

```bash
code ~/prog/aqua-campanis/aqua-campanis.code-workspace
```

## Nodos

El laboratorio tiene un monorepo de nodos pequeños, cada uno en su carpeta y
con su propio `node.json`. `core` es la biblioteca compartida; el launcher
descubre el resto y lo ejecuta desde una sola puerta.

```bash
cd nodes && npm install && npm test

node launcher/bin/aqua.js list
node launcher/bin/aqua.js doctor
node launcher/bin/aqua.js graph       # nodes/atlas/out/atlas.svg + .html
node launcher/bin/aqua.js forge "aqua campanis"
node launcher/bin/aqua.js serve       # http://127.0.0.1:7787/
node launcher/bin/aqua.js play        # compila y lanza Aqua Drift

sudo -E node launcher/bin/aqua.js sentinel
```

| Nodo | Qué aporta |
|---|---|
| `core` | Identidad, auditoría JSONL, registro y runner |
| `launcher` | CLI `aqua`, detección de root y bloqueo exclusivo |
| `atlas` | Grafo radial de dependencias en SVG y HTML |
| `beacon` | Panel local de solo lectura con SSE |
| `forge` | Sigilos simétricos deterministas (ASCII/SVG) |
| `sentinel` | Auditoría del sistema, exclusiva de root |
| `arcade` | Lanza Aqua Drift mostrando el modo de identidad |

### Modo admin real

- Los nodos `admin` solo se ejecutan con `euid === 0`; tener sudo no basta.
- Un intento sin root queda registrado como `denied` y sale con código **77**.
- Mientras hay una operación admin activa, el resto de `run` se rechaza con
  código **75**; consultar `list`, `info`, `admin` y `audit` sigue disponible.
- El registro vive en `~/.local/state/aqua-campanis/audit.log` con permisos
  `0600`. No hay escalada automática de privilegios.
- `aqua admin` muestra usuario, uid/euid, estado de sudo, bloqueo y últimas
  entradas. `aqua audit -n 20` las imprime.

Detalles, arquitectura y cómo añadir un nodo: [`nodes/README.md`](nodes/README.md).

## Marca

| Elemento | Archivo |
|---|---|
| Banner oficial 1600×500 | `brand/png/banner-1600x500.png` |
| Social preview 1280×640 | `brand/png/social-1280x640.png` |
| Logo aportado | `brand/png/logo-1280x640.png` |
| Emblema / avatar | `brand/png/emblem-1024.png` |
| Paleta y reglas | `brand/BRAND.md` |

Paleta base: navy `#04121F`, aqua `#2FE0CF`, cyan `#7DF9FF`, hielo `#EAFDFF`,
espuma `#CFFDFF`, verde profundo `#0E7C86` y oro `#FFC96B`.

## Marca de agua

Todos los proyectos nuevos llevan visible:

```text
Aqua Campanis · proyecto fan no oficial
```

- `aqua-wave` y `aqua-drift`: en pantalla.
- `aqua-fetch`: al pie del panel y en el JSON (`watermark`).
- `browser-lab`: al final de cada ejecución y en el README.
- `nodes`: en la CLI, el Atlas, Forge, Beacon, Sentinel y sus tests.

## Aviso

Proyecto fan **no oficial**. Inspirado en *Oshi no Ko*; no usa personajes,
logos ni arte oficial. Ver [`NOTICE.md`](NOTICE.md).
