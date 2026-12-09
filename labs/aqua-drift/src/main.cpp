// Aqua Drift — mini-juego de Aqua Campanis
// C++17 + raylib · gráficos procedurales (sin assets)
#include "raylib.h"
#include "raymath.h"

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <filesystem>
#include <fstream>
#include <string>
#include <vector>

namespace {

constexpr int kWidth = 960;
constexpr int kHeight = 540;

const Color kBgTop{7, 27, 44, 255};
const Color kBgBottom{4, 18, 31, 255};
const Color kAqua{47, 224, 207, 255};
const Color kCyan{125, 249, 255, 255};
const Color kIce{234, 253, 255, 255};
const Color kSeafoam{207, 253, 255, 255};
const Color kDeep{14, 124, 134, 255};
const Color kGold{255, 201, 107, 255};
const Color kDanger{255, 107, 129, 255};

struct Bubble {
    Vector2 pos{};
    float radius = 6.0f;
    float phase = 0.0f;
    bool alive = true;
};

struct Jelly {
    Vector2 pos{};
    float radius = 22.0f;
    float phase = 0.0f;
    float speed = 70.0f;
};

struct Particle {
    Vector2 pos{};
    Vector2 vel{};
    float life = 0.0f;
    float maxLife = 1.0f;
    float radius = 2.0f;
    Color color{};
};

enum class State { Title, Playing, GameOver };

struct Game {
    State state = State::Title;
    Vector2 player{};
    Vector2 velocity{};
    float playerRadius = 14.0f;
    float invulnerable = 0.0f;
    float shake = 0.0f;
    int score = 0;
    int lives = 3;
    int best = 0;
    float spawnBubble = 0.0f;
    float spawnJelly = 2.2f;
    float elapsed = 0.0f;
    float starPhase = 0.0f;
    bool demo = false;
    std::vector<Bubble> bubbles;
    std::vector<Jelly> jellies;
    std::vector<Particle> particles;
};

float random_range(float lo, float hi) {
    return lo + (hi - lo) * (static_cast<float>(GetRandomValue(0, 10000)) / 10000.0f);
}

void draw_star(Vector2 center, float outer, float inner, int points, float rotation, Color color) {
    if (points < 3)
        return;
    const int count = points * 2;
    std::vector<Vector2> vertices(static_cast<size_t>(count));
    for (int i = 0; i < count; ++i) {
        const float angle = rotation + (static_cast<float>(i) * PI / points);
        const float radius = (i % 2 == 0) ? outer : inner;
        vertices[static_cast<size_t>(i)] = {
            center.x + std::cos(angle) * radius,
            center.y + std::sin(angle) * radius,
        };
    }
    // DrawTriangleFan usa el primer vértice como centro: hay que construir los
    // triángulos desde el centro real, no desde el perímetro.
    for (int i = 0; i < count; ++i) {
        DrawTriangle(center, vertices[static_cast<size_t>(i)],
                     vertices[static_cast<size_t>((i + 1) % count)], color);
    }
}

void draw_centered(const char* text, float y, int size, Color color) {
    const int x = static_cast<int>((static_cast<float>(kWidth) - MeasureText(text, size)) * 0.5f);
    DrawText(text, x, static_cast<int>(y), size, color);
}

void draw_waves(float time, Color color, float amplitude, float baseY, float speed, float gap) {
    for (int layer = 0; layer < 4; ++layer) {
        const float offset = layer * 18.0f;
        const float phase = time * speed + layer * 0.7f;
        const Color tone = Fade(color, 0.10f - layer * 0.018f);
        Vector2 prev{0.0f, baseY + offset};
        for (int x = 8; x <= kWidth; x += 8) {
            const float y = baseY + offset + std::sin(x * 0.012f + phase) * amplitude +
                            std::sin(x * 0.031f - phase * 1.7f) * amplitude * 0.4f;
            const Vector2 next{static_cast<float>(x), y};
            DrawLineEx(prev, next, 2.0f, tone);
            prev = next;
        }
        (void)gap;
    }
}

void add_burst(Game& game, Vector2 at, Color color, int count) {
    for (int i = 0; i < count; ++i) {
        Particle p;
        p.pos = at;
        const float angle = random_range(0.0f, 2.0f * PI);
        const float speed = random_range(40.0f, 180.0f);
        p.vel = {std::cos(angle) * speed, std::sin(angle) * speed};
        p.maxLife = random_range(0.35f, 0.8f);
        p.life = p.maxLife;
        p.radius = random_range(1.5f, 3.5f);
        p.color = color;
        game.particles.push_back(p);
    }
}

void reset(Game& game, bool keep_best) {
    const int best = keep_best ? game.best : 0;
    const bool demo = game.demo;
    game = Game{};
    game.demo = demo;
    game.best = best;
    game.player = {kWidth * 0.5f, kHeight * 0.6f};
    game.state = State::Playing;
}

std::filesystem::path best_path() {
    return std::filesystem::path(GetApplicationDirectory()) / "aqua-drift.best";
}

void load_best(Game& game) {
    std::ifstream in(best_path());
    int value = 0;
    if (in >> value && value > 0)
        game.best = value;
}

void save_best(const Game& game) {
    if (game.best <= 0)
        return; // no crear un récord vacío
    std::ofstream out(best_path(), std::ios::trunc);
    if (out)
        out << game.best << '\n';
}

void sync_best(Game& game) {
    if (game.score > game.best)
        game.best = game.score;
}

void clear_round(Game& game) {
    game.bubbles.clear();
    game.jellies.clear();
    game.particles.clear();
}

// Piloto automático del modo demo: persigue la burbuja más cercana y esquiva
// las medusas. Sirve para grabar partidas reproducibles sin tocar el teclado.
Vector2 demo_input(const Game& game) {
    Vector2 accel{0.0f, 0.0f};

    const Bubble* target = nullptr;
    float nearest = 1.0e9f;
    for (const auto& b : game.bubbles) {
        if (!b.alive)
            continue;
        const float distance = Vector2Distance(b.pos, game.player);
        if (distance < nearest) {
            nearest = distance;
            target = &b;
        }
    }
    if (target != nullptr) {
        const Vector2 toTarget = Vector2Subtract(target->pos, game.player);
        if (Vector2Length(toTarget) > 0.001f)
            accel = Vector2Normalize(toTarget);
    }

    for (const auto& j : game.jellies) {
        const Vector2 away = Vector2Subtract(game.player, j.pos);
        const float distance = Vector2Length(away);
        const float danger = j.radius + game.playerRadius + 110.0f;
        if (distance > 0.001f && distance < danger) {
            const float weight = (danger - distance) / danger * 2.8f;
            accel = Vector2Add(accel, Vector2Scale(Vector2Normalize(away), weight));
        }
    }

    const float margin = 70.0f;
    if (game.player.x < margin)
        accel.x += (margin - game.player.x) / margin;
    if (game.player.x > kWidth - margin)
        accel.x -= (game.player.x - (kWidth - margin)) / margin;
    if (game.player.y < margin)
        accel.y += (margin - game.player.y) / margin;
    if (game.player.y > kHeight - margin)
        accel.y -= (game.player.y - (kHeight - margin)) / margin;

    if (Vector2Length(accel) > 1.0f)
        accel = Vector2Normalize(accel);
    return accel;
}

void update(Game& game, float dt) {
    game.starPhase += dt;
    game.shake = std::fmax(0.0f, game.shake - dt * 3.0f);

    if (game.state == State::Title) {
        if (game.demo || IsKeyPressed(KEY_ENTER) || IsKeyPressed(KEY_SPACE))
            reset(game, true);
        return;
    }

    if (game.state == State::GameOver) {
        if (game.demo || IsKeyPressed(KEY_ENTER) || IsKeyPressed(KEY_SPACE))
            reset(game, true);
        else if (IsKeyPressed(KEY_ESCAPE)) {
            clear_round(game);
            game.state = State::Title;
        }
        return;
    }

    game.elapsed += dt;
    game.invulnerable = std::fmax(0.0f, game.invulnerable - dt);

    // movimiento
    Vector2 accel{0.0f, 0.0f};
    if (game.demo) {
        accel = demo_input(game);
    } else {
        if (IsKeyDown(KEY_A) || IsKeyDown(KEY_LEFT))
            accel.x -= 1.0f;
        if (IsKeyDown(KEY_D) || IsKeyDown(KEY_RIGHT))
            accel.x += 1.0f;
        if (IsKeyDown(KEY_W) || IsKeyDown(KEY_UP))
            accel.y -= 1.0f;
        if (IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN))
            accel.y += 1.0f;
        if (Vector2Length(accel) > 0.0f)
            accel = Vector2Normalize(accel);
    }

    game.velocity = Vector2Add(game.velocity, Vector2Scale(accel, 1200.0f * dt));
    game.velocity = Vector2Scale(game.velocity, std::pow(0.0016f, dt));
    game.player = Vector2Add(game.player, Vector2Scale(game.velocity, dt));

    const float margin = game.playerRadius + 6.0f;
    game.player.x = Clamp(game.player.x, margin, kWidth - margin);
    game.player.y = Clamp(game.player.y, margin, kHeight - margin);
    if (game.player.x <= margin || game.player.x >= kWidth - margin)
        game.velocity.x *= -0.2f;
    if (game.player.y <= margin || game.player.y >= kHeight - margin)
        game.velocity.y *= -0.2f;

    // burbujas
    game.spawnBubble -= dt;
    if (game.spawnBubble <= 0.0f) {
        game.spawnBubble = random_range(0.35f, 0.8f);
        Bubble b;
        b.pos = {random_range(50.0f, kWidth - 50.0f), random_range(80.0f, kHeight - 40.0f)};
        b.radius = random_range(5.0f, 9.0f);
        b.phase = random_range(0.0f, 2.0f * PI);
        game.bubbles.push_back(b);
    }
    for (auto& b : game.bubbles) {
        b.phase += dt * 2.0f;
        b.pos.y -= dt * 12.0f;
        b.pos.x += std::sin(b.phase) * dt * 10.0f;
        if (b.pos.y < 40.0f)
            b.alive = false;
        if (b.alive && Vector2Distance(b.pos, game.player) < b.radius + game.playerRadius) {
            b.alive = false;
            game.score += 10;
            sync_best(game);
            add_burst(game, b.pos, kAqua, 10);
        }
    }
    game.bubbles.erase(std::remove_if(game.bubbles.begin(), game.bubbles.end(),
                                      [](const Bubble& b) { return !b.alive; }),
                       game.bubbles.end());

    // medusas
    game.spawnJelly -= dt;
    if (game.spawnJelly <= 0.0f) {
        game.spawnJelly = random_range(1.6f, 2.6f);
        Jelly j;
        j.pos = {kWidth + 40.0f, random_range(90.0f, kHeight - 90.0f)};
        j.radius = random_range(18.0f, 27.0f);
        j.speed = random_range(60.0f, 105.0f) + std::fmin(60.0f, game.elapsed * 3.0f);
        j.phase = random_range(0.0f, 2.0f * PI);
        game.jellies.push_back(j);
    }
    for (auto& j : game.jellies) {
        j.phase += dt * 2.2f;
        j.pos.x -= j.speed * dt;
        j.pos.y += std::sin(j.phase) * dt * 28.0f;
        if (game.invulnerable <= 0.0f &&
            Vector2Distance(j.pos, game.player) < j.radius + game.playerRadius - 4.0f) {
            game.invulnerable = 1.6f;
            game.shake = 1.0f;
            game.lives -= 1;
            add_burst(game, game.player, kDanger, 18);
            game.velocity = Vector2Scale(Vector2Subtract(game.player, j.pos), 3.0f);
            if (game.lives <= 0) {
                game.state = State::GameOver;
                sync_best(game);
                if (!game.demo)
                    save_best(game);
            }
        }
    }
    game.jellies.erase(std::remove_if(game.jellies.begin(), game.jellies.end(),
                                      [](const Jelly& j) { return j.pos.x < -80.0f; }),
                       game.jellies.end());

    // partículas
    for (auto& p : game.particles) {
        p.life -= dt;
        p.pos = Vector2Add(p.pos, Vector2Scale(p.vel, dt));
        p.vel = Vector2Scale(p.vel, std::pow(0.15f, dt));
    }
    game.particles.erase(std::remove_if(game.particles.begin(), game.particles.end(),
                                        [](const Particle& p) { return p.life <= 0.0f; }),
                         game.particles.end());

    if (IsKeyPressed(KEY_ESCAPE)) {
        sync_best(game);
        if (!game.demo)
            save_best(game);
        clear_round(game);
        game.state = State::Title;
    }
}

void draw(const Game& game, float time) {
    const Vector2 shake{
        game.shake > 0.0f ? random_range(-6.0f, 6.0f) * game.shake : 0.0f,
        game.shake > 0.0f ? random_range(-6.0f, 6.0f) * game.shake : 0.0f,
    };

    // fondo degradado
    DrawRectangleGradientV(0, 0, kWidth, kHeight, kBgTop, kBgBottom);

    // halo
    for (int i = 3; i >= 0; --i) {
        const float r = 190.0f + i * 60.0f;
        DrawCircleGradient({kWidth * 0.7f, kHeight * 0.35f}, r, Fade(kAqua, 0.035f), BLANK);
    }

    draw_waves(time, kAqua, 26.0f, kHeight * 0.72f, 1.1f, 0.0f);
    draw_waves(time * 0.7f, kCyan, 14.0f, kHeight * 0.86f, 1.6f, 0.0f);

    // burbujas
    for (const auto& b : game.bubbles) {
        DrawCircleV(b.pos, b.radius + 4.0f, Fade(kAqua, 0.10f));
        DrawCircleLinesV(b.pos, b.radius + 2.0f, Fade(kCyan, 0.55f));
        DrawCircleV({b.pos.x - b.radius * 0.3f, b.pos.y - b.radius * 0.3f},
                    std::fmax(1.5f, b.radius * 0.25f), Fade(kIce, 0.9f));
    }

    // medusas
    for (const auto& j : game.jellies) {
        const Vector2 p{j.pos.x + shake.x * 0.5f, j.pos.y + shake.y * 0.5f};
        DrawCircleGradient({p.x, p.y + 4.0f}, j.radius * 1.5f, Fade(kDanger, 0.18f), BLANK);
        DrawCircleV(p, j.radius, Fade(kDanger, 0.35f));
        DrawCircleLinesV(p, j.radius, Fade(kDanger, 0.85f));
        for (int t = 0; t < 4; ++t) {
            const float sx = p.x + (t - 1.5f) * j.radius * 0.45f;
            const float wobble = std::sin(j.phase + t) * 6.0f;
            DrawLineEx({sx, p.y + j.radius * 0.5f}, {sx + wobble, p.y + j.radius * 1.4f}, 2.0f,
                       Fade(kDanger, 0.55f));
        }
    }

    // partículas
    for (const auto& p : game.particles) {
        const float t = p.life / p.maxLife;
        DrawCircleV(p.pos, p.radius * t + 0.5f, Fade(p.color, t));
    }

    if (game.state != State::Title) {
        // jugador
        const Vector2 p{game.player.x + shake.x, game.player.y + shake.y};
        const bool blink = game.invulnerable > 0.0f && std::fmod(game.invulnerable, 0.24f) < 0.12f;
        if (!blink) {
            DrawCircleGradient(p, game.playerRadius * 3.0f, Fade(kAqua, 0.16f), BLANK);
            draw_star(p, game.playerRadius * 1.15f, game.playerRadius * 0.45f, 6,
                      game.starPhase * 1.2f, kIce);
            draw_star(p, game.playerRadius * 0.9f, game.playerRadius * 0.34f, 6,
                      game.starPhase * 1.2f, kAqua);
            DrawCircleV(p, game.playerRadius * 0.28f, kIce);
        }
    }

    // HUD
    if (game.state != State::Title) {
        DrawText(TextFormat("PUNTOS  %04i", game.score), 24, 20, 26, kIce);
        for (int i = 0; i < game.lives; ++i) {
            draw_star({kWidth - 34.0f - i * 30.0f, 32.0f}, 11.0f, 4.5f, 6, -PI / 2.0f, kGold);
        }
    }

    if (game.state == State::Title) {
        DrawRectangle(0, 0, kWidth, kHeight, Fade(kBgBottom, 0.35f));
        draw_star({kWidth * 0.5f, 168.0f}, 58.0f, 22.0f, 6, time * 0.6f, kAqua);
        draw_star({kWidth * 0.5f, 168.0f}, 38.0f, 14.0f, 6, -time * 0.8f, kIce);
        draw_centered("AQUA CAMPANIS", 250, 34, kCyan);
        draw_centered("AQUA  DRIFT", 292, 44, kIce);
        draw_centered("Mueve con WASD o flechas · recoge burbujas · evita medusas", 360, 20,
                      Fade(kSeafoam, 0.85f));
        draw_centered("ENTER para empezar", 410, 22, kAqua);
        if (game.best > 0) {
            draw_centered(TextFormat("RÉCORD  %04i", game.best), 452, 20, Fade(kGold, 0.9f));
        }
    }

    if (game.state == State::GameOver) {
        DrawRectangle(0, 0, kWidth, kHeight, Fade(kBgBottom, 0.72f));
        draw_centered("FIN DE LA INMERSIÓN", 200, 36, kDanger);
        draw_centered(TextFormat("Puntos: %i", game.score), 262, 28, kIce);
        draw_centered(TextFormat("Récord: %i", game.best), 300, 24, Fade(kGold, 0.9f));
        draw_centered("ENTER para reintentar · ESC para el menú", 372, 22, kAqua);
    }

    // marca de agua (siempre visible, alineada a la derecha)
    const char* watermark = "AQUA CAMPANIS · PROYECTO FAN NO OFICIAL";
    DrawText(watermark, kWidth - MeasureText(watermark, 12) - 16, kHeight - 20, 12,
             Fade(kSeafoam, 0.45f));
}

void run_frames(Game& game, const std::string& dir, int seconds) {
    std::filesystem::create_directories(dir);
    constexpr int kFps = 30;
    const int total = seconds * kFps;
    for (int frame = 0; frame < total; ++frame) {
        const float dt = 1.0f / static_cast<float>(kFps);
        update(game, dt);
        BeginDrawing();
        draw(game, static_cast<float>(frame) / static_cast<float>(kFps));
        EndDrawing();
        // Tras EndDrawing el fotograma ya está presentado; leer antes devuelve
        // el búfer anterior en algunos drivers.
        const std::filesystem::path shot =
            std::filesystem::path(dir) / TextFormat("frame-%04i.png", frame);
        TakeScreenshot(shot.string().c_str());
    }
    TraceLog(LOG_INFO, "Demo: %i puntos, %i vidas, %i fotogramas", game.score, game.lives, total);
    TraceLog(LOG_INFO, "Fotogramas guardados en %s", dir.c_str());
}

void run_smoke(Game& game) {
    for (int frame = 0; frame < 150; ++frame) {
        const float dt = 1.0f / 60.0f;
        update(game, dt);
        BeginDrawing();
        draw(game, static_cast<float>(frame) / 60.0f);
        EndDrawing();
        if (frame == 60) {
            // fuerza estado jugable para la captura
            reset(game, true);
            game.score = 120;
            game.bubbles.push_back({{kWidth * 0.4f, kHeight * 0.4f}, 7.0f, 0.0f, true});
        }
    }
    // raylib resuelve rutas relativas al directorio del ejecutable (bin/)
    const std::filesystem::path outDir = std::filesystem::path(GetApplicationDirectory()) / "out";
    std::filesystem::create_directories(outDir);
    const std::string shot = (outDir / "smoke.png").string();
    TakeScreenshot(shot.c_str());
    TraceLog(LOG_INFO, "Screenshot guardado en %s", shot.c_str());
}

} // namespace

int main(int argc, char** argv) {
    bool smoke = false;
    bool demo = false;
    bool record = false;
    std::string recordDir;
    int recordSeconds = 8;
    for (int i = 1; i < argc; ++i) {
        if (std::strcmp(argv[i], "--smoke") == 0) {
            smoke = true;
        } else if (std::strcmp(argv[i], "--demo") == 0) {
            demo = true;
        } else if (std::strcmp(argv[i], "--frames") == 0 && i + 1 < argc) {
            record = true;
            recordDir = argv[++i];
        } else if (std::strcmp(argv[i], "--seconds") == 0 && i + 1 < argc) {
            recordSeconds = std::atoi(argv[++i]);
        }
    }
    recordSeconds = std::clamp(recordSeconds, 1, 60);

    unsigned int windowFlags = FLAG_MSAA_4X_HINT;
    if (smoke)
        windowFlags |= FLAG_WINDOW_HIDDEN; // sin compositor de por medio
    if (!smoke && !record)
        windowFlags |= FLAG_VSYNC_HINT;
    SetConfigFlags(windowFlags);
    InitWindow(kWidth, kHeight, "Aqua Campanis · Aqua Drift");
    SetTargetFPS(record || smoke ? 0 : 60);

    Game game;
    load_best(game);
    game.demo = demo || record;
    game.player = {kWidth * 0.5f, kHeight * 0.6f};
    game.spawnBubble = 0.2f;
    if (game.demo)
        reset(game, true);

    if (record) {
        run_frames(game, recordDir, recordSeconds);
        CloseWindow();
        return 0;
    }

    if (smoke) {
        run_smoke(game);
        CloseWindow();
        return 0;
    }

    while (!WindowShouldClose()) {
        const float dt = std::fmin(GetFrameTime(), 1.0f / 20.0f);
        update(game, dt);
        BeginDrawing();
        draw(game, static_cast<float>(GetTime()));
        EndDrawing();
    }

    sync_best(game);
    if (!game.demo && game.best > 0)
        save_best(game);
    CloseWindow();
    return 0;
}
