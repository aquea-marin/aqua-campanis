# Web de Aqua Campanis

Sitio de marca: hero con océano animado, proyectos del laboratorio, kit de
marca descargable y aviso de fan project. **HTML + CSS + JS, cero
dependencias.**

## Ver en local

```bash
./serve.sh          # http://localhost:8080
./check.sh          # verifica enlaces y recursos locales
# o simplemente abre index.html en el navegador
```

## Estructura

```text
web/
├── index.html
├── css/styles.css
├── js/main.js
├── assets/
│   ├── banner-1600x500.png
│   ├── social-1280x640.png
│   ├── emblem-1024.png
│   ├── emblem-mono-512.png
│   ├── logo-horizontal-transparent-1600.png
│   ├── favicon.svg · favicon-64.png
│   └── aqua-campanis-brand.zip
├── robots.txt · sitemap.xml · .nojekyll
├── serve.sh · check.sh
└── README.md
```

## Qué incluye

- **Hero** con canvas de estrellas, burbujas y tres capas de olas.
- **Proyectos**: Aqua Drift, Aqua Fetch, Aqua Wave y Browser Lab.
- **Marca**: banner, emblema, lockup, social, paleta copiable y tipografía.
- **Estudio**: proceso en tres pasos y cita/manifiesto.
- **Descarga**: ZIP de marca y enlace a GitHub.
- **Detalles**: menú móvil, enlace activo, revelado al scroll, inclinación del
  banner, brillo que sigue al puntero y *toast* al copiar un color.
- Accesible: skip link, `aria`, foco visible, `prefers-reduced-motion`.

## Publicar

Es estático. Sirve tal cual en GitHub Pages, Netlify, Cloudflare Pages o
cualquier servidor:

```bash
python3 -m http.server 8080 -d web
```

El sitio ya está preparado para GitHub Pages en
`https://aquea-marin.github.io/aqua-campanis/` (canonical, `og:image`,
`twitter:image`, `robots.txt` y `sitemap.xml`). Si cambias de dominio, busca y
reemplaza esa URL en `index.html`, `robots.txt` y `sitemap.xml`. `.nojekyll`
evita que Pages procese los archivos con Jekyll.

## Marca de agua

El pie muestra siempre:

```text
✦ Aqua Campanis · proyecto fan no oficial
```

Proyecto fan no oficial, sin personajes, logos ni arte oficial de *Oshi no Ko*.
