**Idiomas / Languages / Langues:** [Español](README.md) · [English](README.en.md) · [Français](README.fr.md)

---
# Aqua Campanis

[![CI](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml/badge.svg)](https://github.com/aquea-marin/aqua-campanis/actions/workflows/ci.yml)
[![Licence : MIT](https://img.shields.io/badge/code-MIT-2FE0CF.svg)](LICENSE)
[![Statut : alpha](https://img.shields.io/badge/statut-alpha-FFC96B.svg)](ROADMAP.md)

Identité visuelle et laboratoire de projets d'**Aqua Campanis**, un projet fan
non officiel inspiré d'*Oshi no Ko* : étoile à six branches, mer et typographie Fira Sans.

![Bannière Aqua Campanis](brand/png/banner-1600x500.png)

**Web :** <https://aquea-marin.github.io/aqua-campanis/> ·
**Roadmap :** [`ROADMAP.md`](ROADMAP.md) ·
**Devlog :** [`docs/DEVLOG.md`](docs/DEVLOG.md) ·
**Contribuer :** [`CONTRIBUTING.md`](CONTRIBUTING.md)

> **Démo en direct :** le site inclut un [générateur de sceaux Forge](https://aquea-marin.github.io/aqua-campanis/#demo) qui fonctionne dans le navigateur, sans rien installer.



## Jeux (Zombies Chapuza Saga) — téléchargement / code (BÊTA)

> **BÊTA** : prototypes jouables. Ils peuvent contenir des bugs.

**Dépôt (tout-en-un, recommandé) :** https://github.com/aquea-marin/zombies-chapuza-saga
```bash
git clone https://github.com/aquea-marin/zombies-chapuza-saga.git
cd zombies-chapuza-saga
./install.sh        # vérifie les prérequis ; s'il manque quelque chose demande : « Les installer ? [Y/n] »
./jugar.sh
```

Pack prêt à télécharger (6 jeux, Linux x86_64) depuis `assets/juegos/` :
- [ZIP portable](assets/juegos/zombie-chapuza-juegos-linux-x86_64.zip)
- [DEB (Debian/Ubuntu)](assets/juegos/zombie-chapuza-saga_0.1.0_amd64.deb)

Inclut : Zombie Chapuza 1, 2 Super Nuit, 3 Fourgonnette, 4 Toit, 5 Laboratoire, 6 Dernier Arrêt.

### Installation / prérequis (jeux)
Prérequis de base : `g++` (C++20), `make`, `pkg-config`, `raylib`.
L'installateur (`./install.sh`) détecte ce qui manque et demande avant d'installer.

Manuel :
```bash
# Arch / Manjaro
sudo pacman -S --needed base-devel pkgconf raylib
# Debian / Ubuntu
sudo apt-get install -y build-essential pkg-config libraylib-dev
# Fedora
sudo dnf install -y gcc-c++ make pkgconf-pkg-config raylib-devel
```

### Contrôles
`WASD` se déplacer · Souris viser · Clic tirer · `R` recharger · `G` grenade · `ESC` quitter/pause.

### Captures (gameplay uniquement)
| | | |
|---|---|---|
| ![1](assets/juegos/zombie-chapuza.gif) | ![3](assets/juegos/zombie-chapuza-3-furgoneta.gif) | ![4](assets/juegos/zombie-chapuza-4-techo.gif) |


## Nouveaux labs (au-delà du terminal/jeux)

- `labs/aqua-focus/` — web statique Pomodoro (productivité/étude) avec l'esthétique Aqua.
- `labs/aqua-breathe/` — exercice de respiration guidé (bien-être), 100 % local.

Ouvrez les fichiers HTML ou utilisez `make serve` et visitez `/labs/aqua-focus/` ou `/labs/aqua-breathe/`.

## Installer (cloner et c'est prêt)
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
./install.sh
```
Prérequis de base : `git make g++ python3 node npm` (+ `raylib` optionnel pour aqua-drift).  
S'il manque quelque chose : `Te faltó X cosas. ¿Te las instalo? [Y/n]` (détecte pacman/apt/dnf).

## Cloner (manuel)
```bash
git clone https://github.com/aquea-marin/aqua-campanis.git
cd aqua-campanis
```
## Ce qu'il y a ici

*(voir l'arborescence dans la version espagnole/anglaise ; la structure des dossiers est identique)*

## Démarrer

Prérequis : g++, make, python3, Node.js 20+ et raylib. Vérifiez-les avec
`make doctor`. Ensuite, tout en une commande :

```bash
make bootstrap      # deps + build + format + tests
make link           # met la commande aqua dans le PATH utilisateur
make run            # Aqua Drift
make serve          # web sur http://localhost:8080
```

Avec `make link`, la CLI fonctionne depuis n'importe quel dossier :

```bash
aqua list
aqua doctor
aqua forge "aqua campanis"
```

`make setup` installe les dépendances et compile sans lancer les tests ; `make bootstrap`
ajoute le formatage et les tests. `make` sans arguments affiche l'aide.

## Pourquoi ça existe

Je voulais mon propre laboratoire : petit, joli et réel. Je mélange C++17 (pour
comprendre la mémoire, le temps et le rendu), raylib (jeux sans moteur lourd),
Node (outils rapides) et une esthétique marine inspirée d'*Oshi no Ko*,
mais sans utiliser d'art officiel.

Ce n'est pas une collection d'exercices isolés : c'est un écosystème avec une identité.

## Statut

- **v0.4 en cours :** licences, onboarding, CI, roadmap et couche sociale.
- Labs et nœuds fonctionnels, avec tests et CI sur trois fronts.
- Suite : première release taguée, Discussions et un GIF joué à la main.

## Marque / Avertissement

> **Projet fan non officiel.** Inspiré d'*Oshi no Ko* ; n'utilise aucun personnage,
logo ni art officiel. Voir [`NOTICE.md`](NOTICE.md).

- **Code :** licence [MIT](LICENSE).
- **Nom, emblème et bannières :** réservés, voir [`LICENSE-BRAND.md`](LICENSE-BRAND.md).

Pour les détails complets (nœuds, CLI, médias, architecture), consultez la version [English](README.en.md) ou [Español](README.md).
