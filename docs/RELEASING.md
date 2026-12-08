# Publicar un release

El proyecto usa versiones `0.MINOR.PARCHE`. Un release es una etiqueta de Git
con changelog, binarios o instrucciones de build y notas claras. No hace falta
publicar cada semana; sí que cada release se pueda reproducir.

## Antes de etiquetar

- [ ] `make bootstrap` pasa en limpio.
- [ ] `make check` en verde.
- [ ] `CHANGELOG.md` tiene la versión y la fecha, sin `[Unreleased]` pendiente.
- [ ] `ROADMAP.md` refleja lo completado.
- [ ] La web sigue pasando `./web/check.sh`.
- [ ] No hay secretos ni archivos locales en `git status`.

## Versionar

```bash
# 1. Actualiza CHANGELOG.md y la versión si aplica.
git add CHANGELOG.md ROADMAP.md
git commit -m "chore: prepara la versión 0.4.0"

# 2. Etiqueta anotada.
git tag -a v0.4.0 -m "Aqua Campanis 0.4.0"

# 3. Publica (solo cuando el remoto esté configurado).
git push origin master --tags
```

## Notas del release

Usa el changelog como base. Incluye:

- Qué se puede hacer nuevo.
- Qué se ha corregido.
- Cómo compilar (`make bootstrap`) y cómo ejecutar (`make run`).
- Requisitos y plataformas probadas.
- Enlace al devlog y al GIF, si hay.

## Binarios (opcional)

Los labs C++ se pueden adjuntar compilados:

```bash
make clean && make build
tar -czf aqua-wave-0.4.0-linux-x86_64.tar.gz -C labs/aqua-wave bin/aqua-wave
```

Comprueba el binario en una máquina limpia o con `ldd` antes de adjuntarlo.
No adjuntes `node_modules/` ni capturas con datos personales.

## Después

- Cierra el milestone en GitHub.
- Abre el siguiente milestone con las tareas del roadmap.
- Publica una entrada corta en el devlog con enlace al release.
- Agradece las contribuciones por su nombre si las hay.
