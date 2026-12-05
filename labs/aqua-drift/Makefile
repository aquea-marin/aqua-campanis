RAYLIB ?= $(HOME)/.local/opt/raylib
SDL2   ?= $(HOME)/.local/opt/sdl2
CXX    ?= g++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -Wpedantic -I$(RAYLIB)/include
LDFLAGS  ?= -L$(RAYLIB)/lib -L$(SDL2)/lib
LDLIBS   ?= -lraylib -lSDL2 -lm -lpthread -ldl
TARGET := bin/aqua-drift

all: $(TARGET)

$(TARGET): src/main.cpp
	@mkdir -p bin
	$(CXX) $(CXXFLAGS) $< -o $@ $(LDFLAGS) $(LDLIBS)

run: $(TARGET)
	./$(TARGET)

smoke: $(TARGET)
	@mkdir -p out
	./$(TARGET) --smoke
	@cp -f bin/out/smoke.png out/smoke.png
	@test -s out/smoke.png && echo "smoke OK: out/smoke.png"

test: smoke

clean:
	rm -rf bin build out

.PHONY: all run smoke test clean
