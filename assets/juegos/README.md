# Juegos Zombie Chapuza (pack)

> **BETA**: prototipos jugables en desarrollo. Pueden tener bugs.

Pack con los 6 juegos de la saga **Zombie Chapuza** (Aqua Campanis).  
Incluye binarios Linux x86_64 + instrucciones.

## Descarga (todo en uno)

- **ZIP (portable):** [`zombie-chapuza-juegos-linux-x86_64.zip`](zombie-chapuza-juegos-linux-x86_64.zip)
- **DEB (Debian/Ubuntu):** [`zombie-chapuza-juegos_1.0.0_amd64.deb`](zombie-chapuza-juegos_1.0.0_amd64.deb)

## Instalación / uso

### Opción A — ZIP (recomendado, portable)
```bash
unzip zombie-chapuza-juegos-linux-x86_64.zip
cd zombie-chapuza-juegos
./JUGAR.sh
```
O ejecuta un juego directo:
```bash
cd zombie-chapuza-2-noche-super
./zombie-chapuza-2-noche-super
```

### Opción B — DEB
```bash
sudo dpkg -i zombie-chapuza-juegos_1.0.0_amd64.deb
sudo apt-get -f install   # si faltan dependencias
zombie-chapuza-pack
```

### Requisitos
- Linux x86_64
- OpenGL + raylib runtime (`libraylib` / `libgl1`). En Manjaro/Arch: `sudo pacman -S raylib`.

## Controles (comunes)

| Acción | Tecla |
|---|---|
| Mover | `WASD` / flechas |
| Apuntar | Mouse |
| Disparar | Click izquierdo |
| Recargar | `R` |
| Granada | `G` (cuando aplique) |
| Pausa / salir | `ESC` |

> Cada juego puede tener mecánicas extra (ver su README).

## Capturas / GIFs

### 1) Zombie Chapuza (original)
![Zombie Chapuza](zombie-chapuza.gif)

### 2) Noche Súper
![Noche Super](zombie-chapuza-2-noche-super.gif)

### 3) Furgoneta
![Furgoneta](zombie-chapuza-3-furgoneta.gif)

### 4) Techo
![Techo](zombie-chapuza-4-techo.gif)

### 5) Laboratorio
![Laboratorio](zombie-chapuza-5-laboratorio.gif)

### 6) Última Parada
![Ultima Parada](zombie-chapuza-6-ultima-parada.gif)

## Código fuente

- https://github.com/aquea-marin/zombie-chapuza
- https://github.com/aquea-marin/zombie-chapuza-2-noche-super
- https://github.com/aquea-marin/zombie-chapuza-3-furgoneta
- https://github.com/aquea-marin/zombie-chapuza-4-techo
- https://github.com/aquea-marin/zombie-chapuza-5-laboratorio
- https://github.com/aquea-marin/zombie-chapuza-6-ultima-parada
