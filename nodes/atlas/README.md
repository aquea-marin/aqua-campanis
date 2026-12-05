# Atlas

Convierte los `node.json` del monorepo en un grafo y lo renderiza como SVG y
HTML, sin dependencias. El layout es radial y determinista: `core` en el centro
y el resto de nodos alrededor.

```bash
aqua graph                    # desde el launcher
node nodes/atlas/bin/atlas.js # directo
node nodes/atlas/bin/atlas.js --out /tmp/atlas --json
```

Salida por defecto en `nodes/atlas/out/`:

- `atlas.svg`: póster listo para incrustar.
- `atlas.html`: página oscura con el SVG y una tabla de nodos.
- `atlas.json`: nodos, aristas, contadores y posiciones.

## Qué representa

- Una arista va del nodo que **depende** al nodo del que depende.
- Los nodos `admin` llevan borde discontinuo, candado y color coral.
- Las bibliotecas, herramientas, servicios y runners tienen colores propios.

## Tests

```bash
npm test
```
