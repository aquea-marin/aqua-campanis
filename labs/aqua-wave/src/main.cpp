// aqua-wave — simulador de ondas para terminal
// C++17 · sin dependencias · ANSI truecolor
#include <algorithm>
#include <atomic>
#include <chrono>
#include <cmath>
#include <csignal>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <thread>
#include <vector>

#include <sys/ioctl.h>
#include <unistd.h>

namespace {

std::atomic_bool g_running{true};

void on_signal(int) {
    g_running = false;
}

struct TerminalSize {
    int cols{80};
    int rows{24};
};

TerminalSize terminal_size() {
    winsize ws{};
    if (ioctl(STDOUT_FILENO, TIOCGWINSZ, &ws) == 0 && ws.ws_col > 0 && ws.ws_row > 0) {
        return {static_cast<int>(ws.ws_col), static_cast<int>(ws.ws_row)};
    }
    return {};
}

// Pantalla alternativa + cursor oculto, restaurado siempre al salir.
class ScreenGuard {
  public:
    explicit ScreenGuard(bool enabled) : enabled_(enabled) {
        if (!enabled_)
            return;
        std::fputs("\x1b[?1049h\x1b[?25l\x1b[2J", stdout);
        std::fflush(stdout);
    }
    ~ScreenGuard() {
        if (!enabled_)
            return;
        std::fputs("\x1b[0m\x1b[?25h\x1b[?1049l", stdout);
        std::fflush(stdout);
    }
    ScreenGuard(const ScreenGuard&) = delete;
    ScreenGuard& operator=(const ScreenGuard&) = delete;

  private:
    bool enabled_;
};

struct Options {
    int frames{-1}; // -1 = infinito
    bool color{true};
    int fps{30};
};

Options parse_args(int argc, char** argv) {
    Options opt;
    for (int i = 1; i < argc; ++i) {
        if (std::strcmp(argv[i], "--frames") == 0 && i + 1 < argc) {
            opt.frames = std::atoi(argv[++i]);
        } else if (std::strcmp(argv[i], "--fps") == 0 && i + 1 < argc) {
            opt.fps = std::atoi(argv[++i]);
        } else if (std::strcmp(argv[i], "--no-color") == 0) {
            opt.color = false;
        } else if (std::strcmp(argv[i], "--help") == 0 || std::strcmp(argv[i], "-h") == 0) {
            std::puts("aqua-wave — ondas en la terminal\n\n"
                      "  --frames N    número de fotogramas y salir\n"
                      "  --fps N       fotogramas por segundo (por defecto 30)\n"
                      "  --no-color    sin ANSI (para logs o tests)\n"
                      "  -h, --help    esta ayuda\n");
            std::exit(0);
        }
    }
    if (opt.fps <= 0 || opt.fps > 240)
        opt.fps = 30;
    return opt;
}

inline int lerp(int a, int b, float t) {
    return a + static_cast<int>((b - a) * t);
}

// Color: navy profundo -> aquamarina -> espuma
void color_for(float v, int& r, int& g, int& b) {
    if (v < 0.55f) {
        const float t = v / 0.55f;
        r = lerp(8, 47, t);
        g = lerp(32, 224, t);
        b = lerp(56, 207, t);
    } else {
        const float t = (v - 0.55f) / 0.45f;
        r = lerp(47, 234, t);
        g = lerp(224, 253, t);
        b = lerp(207, 255, t);
    }
}

float wave(float x, float y, float t, float cx, float cy) {
    const float a = std::sin(x * 0.18f + t * 1.8f);
    const float b = std::sin(y * 0.30f - t * 1.3f + x * 0.05f);
    const float dx = x - cx;
    const float dy = (y - cy) * 2.0f;
    const float c = std::sin(std::sqrt(dx * dx + dy * dy) * 0.34f - t * 2.4f);
    const float v = 0.45f * a + 0.30f * b + 0.35f * c;
    return std::fmin(1.0f, std::fmax(0.0f, v * 0.5f + 0.5f));
}

void draw_frame(float t, const Options& opt, const TerminalSize& size) {
    const int w = std::max(1, size.cols);
    const int h = std::max(1, size.rows - 2);
    const float cx = w * 0.5f;
    const float cy = h * 0.45f;

    static const char ramp[] = " .:-=++*##%%@@"; // 14 niveles
    constexpr int ramp_n = sizeof(ramp) - 1;     // sin '\0'

    std::string out;
    out.reserve(static_cast<size_t>(w) * h * 24 + 256);
    if (opt.color)
        out += "\x1b[H";

    // Cabecera: se acorta en terminales estrechas para no romper el layout.
    std::string title = "AQUA CAMPANIS  ·  aqua-wave";
    std::string note = "  ·  proyecto fan no oficial";
    if (w < 30)
        title = "aqua-wave";
    if (w < 58)
        note.clear();
    if (static_cast<int>(title.size()) > w)
        title.resize(static_cast<size_t>(w));

    if (opt.color)
        out += "\x1b[38;2;125;249;255m";
    out += title;
    if (opt.color)
        out += "\x1b[0m";
    if (!note.empty()) {
        if (opt.color)
            out += "\x1b[2m";
        out += note;
        if (opt.color)
            out += "\x1b[0m";
    }
    if (opt.color)
        out += "\x1b[K";
    out += '\n';
    if (opt.color)
        out += "\x1b[K";
    out += '\n';

    for (int y = 0; y < h; ++y) {
        for (int x = 0; x < w; ++x) {
            const float v = wave(static_cast<float>(x), static_cast<float>(y), t, cx, cy);
            const int idx = std::min(ramp_n - 1, static_cast<int>(v * (ramp_n - 1)));
            if (opt.color) {
                int r, g, b;
                color_for(v, r, g, b);
                out += "\x1b[38;2;";
                out += std::to_string(r);
                out += ';';
                out += std::to_string(g);
                out += ';';
                out += std::to_string(b);
                out += 'm';
            }
            out += ramp[idx];
        }
        if (opt.color)
            out += "\x1b[0m\x1b[K";
        if (y + 1 < h)
            out += '\n';
    }
    std::fwrite(out.data(), 1, out.size(), stdout);
    std::fflush(stdout);
}

} // namespace

int main(int argc, char** argv) {
    const Options opt = parse_args(argc, argv);
    std::signal(SIGINT, on_signal);
    std::signal(SIGTERM, on_signal);

    const bool interactive = isatty(STDOUT_FILENO) && opt.frames < 0;
    // La pantalla alternativa es ANSI: no se usa con --no-color ni en modo test.
    const bool use_screen = interactive && opt.color;
    ScreenGuard guard_on_exit(use_screen);

    const auto frame_time = std::chrono::microseconds(1'000'000 / opt.fps);
    const auto start = std::chrono::steady_clock::now();
    auto next_frame = start;
    int frame = 0;

    while (g_running && (opt.frames < 0 || frame < opt.frames)) {
        const float t =
            std::chrono::duration<float>(std::chrono::steady_clock::now() - start).count();
        draw_frame(t, opt, terminal_size());
        ++frame;
        if (opt.frames >= 0)
            continue; // modo test: sin esperas
        next_frame += frame_time;
        const auto now = std::chrono::steady_clock::now();
        if (now > next_frame + frame_time * 5)
            next_frame = now; // tras suspensión
        std::this_thread::sleep_until(next_frame);
    }

    if (!interactive) {
        std::puts("\naqua-wave: fin · Aqua Campanis · proyecto fan no oficial");
    }
    return 0;
}
