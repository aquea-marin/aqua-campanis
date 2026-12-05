# Sentinel

Auditoría de seguridad **de solo lectura** para el sistema. Es el único nodo
`admin`: comprueba `euid === 0`, abre el bloqueo exclusivo y escribe en el
registro antes y después de la auditoría.

```bash
sudo -E node nodes/launcher/bin/aqua.js sentinel
sudo -E node nodes/launcher/bin/aqua.js sentinel --verbose
sudo -E node nodes/launcher/bin/aqua.js sentinel --json
```

Si lo ejecutas sin root:

- se registra un intento `denied` en la auditoría;
- sale con código **77**;
- no se ejecuta ninguna comprobación.

## Qué revisa

| Check | Qué busca |
|---|---|
| `root-accounts` | Cuentas con UID 0 además de root |
| `sudoers` | Reglas `NOPASSWD` |
| `ssh` | `PermitRootLogin` y `PasswordAuthentication` |
| `ports` | Sockets públicos y puertos sensibles |
| `path` | Directorios del PATH escribibles por cualquiera |
| `temp` | `/tmp`, `/var/tmp`, `/dev/shm` sin sticky bit |
| `firewall` | Estado de `ufw` |
| `audit-file` | Permisos del propio registro |

La puntuación parte de 100; cada aviso resta 12 y cada crítico 30. Sale con
código 1 si hay algún hallazgo crítico.

## Seguridad

- No modifica nada del sistema.
- No lee `/etc/shadow` ni claves.
- `PATH`, `stat`, `readFile` y `exec` son inyectables para tests.
- El bloqueo impide dos auditorías admin simultáneas.

## Tests

```bash
npm test
```
