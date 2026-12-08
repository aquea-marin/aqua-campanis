# raylib: usa el de ~/.local/opt si existe; si no, el del sistema vía pkg-config.
# Esto mantiene el build portátil entre el equipo viejo (raylib local) y este.
RAYLIB ?= $(HOME)/.local/opt/raylib
SDL2   ?= $(HOME)/.local/opt/sdl2

ifeq ($(wildcard $(RAYLIB)/include/raylib.h),)
  RAYLIB_CFLAGS := $(shell pkg-config --cflags raylib 2>/dev/null)
  RAYLIB_LIBS   := $(shell pkg-config --libs raylib 2>/dev/null || echo -lraylib)
  RAYLIB_FOUND  := $(shell pkg-config --exists raylib 2>/dev/null && echo yes)
else
  RAYLIB_CFLAGS := -isystem $(RAYLIB)/include
  RAYLIB_LIBS   := -L$(RAYLIB)/lib -lraylib
  RAYLIB_FOUND  := yes
  ifneq ($(wildcard $(SDL2)/lib/libSDL2*),)
    # raylib compilada con backend SDL (equipo viejo con SDL2 local).
    RAYLIB_LIBS += -L$(SDL2)/lib -lSDL2
  else
    # raylib compilada con GLFW: enlaza GL y X11 del sistema.
    RAYLIB_LIBS += $(shell pkg-config --libs gl x11 2>/dev/null || echo -lGL -lX11)
  endif
endif

CXX      ?= g++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -Wpedantic
LDFLAGS  ?=
LDLIBS   ?= $(RAYLIB_LIBS) -lm -lpthread -ldl -lrt
TARGET := bin/aqua-drift

all: $(TARGET)

$(TARGET): src/main.cpp
	@mkdir -p bin
	@if [ -z "$(RAYLIB_FOUND)" ]; then \
		echo "No encuentro raylib. Instálala con el gestor de paquetes"; \
		echo "(p. ej. 'sudo pacman -S raylib' o 'sudo apt install libraylib-dev')"; \
		echo "o indícala con: make RAYLIB=/ruta/a/raylib"; \
		exit 1; \
	fi
	$(CXX) $(CXXFLAGS) $(RAYLIB_CFLAGS) $< -o $@ $(LDFLAGS) $(LDLIBS)

run: $(TARGET)
	./$(TARGET)

smoke: $(TARGET)
	@mkdir -p out
	@if command -v timeout >/dev/null 2>&1; then \
		timeout 60 env -u WAYLAND_DISPLAY ./$(TARGET) --smoke; \
	else \
		env -u WAYLAND_DISPLAY ./$(TARGET) --smoke; \
	fi
	@cp -f bin/out/smoke.png out/smoke.png
	@test -s out/smoke.png && echo "smoke OK: out/smoke.png"

test: smoke

clean:
	rm -rf bin build out

.PHONY: all run smoke test clean
