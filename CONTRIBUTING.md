# Contribuir a Aqua Campanis

Gracias por querer aportar. Este repositorio es un laboratorio pequeño: se
prioriza que **compile, pase los tests y se entienda** antes que añadir cosas
grandes. Si es tu primera contribución, empieza por una tarea
[good first issue](docs/GOOD-FIRST-ISSUES.md).

Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md) y la
licencia del proyecto (MIT para el código, marca reservada).

## Requisitos

| Herramienta | Mínimo | Comprobar |
|---|---|---|
| g++ | C++17 | `g++ --version` |
| make | 4.x | `make --version` |
| python3 | 3.10 | `python3 --version` |
| Node.js | 20 | `node --version` |
| npm | 9 | `npm --version` |
| raylib | 4.5+ (probado con 6.2) | `pkg-config --modversion raylib` |
| clang-format | 15+ | `clang-format --version` |

En Manjaro/Arch, raylib y clang-format suelen estar en los repos oficiales. En
Debian/Ubuntu: `sudo apt install build-essential libraylib-dev clang-format`.

Todo se comprueba con:

```bash
make doctor
```

## Puesta en marcha en un comando

```bash
make bootstrap
```

Eso instala las dependencias de Node, compila `aqua-wave` y `aqua-drift`, pasa
el formato, la sintaxis y todos los tests. Después:

```bash
make run      # Aqua Drift
make serve    # web en http://localhost:8080
make test     # solo tests
make check    # lo mismo que ejecuta CI
```

Si vas a usar la CLI de nodos, enlázala una vez:

```bash
make link     # aqua list · aqua doctor · aqua forge "aqua campanis"
make unlink   # lo deshace
```

`make setup` hace solo dependencias + compilación; `make bootstrap` añade
formato y tests. `make` sin argumentos muestra la ayuda.

## Estructura

```text
labs/       proyectos independientes (C++ y Node)
nodes/      monorepo npm de bibliotecas y herramientas
web/        sitio estático de marca
brand/      identidad visual y generador
docs/       roadmap, devlog, guías y medios
scripts/    doctor y grabación de demos
```

Cada lab tiene su propio README con controles, build y tests. Si añades un lab,
crea también su `Makefile`, su `CMakeLists.txt` si es C++, y enlázalo en
`labs/README.md` y en el `Makefile` raíz.

## Añadir un nodo

El launcher descubre los nodos solos: no hay una lista central que editar.

1. Crea `nodes/<id>/` con un `id` en minúsculas (`^[a-z][a-z0-9-]*$`) y único.
2. Copia la estructura de otro nodo: `package.json` con
   `"name": "@aqua/<id>"`, `"private": true`, `"type": "module"` y
   `@aqua/core` como dependencia.
3. Añade la carpeta a `workspaces` en `nodes/package.json` y ejecuta
   `npm install` dentro de `nodes/`.
4. Escribe `node.json`:
   ```json
   {
     "id": "mi-nodo",
     "name": "Mi nodo",
     "summary": "Qué hace en una frase.",
     "kind": "tool",
     "entry": "bin/mi-nodo.js",
     "runtime": "node",
     "deps": ["core"],
     "tags": ["utilidad"]
   }
   ```
   `kind` es `library`, `tool`, `service`, `admin` o `runner`. Los nodos
   ejecutables necesitan `entry`; para algo que no sea Node usa
   `runtime: "exec"` y un array `exec`. Un nodo `admin` debe declarar
   `admin: true` y solo se ejecuta con root real (`euid === 0`).
5. Añade tests con `node --test` y un README corto.
6. La salida visible debe incluir la marca de agua
   `Aqua Campanis · proyecto fan no oficial`, igual que el resto del
   laboratorio. No la quites de las builds publicadas.
7. Comprueba `cd nodes && npm test` y `aqua list` antes de abrir el PR.

Si el nodo necesita una dependencia nueva, justifícala en el PR: el monorepo
funciona sin dependencias externas salvo las de desarrollo.

## Estilo

### C++

- C++17, `-Wall -Wextra -Wpedantic`, sin avisos.
- Formato con `.clang-format`: `make format` antes de commitear.
- Sin dependencias nuevas si se pueden evitar; raylib es la excepción del
  laboratorio gráfico.
- Nombres en `snake_case` para funciones y variables, `PascalCase` para tipos.
- Comentarios en español, explicando el porqué, no el qué.

### Node

- ESM, `node:test`, cero dependencias salvo las imprescindibles.
- `npm test` debe pasar en cada paquete.
- No añadas `node_modules/`, `out/` ni secretos.

### Documentación

- Español claro, frases cortas, tablas para datos repetidos.
- Enlaces relativos y rutas reales; `./web/check.sh` valida la web.
- Si cambias controles, reglas o comandos, actualiza el README del lab.

## Tests y CI

```bash
make test        # wave + drift + fetch + nodes + web
make lint        # formato C++, sintaxis JS y shell
make check       # lint + test
```

CI (`.github/workflows/ci.yml`) ejecuta lo mismo en tres trabajos: C++, Node y
calidad. Un PR no se mergea con CI en rojo. Los tests gráficos usan `xvfb-run`
si no hay pantalla.

## Issues y pull requests

1. Busca antes si ya existe un issue.
2. Abre uno con la plantilla; incluye pasos para reproducir y tu entorno.
3. Para cambios pequeños, abre el PR directamente y enlaza el issue.
4. Un PR = un cambio coherente. Actualiza tests y documentación.
5. Rellena la plantilla del PR y marca la checklist.

Buenas tareas para empezar: [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md).

## Commits

Usa mensajes cortos con prefijo:

```text
feat: añade modo captura a Aqua Drift
fix: corrige el récord al cerrar la ventana
docs: explica cómo grabar un GIF
test: cubre el caso sin raylib
chore: actualiza el workflow de CI
```

Un commit debe compilar. No mezcles reformateos masivos con cambios de lógica.

## Licencia y marca

- El código se publica bajo [MIT](LICENSE).
- La marca y el arte de `brand/` están reservados: [LICENSE-BRAND.md](LICENSE-BRAND.md).
- Es un proyecto fan no oficial: [NOTICE.md](NOTICE.md).
- Al enviar un PR aceptas publicar tu aportación bajo MIT y respetar la marca.

## Seguridad

No subas tokens, claves ni datos personales. Si encuentras una vulnerabilidad,
no abras un issue público con el exploit: pide contacto privado a la persona
mantenedora mediante un issue sin detalles sensibles.
