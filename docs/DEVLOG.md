# Devlog

Registro de decisiones y avances del proyecto. Entradas cortas, con enlaces a
issues, commits y medios. La idea es que alguien que llegue nuevo entienda no
solo **qué** cambió, sino **por qué**.

---

## #1 · De laboratorio a proyecto que puede crecer (2026-12-07)

**El problema.** El repositorio funcionaba, pero no estaba preparado para que
alguien de fuera pudiera contribuir: no había licencia clara, el build estaba
repartido en cuatro carpetas, no había CI, ni roadmap, ni una puerta de entrada
para tareas pequeñas.

**Lo que se hizo.**

- **Legal:** MIT para el código, licencia separada para la marca y `NOTICE.md`
  reescrito para que quede claro qué se puede reutilizar. El proyecto sigue
  siendo fan, no oficial, y la marca de agua se mantiene.
- **Onboarding:** `make bootstrap` instala dependencias, compila y ejecuta
  formato y tests. `make doctor` dice qué falta antes de empezar.
- **Calidad:** CI en tres trabajos (C++, Node y calidad). Plantillas de issue y
  PR, `.clang-format` y comprobación de sintaxis de JS y shell.
- **Trabajo visible:** `ROADMAP.md`, este devlog, `CHANGELOG.md` y una lista de
  tareas [good first issue](GOOD-FIRST-ISSUES.md).
- **Capa social:** guía de comunidad, proceso de release y un script para
  grabar GIFs de partidas reales.
- **Trabajo visible:** `scripts/seed-github.sh` crea labels, milestones e
  issues a partir de la lista de tareas, sin duplicar los que ya existen.

**Decisiones.**

- Un solo `Makefile` raíz que **orquesta** los Makefiles de cada lab, sin
  sustituirlos. Así cada carpeta sigue siendo independiente.
- El formato C++ se aplica con `clang-format` y se comprueba en CI; no se
  reformatea a mano.
- Nada de dependencias nuevas para el onboarding: `make` + Node + raylib.
- Los GIFs los renderiza el propio juego en modo demo (`--frames`); no se
  captura el escritorio ni se simulan. Así funciona también en Wayland y CI.
- La primera demo está en [`media/aqua-drift.gif`](media/aqua-drift.gif): 8 s,
  2,9 MB, 960x540 y 15 fps.

**Siguiente.** Etiquetar el primer release, activar Discussions y grabar un
segundo GIF jugado a mano.

**Pruébalo.**

```bash
make bootstrap
make run
make serve
```
