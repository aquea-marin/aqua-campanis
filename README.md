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
├── web/                       # sitio de marca · HTML + CSS + JS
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

## Aviso

Proyecto fan **no oficial**. Inspirado en *Oshi no Ko*; no usa personajes,
logos ni arte oficial. Ver [`NOTICE.md`](NOTICE.md).
