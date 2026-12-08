# Roadmap

Este roadmap es público y se actualiza al cerrar cada hito. Las fechas son
orientativas; el orden importa más que la prisa.

## v0.1 · Laboratorio (hecho)

- [x] `aqua-wave`, `aqua-drift`, `aqua-fetch` y `browser-lab` compilan y testean.
- [x] Estilo C++17 sin avisos y Node ESM sin dependencias innecesarias.
- [x] README por lab y marca de agua de proyecto fan no oficial.

## v0.2 · Nodos (hecho)

- [x] Monorepo `nodes` con `core`, launcher y herramientas.
- [x] CLI `aqua` con `list`, `doctor`, `graph`, `forge`, `serve`, `play`.
- [x] Modo admin real con auditoría y bloqueo exclusivo.
- [x] Tests de todos los nodos.

## v0.3 · Web y marca (hecho)

- [x] Sitio estático accesible y sin dependencias.
- [x] Kit de marca, banners, emblema y ZIP descargable.
- [x] Publicación en GitHub Pages con `publish.sh`.

## v0.4 · Proyecto que puede crecer (en curso)

- [x] Licencia MIT + licencia de marca + aviso fan integrado.
- [x] `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` y `make bootstrap`.
- [x] CI de C++, Node y calidad, plantillas de issue y PR.
- [x] Roadmap, changelog, devlog y tareas good first issue.
- [ ] Primer release etiquetado con changelog.
- [ ] Discusiones de GitHub activadas y primer devlog publicado.
- [x] GIF de Aqua Drift grabado con `make record-gif` y modo demo reproducible.

## v0.5 · Más juego, más realismo (siguiente)

- [ ] Modo demo reproducible de Aqua Drift (sin input manual).
- [ ] Captura automática de frames para GIFs y CI visual.
- [ ] Ajustes de accesibilidad: remapeo, escala de HUD, reduce motion.
- [ ] Perfiles de dificultad y récords por perfil.
- [ ] Sonido procedural opcional (sin assets externos).

## v1.0 · Estable

- [ ] Instalador de usuario para Linux (`make install-user`).
- [ ] Paquetes de release para Linux y Windows.
- [ ] Documentación de arquitectura de los labs y nodos.
- [ ] Cobertura de tests documentada y estable.
- [ ] Guía de contribución traducida al inglés.

## Cómo proponer cambios

Abre un issue con la plantilla de funcionalidad. Si el cambio entra en el
roadmap, se añade aquí y se etiqueta con un milestone. Las tareas pequeñas y
bien delimitadas están en [`docs/GOOD-FIRST-ISSUES.md`](docs/GOOD-FIRST-ISSUES.md).
