// Render ANSI del panel. Sin dependencias: solo códigos de color 24-bit.
import { BRAND, PROJECT, WATERMARK } from "./brand.js";

export const PALETTE = [
  { name: "navy", rgb: [4, 18, 31] },
  { name: "mid", rgb: [11, 51, 80] },
  { name: "deep", rgb: [14, 124, 134] },
  { name: "aqua", rgb: [47, 224, 207] },
  { name: "cyan", rgb: [125, 249, 255] },
  { name: "seafoam", rgb: [207, 253, 255] },
  { name: "ice", rgb: [234, 253, 255] },
  { name: "gold", rgb: [255, 201, 107] },
];

const C = {
  aqua: PALETTE[3].rgb,
  cyan: PALETTE[4].rgb,
  ice: PALETTE[6].rgb,
  gold: PALETTE[7].rgb,
  deep: PALETTE[2].rgb,
};

export const LOGO = [
  { text: "           ✦", color: C.gold },
  { text: "         ╱   ╲", color: C.cyan },
  { text: "      ✦ ╱  ◈  ╲ ✦", color: C.aqua },
  { text: "         ╲   ╱", color: C.cyan },
  { text: "           ✦", color: C.gold },
  { text: "    ╲ ╱ ╲ ╱ ╲ ╱", color: C.deep },
  { text: `      ${BRAND.toUpperCase()}`, color: C.ice },
  { text: `        ${PROJECT}`, color: C.aqua },
];

export function paint(text, rgb, color) {
  if (!color) return text;
  const [r, g, b] = rgb;
  return `\x1b[38;2;${r};${g};${b}m${text}\x1b[0m`;
}

export function dim(text, color) {
  return color ? `\x1b[2m${text}\x1b[0m` : text;
}

function stripAnsi(text) {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

function visibleLength(text) {
  return [...stripAnsi(text)].length;
}

function padEnd(text, width) {
  const missing = width - visibleLength(text);
  return missing > 0 ? text + " ".repeat(missing) : text;
}

export function paletteLine(color) {
  return PALETTE.map(({ rgb }) => paint("██", rgb, color)).join("");
}

export function rowsToLines(infoRows, color, labelWidth = 11) {
  return infoRows.map(([label, value]) => {
    const left = paint(label.padEnd(labelWidth), C.aqua, color);
    return `${left}${paint(value, C.ice, color)}`;
  });
}

export function render(info, options = {}) {
  const color = options.color ?? true;
  const showLogo = options.logo ?? true;
  const infoRows = info.rows ?? [];
  const lines = rowsToLines(infoRows, color);

  const header = [
    paint(info.title ?? "aqua-fetch", C.ice, color),
    paint("─".repeat(Math.max(12, stripAnsi(info.title ?? "").length)), C.deep, color),
  ];
  const body = [...header, ...lines, "", paletteLine(color)];

  let output = [];
  if (showLogo) {
    const logoWidth = Math.max(...LOGO.map((l) => [...l.text].length)) + 4;
    const logo = LOGO.map((l) => paint(l.text, l.color, color));
    const height = Math.max(logo.length, body.length);
    for (let i = 0; i < height; i += 1) {
      const left = padEnd(logo[i] ?? "", logoWidth);
      output.push((left + (body[i] ?? "")).replace(/\s+$/, ""));
    }
  } else {
    output = [info.title ?? "", "─".repeat(20), ...lines, "", paletteLine(color)];
  }

  output.push("");
  output.push(dim(`✦ ${WATERMARK}`, color));
  return output.join("\n");
}

export function toJSON(info) {
  return JSON.stringify(
    {
      host: info.host,
      os: info.os,
      kernel: info.kernel,
      uptime: info.uptime,
      shell: info.shell,
      terminal: info.terminal,
      cpu: info.cpu,
      memory: info.memory,
      disk: info.disk,
      desktop: info.desktop,
      resolution: info.resolution,
      node: info.node,
      watermark: WATERMARK,
    },
    null,
    2,
  );
}
