# Nodos de Aqua Campanis

Monorepo de **bibliotecas y herramientas pequeñas**, una por carpeta. Cada nodo
declara qué es en su `node.json`; el launcher descubre el resto. No hay un
paquete monolítico: `core` es la única biblioteca compartida y el resto se
conecta a través de ella.

```text
nodes/
├── package.json          # workspaces npm
├── core/                 # @aqua/core · identidad, auditoría, registro, runner
├── launcher/             # aqua · CLI que descubre y ejecuta
├── atlas/                # grafo SVG/HTML de dependencias
├── beacon/               # panel HTTP local de solo lectura
├── forge/                # sigilos procedurales en ASCII/SVG
├── sentinel/             # auditoría del sistema · solo root
└── arcade/               # lanza Aqua Drift
```

| Nodo | Tipo | Acceso | Qué hace |
|---|---|---|---|
| `core` | biblioteca | usuario | API compartida y segura |
| `launcher` | herramienta | usuario | CLI `aqua`, puerta única |
| `atlas` | herramienta | usuario | Layout radial + SVG + HTML |
| `beacon` | servicio | usuario | Panel en vivo por HTTP/SSE |
| `forge` | herramienta | usuario | PRNG determinista + arte |
| `sentinel` | admin | **root** | Auditoría de solo lectura |
| `arcade` | runner | usuario | Compila y lanza Aqua Drift |

## Empezar

```bash
cd nodes
npm install
npm test

node launcher/bin/aqua.js list
node launcher/bin/aqua.js doctor
```

Desde la raíz del repo, los mismos comandos son:

```bash
node nodes/launcher/bin/aqua.js list
node nodes/launcher/bin/aqua.js graph
node nodes/launcher/bin/aqua.js forge "aqua campanis" --svg /tmp/sigilo.svg
node nodes/launcher/bin/aqua.js play
node nodes/launcher/bin/aqua.js serve
```

También puedes enlazar la CLI una vez:

```bash
cd nodes && npm link ./launcher
aqua list
```

## Comandos del launcher

| Comando | Efecto |
|---|---|
| `aqua list [--all]` | Tabla de nodos; `--all` incluye internos |
| `aqua info <nodo>` | Manifiesto, deps, acceso y carpeta |
| `aqua run <nodo> [args]` | Ejecuta con `spawn` y auditoría |
| `aqua play [args]` | Atajo de `arcade` |
| `aqua graph [args]` | Atajo de `atlas` |
| `aqua serve [args]` | Atajo de `beacon` |
| `aqua forge [args]` | Atajo de `forge` |
| `aqua sentinel [args]` | Atajo de `sentinel`; exige root |
| `aqua admin` | Identidad, sudo, bloqueo y últimas entradas |
| `aqua audit [-n N] [--json]` | Registro JSONL |
| `aqua doctor` | Comprueba el entorno |
| `aqua menu` | Menú interactivo |

`aqua run` acepta `--dry-run` y `--` para separar los argumentos del nodo.

## Seguridad

El laboratorio tiene un **modo admin real**, no simulado:

1. **Puerta de root.** `sentinel` solo se ejecuta con `euid === 0`. Tener sudo
   no basta: hay que ejecutar el proceso como root.
2. **Denegación registrada.** Si no eres root, se escribe una entrada
   `status: "denied"` y el proceso sale con código **77**.
3. **Bloqueo exclusivo.** Mientras una operación admin está activa,
   `~/.local/state/aqua-campanis/admin.lock` impide otra. Los `run` normales
   también se rechazan con código **75**; `list`, `info`, `admin` y `audit`
   siguen disponibles.
4. **Auditoría JSONL.** Cada inicio, fin, error y denegación va a
   `~/.local/state/aqua-campanis/audit.log` con permisos `0600`.
5. **Sin escalada automática.** El launcher nunca llama a `sudo` por ti: te
   muestra el comando exacto para que decidas.

`aqua admin` distingue `root`, `sudo` con contraseña, `sudo` sin contraseña,
`sudo` no disponible y `sudo` bloqueado por el entorno (por ejemplo, un
contenedor con `no_new_privs`).

```bash
sudo -E node nodes/launcher/bin/aqua.js sentinel
sudo -E node nodes/launcher/bin/aqua.js sentinel --verbose
sudo -E node nodes/launcher/bin/aqua.js sentinel --json
```

Variables útiles para pruebas o entornos aislados:

| Variable | Efecto |
|---|---|
| `AQUA_STATE_DIR` | Cambia la carpeta de estado |
| `AQUA_AUDIT_FILE` | Cambia el archivo de auditoría |
| `AQUA_LOCK_FILE` | Cambia el archivo de bloqueo |
| `AQUA_DEBUG` | Muestra el stack en errores del launcher |
| `NO_COLOR` | Desactiva el color |

## Añadir un nodo

1. Crea `nodes/<id>/` con `package.json` (`"@aqua/<id>"`), `node.json`,
   `README.md`, entry en `bin/` y tests en `test/`.
2. Declara en `node.json`:

```json
{
  "id": "mi-nodo",
  "name": "Mi nodo",
  "version": "0.1.0",
  "summary": "Una frase clara.",
  "kind": "tool",
  "admin": false,
  "entry": "bin/mi-nodo.js",
  "runtime": "node",
  "deps": ["core"],
  "tags": ["ejemplo"]
}
```

3. Añade el id a `workspaces` en `nodes/package.json` y ejecuta
   `npm install`.
4. Si es `kind: "admin"`, debe llevar `admin: true`; el registro rechaza
   cualquier otra combinación. Si es `library`, no lleva `entry`.

El registro valida ids, tipos, dependencias existentes, entries dentro de la
carpeta y manifiestos duplicados **antes** de ejecutar nada.

## Salidas

| Nodo | Salida |
|---|---|
| `atlas` | `nodes/atlas/out/atlas.svg`, `.html`, `.json` |
| `forge` | stdout; `--svg FILE` escribe un póster |
| `beacon` | `http://127.0.0.1:7787/` |
| `arcade` | `labs/aqua-drift/out/smoke.png` con `--smoke` |
| `sentinel` | informe en stdout y entradas en la auditoría |

## Tests

```bash
npm test            # todos los workspaces
npm test -w @aqua/core
npm test -w @aqua/launcher
```

Los tests usan `node --test`, no necesitan root y aíslan el estado con
`AQUA_STATE_DIR` temporal. El único test que se salta es el de denegación de
Sentinel cuando la suite se ejecuta como root.

## VS Code

El workspace `aqua-campanis.code-workspace` incluye cada nodo como carpeta.
`.vscode/tasks.json` trae tareas para listar, testear, generar el grafo, abrir
Beacon y auditar con `sudo`; `.vscode/launch.json` permite depurar el launcher,
Atlas, Beacon, Forge y el plan de Arcade.

## Marca

Todo el arte es original y procedural. La marca de agua
`Aqua Campanis · proyecto fan no oficial` aparece en la CLI, el Atlas, Forge,
Beacon y la auditoría. No se usan personajes, logos ni arte oficial.
