# Aqua Campanis · puerta de entrada única
#
#   make            ayuda
#   make bootstrap  deps + build + lint + tests (primera vez)
#   make build      compila los labs nativos
#   make test       ejecuta todos los tests
#   make check      lint + tests (lo mismo que CI)
#   make run        lanza Aqua Drift
#   make serve      sirve la web en local
#
# Cada lab conserva su propio Makefile: estos targets solo los orquestan.

SHELL := /usr/bin/env bash
.DEFAULT_GOAL := help

NODE ?= node
NPM ?= npm
CLANG_FORMAT ?= clang-format
JOBS ?= $(shell nproc 2>/dev/null || echo 2)

CXX_SOURCES := $(shell find labs -type f \( -name '*.cpp' -o -name '*.h' -o -name '*.hpp' \) \
	-not -path '*/build/*' -not -path '*/bin/*' 2>/dev/null)
JS_SOURCES := $(shell find nodes labs -type f \( -name '*.js' -o -name '*.mjs' \) \
	-not -path '*/node_modules/*' -not -path '*/out/*' 2>/dev/null)
SH_SOURCES := $(shell find . -type f -name '*.sh' \
	-not -path './.git/*' -not -path '*/node_modules/*' 2>/dev/null)

.PHONY: help bootstrap setup setup-node link unlink build build-wave build-drift test test-wave test-drift \
	test-fetch test-nodes test-browser test-web lint format format-check lint-js lint-sh \
	lint-links check run serve doctor record-gif record-cli seed-github clean

help:
	@printf '\nAqua Campanis · laboratorio\n\n'
	@printf '  make bootstrap   primera puesta en marcha (deps + build + check)\n'
	@printf '  make setup       instala dependencias de Node y compila los labs\n'
	@printf '  make link        enlaza el comando aqua en el PATH del usuario\n'
	@printf '  make unlink      deshace make link\n'
	@printf '  make build       compila aqua-wave y aqua-drift\n'
	@printf '  make test        tests de todos los labs y nodos\n'
	@printf '  make check       formato + sintaxis + tests (igual que CI)\n'
	@printf '  make run         lanza Aqua Drift\n'
	@printf '  make serve       web local en http://localhost:8080\n'
	@printf '  make format      aplica clang-format al C++\n'
	@printf '  make doctor      comprueba el entorno\n'
	@printf '  make record-gif  graba una demo de Aqua Drift en GIF\n'
	@printf '  make record-cli  graba la CLI aqua con VHS (necesita vhs)\n'
	@printf '  make seed-github crea labels/milestones/issues (dry-run)\n'
	@printf '  make clean       borra artefactos de build\n\n'

bootstrap: setup check
	@printf '\nListo. Ejecuta: make run · make serve · make test\n\n'

setup: setup-node build
	@printf '\nEntorno listo. Opcional: make link · make run · make serve\n\n'

setup-node:
	@if [ -f nodes/package-lock.json ]; then \
		printf 'Instalando nodos...\n'; \
		cd nodes && $(NPM) ci; \
	else \
		printf 'Instalando nodos...\n'; \
		cd nodes && $(NPM) install; \
	fi
	@printf 'Dependencias listas. Playwright es opcional: cd labs/browser-lab && npm ci && npm run browsers\n'

link:
	@test -d nodes/node_modules || { printf 'link: ejecuta antes "make setup".\n'; exit 1; }
	@printf 'Enlazando el comando aqua...\n'
	@cd nodes && $(NPM) link
	@PREFIX=$$($(NPM) config get prefix); \
	if [ ! -x "$$PREFIX/bin/aqua" ]; then \
		printf 'link: npm no creó %s/bin/aqua.\n' "$$PREFIX" >&2; exit 1; \
	fi; \
	mkdir -p "$$HOME/.local/bin"; \
	ln -sfn "$$PREFIX/bin/aqua" "$$HOME/.local/bin/aqua"; \
	printf 'aqua -> %s\n' "$$HOME/.local/bin/aqua"; \
	case ":$$PATH:" in \
		*":$$HOME/.local/bin:"*) ;; \
		*) printf 'Aviso: ~/.local/bin no está en PATH.\n' ;; \
	esac
	@aqua version 2>/dev/null || true

unlink:
	@cd nodes && $(NPM) unlink -g aqua-campanis-nodes >/dev/null 2>&1 || true
	@rm -f "$$HOME/.local/bin/aqua"
	@printf 'aqua desenlazado.\n'

build: build-wave build-drift

build-wave:
	@$(MAKE) -C labs/aqua-wave

build-drift:
	@$(MAKE) -C labs/aqua-drift

test: test-wave test-drift test-fetch test-nodes test-browser test-web
	@printf '\nTodos los tests han pasado.\n'

test-wave: build-wave
	@$(MAKE) -C labs/aqua-wave test

test-drift: build-drift
	@if [ -n "$${DISPLAY:-}$${WAYLAND_DISPLAY:-}" ]; then \
		$(MAKE) -C labs/aqua-drift test; \
	elif command -v xvfb-run >/dev/null 2>&1; then \
		xvfb-run -a $(MAKE) -C labs/aqua-drift test; \
	else \
		printf 'test-drift: no hay pantalla ni xvfb-run.\n'; \
		printf '  Instala xvfb o ejecuta en una sesión gráfica.\n'; \
		exit 1; \
	fi

test-fetch:
	@cd labs/aqua-fetch && $(NPM) test

test-nodes:
	@test -d nodes/node_modules || { printf 'test-nodes: ejecuta antes "make setup".\n'; exit 1; }
	@cd nodes && $(NPM) test

test-browser:
	@$(NODE) --check labs/browser-lab/demo.mjs
	@printf 'browser-lab: sintaxis OK (el demo real necesita Playwright)\n'

test-web:
	@./web/check.sh

lint: format-check lint-js lint-sh lint-links
	@printf '\nLint OK.\n'

format:
	@if [ -z "$(CXX_SOURCES)" ]; then printf 'No hay fuentes C++.\n'; exit 0; fi
	@$(CLANG_FORMAT) -i $(CXX_SOURCES)
	@printf 'C++ formateado con clang-format.\n'

format-check:
	@if [ -z "$(CXX_SOURCES)" ]; then printf 'No hay fuentes C++.\n'; exit 0; fi
	@command -v $(CLANG_FORMAT) >/dev/null 2>&1 || { \
		printf 'format-check: falta clang-format (make format).\n'; exit 1; }
	@$(CLANG_FORMAT) --dry-run --Werror $(CXX_SOURCES)
	@printf 'Formato C++ OK.\n'

lint-js:
	@if [ -z "$(JS_SOURCES)" ]; then printf 'No hay fuentes JS.\n'; exit 0; fi
	@printf 'Comprobando sintaxis de %s archivos JS...\n' "$(words $(JS_SOURCES))"
	@printf '%s\n' $(JS_SOURCES) | xargs -r -n1 $(NODE) --check
	@printf 'Sintaxis JS OK.\n'

lint-sh:
	@if [ -z "$(SH_SOURCES)" ]; then printf 'No hay scripts shell.\n'; exit 0; fi
	@printf 'Comprobando sintaxis de %s scripts shell...\n' "$(words $(SH_SOURCES))"
	@printf '%s\n' $(SH_SOURCES) | xargs -r -n1 bash -n
	@printf 'Sintaxis shell OK.\n'

lint-links:
	@python3 scripts/check-links.py

check: lint test
	@printf '\nCheck completo.\n'

seed-github:
	@./scripts/seed-github.sh $(if $(APPLY),--apply,)

run: build-drift
	@cd labs/aqua-drift && ./bin/aqua-drift

serve:
	@./web/serve.sh

doctor:
	@./scripts/doctor.sh

record-gif:
	@./scripts/record-gif.sh

record-cli:
	@command -v vhs >/dev/null 2>&1 || { \
		printf 'Falta vhs. Instálalo con: sudo pacman -S --needed vhs\n' >&2; \
		exit 1; }
	@command -v ffmpeg >/dev/null 2>&1 || { \
		printf 'Falta ffmpeg. Instálalo con: sudo pacman -S --needed ffmpeg\n' >&2; \
		exit 1; }
	@command -v aqua >/dev/null 2>&1 || { \
		printf 'Falta aqua en PATH. Ejecuta antes: make link\n' >&2; \
		exit 1; }
	@vhs docs/media/aqua-cli.tape
	@ffmpeg -y -v error -i docs/media/aqua-cli.mp4 \
		-vf "fps=10,split[s0][s1];[s0]palettegen=max_colors=192:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" \
		-loop 0 docs/media/aqua-cli.gif
	@rm -f docs/media/aqua-cli.mp4
	@printf 'GIF: docs/media/aqua-cli.gif\n'

clean:
	@$(MAKE) -C labs/aqua-wave clean
	@$(MAKE) -C labs/aqua-drift clean
	@printf 'Build limpio.\n'
