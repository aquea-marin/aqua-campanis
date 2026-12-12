#!/usr/bin/env bash
set -u
# Instalador/setup de Aqua Campanis (BETA-friendly)

RED=$'\033[1;31m'; GRN=$'\033[1;32m'; YEL=$'\033[1;33m'; CYA=$'\033[1;36m'; RST=$'\033[0m'
ok(){ echo "${GRN}[ok]${RST} $*"; }
warn(){ echo "${YEL}[!]${RST} $*"; }
bad(){ echo "${RED}[x]${RST} $*"; }
info(){ echo "${CYA}[*]${RST} $*"; }
have(){ command -v "$1" >/dev/null 2>&1; }

detect_pm() {
  if have pacman; then echo pacman; return; fi
  if have apt-get; then echo apt; return; fi
  if have dnf; then echo dnf; return; fi
  echo unknown
}

missing=()
have git || missing+=("git")
have make || missing+=("make")
have g++ || missing+=("g++")
have python3 || missing+=("python3")
have node || missing+=("nodejs")
have npm || missing+=("npm")
# raylib optional but recommended for aqua-drift
raylib_ok=0
if have pkg-config && pkg-config --exists raylib 2>/dev/null; then raylib_ok=1; fi
[ $raylib_ok -eq 1 ] || missing+=("raylib(opcional)")

echo "${CYA}== Aqua Campanis setup ==${RST}"
echo "Requisitos básicos: git make g++ python3 node npm (raylib opcional para aqua-drift)"
echo

# split required vs optional
required=()
optional=()
for m in "${missing[@]}"; do
  if [[ "$m" == *"(opcional)"* ]]; then optional+=("$m"); else required+=("$m"); fi
done

install_pkgs() {
  local pm="$1"; shift
  local pkgs=("$@")
  case "$pm" in
    pacman) sudo pacman -S --needed "${pkgs[@]}" ;;
    apt) sudo apt-get update && sudo apt-get install -y "${pkgs[@]}" ;;
    dnf) sudo dnf install -y "${pkgs[@]}" ;;
    *) bad "No detecté gestor de paquetes. Instala manualmente: ${pkgs[*]}"; return 1 ;;
  esac
}

if [ ${#required[@]} -gt 0 ]; then
  bad "Te faltan ${#required[@]} cosas: ${required[*]}"
  read -rp "Te faltó ${required[*]}. ¿Te las instalo? [Y/n]: " ans
  ans=${ans:-Y}
  case "$ans" in
    y|Y|s|S|si|SI)
      pm=$(detect_pm)
      info "Gestor detectado: $pm"
      pkgs=()
      for m in "${required[@]}"; do
        case "$m" in
          git) pkgs+=(git) ;;
          make) if [ "$pm" = "apt" ]; then pkgs+=(build-essential); else pkgs+=(make); fi ;;
          g++) if [ "$pm" = "pacman" ]; then pkgs+=(base-devel); elif [ "$pm" = "dnf" ]; then pkgs+=(gcc-c++); else pkgs+=(g++); fi ;;
          python3) pkgs+=(python3) ;;
          nodejs) if [ "$pm" = "pacman" ]; then pkgs+=(nodejs); elif [ "$pm" = "apt" ]; then pkgs+=(nodejs); else pkgs+=(nodejs); fi ;;
          npm) if [ "$pm" = "pacman" ]; then pkgs+=(npm); elif [ "$pm" = "apt" ]; then pkgs+=(npm); else pkgs+=(npm); fi ;;
        esac
      done
      # dedupe
      mapfile -t pkgs < <(printf "%s\n" "${pkgs[@]}" | awk '!seen[$0]++')
      install_pkgs "$pm" "${pkgs[@]}" || exit 1
      ;;
    *) warn "Ok. Instala manualmente: ${required[*]}"; exit 1 ;;
  esac
else
  ok "Requisitos básicos presentes."
fi

if [ ${#optional[@]} -gt 0 ]; then
  warn "Opcional faltante: ${optional[*]} (necesario para aqua-drift / labs C++)"
  read -rp "¿Instalo raylib ahora? [Y/n]: " ans
  ans=${ans:-Y}
  case "$ans" in
    y|Y|s|S|si|SI)
      pm=$(detect_pm)
      case "$pm" in
        pacman) sudo pacman -S --needed raylib pkgconf ;;
        apt) sudo apt-get update && sudo apt-get install -y libraylib-dev pkg-config ;;
        dnf) sudo dnf install -y raylib-devel pkgconf-pkg-config ;;
        *) warn "Instala raylib manualmente para tu distro." ;;
      esac
      ;;
    *) warn "Saltando raylib (aqua-drift puede no compilar)." ;;
  esac
fi

echo
info "Instalando deps y compilando (make setup)..."
if make setup; then
  ok "Listo. Prueba: make serve   (web)  |  make run (aqua-drift)  |  make test"
else
  warn "Setup terminó con errores. Revisa lo que faltó arriba."
  exit 1
fi
