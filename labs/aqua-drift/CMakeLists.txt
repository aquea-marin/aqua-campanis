cmake_minimum_required(VERSION 3.16)
project(aqua_drift LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# raylib: primero el local de ~/.local/opt (PLATFORM=SDL); si no está,
# find_package lo busca en las rutas del sistema (p. ej. /usr).
list(APPEND CMAKE_PREFIX_PATH "$ENV{HOME}/.local/opt/raylib" "$ENV{HOME}/.local/opt/sdl2")
find_package(raylib 5.5 REQUIRED)

add_executable(aqua-drift src/main.cpp)
target_compile_options(aqua-drift PRIVATE -Wall -Wextra -Wpedantic)
target_link_libraries(aqua-drift PRIVATE raylib)
set_target_properties(aqua-drift PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin")
