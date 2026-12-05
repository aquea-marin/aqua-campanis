// Recogida de información del sistema. Linux primero, con alternativas
// razonables usando la API de Node para no romper en otras plataformas.
import os from "node:os";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

export function readFile(path, fallback = "") {
  try {
    return fs.readFileSync(path, "utf8");
  } catch {
    return fallback;
  }
}

export function parseOsRelease(text) {
  const map = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    map[match[1]] = match[2].replace(/^"(.*)"$/, "$1");
  }
  return map;
}

export function osName() {
  const map = parseOsRelease(readFile("/etc/os-release"));
  return map.PRETTY_NAME || map.NAME || `${os.type()} ${os.release()}`;
}

export function parseMeminfo(text) {
  const out = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^(\w+):\s+(\d+)\s*kB/);
    if (match) out[match[1]] = Number(match[2]) * 1024;
  }
  return out;
}

export function formatBytes(bytes) {
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const decimals = value >= 100 || unit === 0 ? 0 : 1;
  return `${value.toFixed(decimals)} ${units[unit]}`;
}

export function formatUptime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const minutes = Math.floor((total % 3_600) / 60);
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes || parts.length === 0) parts.push(`${minutes}m`);
  return parts.join(" ");
}

export function cpuInfo() {
  const text = readFile("/proc/cpuinfo");
  const models = [...text.matchAll(/^model name\s*:\s*(.+)$/gm)].map((m) =>
    m[1].trim().replace(/\s+/g, " "),
  );
  const speeds = [...text.matchAll(/^cpu MHz\s*:\s*([\d.]+)$/gm)].map((m) =>
    Number(m[1]),
  );
  const cpus = os.cpus();
  const fallback = cpus[0]?.model ?? "CPU";
  return {
    model: models[0] ?? fallback,
    cores: Math.max(1, cpus.length),
    ghz: speeds.length ? Math.max(...speeds) / 1000 : null,
  };
}

export function memoryInfo() {
  const info = parseMeminfo(readFile("/proc/meminfo"));
  const total = info.MemTotal ?? os.totalmem();
  const available = info.MemAvailable ?? os.freemem();
  const used = Math.max(0, total - available);
  return { total, used, percent: total ? (used / total) * 100 : 0 };
}

export function diskInfo(path = "/") {
  try {
    const stats = fs.statfsSync(path);
    const total = stats.blocks * stats.bsize;
    const free = stats.bavail * stats.bsize;
    const used = total - free;
    return { total, used, percent: total ? (used / total) * 100 : 0 };
  } catch {
    return null;
  }
}

function commandOutput(command, args) {
  try {
    return execFileSync(command, args, {
      encoding: "utf8",
      timeout: 1_500,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null;
  }
}

export function resolution() {
  // Wayland: wlr-randr (wlroots) o swaymsg (Sway).
  if (process.env.WAYLAND_DISPLAY) {
    const wlr = commandOutput("wlr-randr", []);
    const wlrMatch = wlr?.match(/Current mode:\s*(\d+)x(\d+)/);
    if (wlrMatch) return `${wlrMatch[1]}×${wlrMatch[2]}`;

    const sway = commandOutput("swaymsg", ["-t", "get_outputs", "-r"]);
    if (sway) {
      try {
        const outputs = JSON.parse(sway);
        const output = outputs.find((item) => item.focused) ?? outputs[0];
        const mode = output?.current_mode;
        if (mode?.width && mode?.height) return `${mode.width}×${mode.height}`;
      } catch {
        // respuesta no JSON: se ignora
      }
    }
  }

  if (!process.env.DISPLAY) return null;
  const out = commandOutput("xrandr", ["--current"]);
  const match = out?.match(/current\s+(\d+)\s*x\s*(\d+)/);
  return match ? `${match[1]}×${match[2]}` : null;
}

export function collect() {
  const cpu = cpuInfo();
  const memory = memoryInfo();
  const disk = diskInfo();
  const resolutionValue = resolution();
  const user = (() => {
    try {
      return os.userInfo().username || process.env.USER || "user";
    } catch {
      return process.env.USER || process.env.LOGNAME || "user";
    }
  })();
  const host = os.hostname() || "localhost";
  const shellPath = process.env.SHELL ?? process.env.ComSpec ?? "sh";
  const shell = shellPath.split(/[\\/]/).pop() || "sh";
  const desktop = process.env.XDG_CURRENT_DESKTOP ?? null;
  const session = process.env.XDG_SESSION_TYPE ?? null;

  return {
    host: { user, host, title: `${user}@${host}` },
    title: `${user}@${host}`,
    os: osName(),
    kernel: os.release(),
    uptime: formatUptime(os.uptime()),
    shell,
    terminal: process.env.TERM ?? "—",
    cpu: {
      ...cpu,
      label: `${cpu.model} (${cpu.cores})${cpu.ghz ? ` @ ${cpu.ghz.toFixed(1)} GHz` : ""}`,
    },
    memory,
    disk,
    desktop: desktop ? `${desktop}${session ? ` · ${session}` : ""}` : (session ?? null),
    resolution: resolutionValue,
    node: process.version,
  };
}

export function rows(info) {
  return [
    ["OS", info.os],
    ["Kernel", info.kernel],
    ["Uptime", info.uptime],
    ["Shell", info.shell],
    ["Terminal", info.terminal],
    ["CPU", info.cpu.label],
    [
      "Memoria",
      info.memory
        ? `${formatBytes(info.memory.used)} / ${formatBytes(info.memory.total)} (${info.memory.percent.toFixed(0)}%)`
        : null,
    ],
    [
      "Disco",
      info.disk
        ? `${formatBytes(info.disk.used)} / ${formatBytes(info.disk.total)} (${info.disk.percent.toFixed(0)}%)`
        : null,
    ],
    ["Escritorio", info.desktop],
    ["Resolución", info.resolution],
    ["Node", info.node],
  ].filter(([, value]) => Boolean(value));
}
