cmake_minimum_required(VERSION 3.16)
project(aqua_wave LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(aqua-wave src/main.cpp)
target_compile_options(aqua-wave PRIVATE -Wall -Wextra -Wpedantic)
set_target_properties(aqua-wave PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin")

find_package(Threads REQUIRED)
target_link_libraries(aqua-wave PRIVATE Threads::Threads)

enable_testing()
add_test(NAME smoke COMMAND aqua-wave --frames 3 --no-color)
