const CODES = {
  reset: "0",
  bold: "1",
  dim: "2",
  italic: "3",
  underline: "4",
  inverse: "7",
  cyan: "38;2;125;249;255",
  aqua: "38;2;47;224;207",
  ice: "38;2;234;253;255",
  seafoam: "38;2;207;253;255",
  gold: "38;2;255;201;107",
  coral: "38;2;255;122;144",
  green: "38;2;112;231;160",
  yellow: "38;2;255;214;102",
  red: "38;2;255;106;106",
  blue: "38;2;116;181;255",
  muted: "38;2;122;154;166",
};

export function colorsEnabled({ stream = process.stdout, env = process.env } = {}) {
  return Boolean(stream?.isTTY) && !("NO_COLOR" in env) && env.TERM !== "dumb";
}

export function style(enabled, code, text) {
  if (!enabled) return String(text);
  return `\x1b[${CODES[code] ?? code}m${text}\x1b[${CODES.reset}m`;
}

export function palette(enabled) {
  const paint = (code) => (text) => style(enabled, code, text);
  return {
    bold: (text) => (enabled ? `\x1b[1m${text}\x1b[0m` : String(text)),
    dim: paint("dim"),
    cyan: paint("cyan"),
    aqua: paint("aqua"),
    ice: paint("ice"),
    seafoam: paint("seafoam"),
    gold: paint("gold"),
    coral: paint("coral"),
    green: paint("green"),
    yellow: paint("yellow"),
    red: paint("red"),
    blue: paint("blue"),
    muted: paint("muted"),
  };
}

export const KIND_COLOR = {
  library: "cyan",
  tool: "aqua",
  service: "blue",
  admin: "coral",
  runner: "gold",
};

export const KIND_LABEL = {
  library: "biblioteca",
  tool: "herramienta",
  service: "servicio",
  admin: "admin",
  runner: "runner",
};
