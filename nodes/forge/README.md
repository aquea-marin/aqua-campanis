# Forge

Generador procedural de **sigilos simétricos** y constelaciones. La misma
semilla produce siempre el mismo dibujo; no usa imágenes ni dependencias.

```bash
forge "aqua campanis"
forge luna --size 15 --palette coral --svg /tmp/luna.svg
forge --json
aqua forge "nodo secreto"
```

## Cómo funciona

- FNV-1a convierte la semilla en un número.
- `mulberry32` genera la secuencia pseudoaleatoria.
- La mitad izquierda del grid se refleja para crear simetría.
- El centro siempre lleva un glifo; los bordes son más probables.
- `--svg` produce un póster con estrellas, marco y marca de agua.

## Paletas

`abyss`, `coral`, `gold`.

## Tests

```bash
npm test
```
