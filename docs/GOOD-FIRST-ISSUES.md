# Good first issues

Tareas pequeñas, acotadas y verificables para empezar a contribuir. No hace
falta experiencia previa en C++ o Node; sí ganas de probar y describir lo que
ves. Cada tarea se puede convertir en un issue de GitHub con las etiquetas
`good first issue` y el área correspondiente.

Antes de empezar: `make bootstrap` y `make doctor`.

Estas tareas se pueden crear en GitHub de una vez con:

```bash
make seed-github                 # dry-run: muestra lo que haría
GITHUB_TOKEN=... make seed-github APPLY=1
```

El script crea labels, milestones y los issues con títulos estables; si ya
existen, los salta.

---

## 1. Documentar los controles de Aqua Drift con una tabla

**Archivo:** `labs/aqua-drift/README.md`
**Etiquetas:** `good first issue`, `docs`
**Hecho cuando:** hay una tabla con teclas, acción y efecto, y `make lint`
sigue en verde.

## 2. Añadir `make serve` al README de la web

**Archivo:** `web/README.md`
**Etiquetas:** `good first issue`, `docs`
**Hecho cuando:** el README explica el comando raíz y mantiene el comando
local; los enlaces pasan `./web/check.sh`.

## 3. Ejemplo mínimo de un nodo nuevo

**Archivo:** `nodes/README.md` (sección «Cómo añadir un nodo»)
**Etiquetas:** `good first issue`, `docs`, `nodes`
**Hecho cuando:** el ejemplo incluye `node.json`, estructura de carpetas y
cómo aparece en `aqua list`.

## 4. Test de humo para `web/check.sh`

**Archivo:** nuevo `web/check.test.sh` o integración en `make test-web`
**Etiquetas:** `good first issue`, `test`
**Hecho cuando:** el script falla de forma clara si falta un recurso y el test
no depende de red.

## 5. Mensaje de error útil cuando falta raylib

**Archivo:** `labs/aqua-drift/Makefile`
**Etiquetas:** `good first issue`, `build`
**Hecho cuando:** `make build` explica cómo instalar raylib en vez de fallar
con un error de enlazado críptico.

## 6. Comprobar que `make doctor` detecta Node viejo

**Archivo:** `scripts/doctor.sh`
**Etiquetas:** `good first issue`, `tooling`
**Hecho cuando:** Node < 20 produce un aviso claro y código de salida distinto
de cero, sin romper el resto de comprobaciones.

## 7. Grabar un GIF jugado a mano

**Archivo:** `docs/media/`, `README.md`
**Etiquetas:** `good first issue`, `media`
**Hecho cuando:** hay un segundo GIF de 10-15 s jugado por una persona, pesa
menos de 5 MB y el README lo enlaza junto al del modo demo.

## 8. Enlazar el changelog desde la web

**Archivo:** `web/index.html`
**Etiquetas:** `good first issue`, `web`
**Hecho cuando:** hay un enlace visible a `CHANGELOG.md` o a la página de
releases y `./web/check.sh` pasa.

## 9. Revisar que todos los README usan la marca de agua

**Archivo:** `labs/*/README.md`, `nodes/README.md`
**Etiquetas:** `good first issue`, `docs`
**Hecho cuando:** cada README termina con la marca de agua y no hay enlaces
rotos.

## 10. Añadir un badge de CI al README

**Archivo:** `README.md`
**Etiquetas:** `good first issue`, `docs`, `ci`
**Hecho cuando:** el badge apunta al workflow real y se ve en GitHub.

---

## Cómo reclamar una tarea

1. Abre un issue con la plantilla de funcionalidad y di qué tarea quieres.
2. Espera confirmación para evitar trabajo duplicado.
3. Abre un PR pequeño con la checklist completa.

Si una tarea crece, pártela. Es mejor un PR de 30 líneas que uno de 300.
