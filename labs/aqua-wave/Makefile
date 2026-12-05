CXX      ?= g++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -Wpedantic
LDFLAGS  ?=
TARGET   := bin/aqua-wave
SRC      := src/main.cpp

all: $(TARGET)

$(TARGET): $(SRC)
	@mkdir -p bin
	$(CXX) $(CXXFLAGS) -pthread $(SRC) -o $(TARGET) $(LDFLAGS)

run: $(TARGET)
	./$(TARGET)

test: $(TARGET)
	./$(TARGET) --frames 3 --no-color --fps 120 > out.tmp
	@python3 -c "import pathlib; data = pathlib.Path('out.tmp').read_bytes(); assert b'\x1b' not in data, 'ANSI inesperado con --no-color'; print(f'smoke test OK · {len(data)} bytes sin ANSI')"
	@rm -f out.tmp

clean:
	rm -rf bin build

.PHONY: all run test clean
