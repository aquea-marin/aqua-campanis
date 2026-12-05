import { WATERMARK } from "@aqua/core";
import { hashSeed, mulberry32, pick } from "./rng.js";

export const GLYPHS = [
  "✦", "✧", "◇", "◆", "○", "●", "△", "▽", "╱", "╲",
  "┼", "☾", "☽", "✶", "✷", "⌁", "◈", "◉", "▣", "⬡",
];

export const PALETTES = {
  abyss: {
    bg: "#04121f",
    panel: "#062330",
    ink: "#eafdff",
    glow: "#7df9ff",
    accent: "#2fe0cf",
    muted: "#6f98a3",
  },
  coral: {
    bg: "#1a0d12",
    panel: "#2a1420",
    ink: "#ffe9ee",
    glow: "#ff7a90",
    accent: "#ffc96b",
    muted: "#b98492",
  },
  gold: {
    bg: "#1a1408",
    panel: "#2a2412",
    ink: "#fff7e6",
    glow: "#ffc96b",
    accent: "#2fe0cf",
    muted: "#b8a372",
  },
};

export const PALETTE_NAMES = Object.keys(PALETTES);

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Genera un sigilo simétrico. La misma semilla, tamaño y paleta producen
 * exactamente el mismo resultado.
 */
export function forge(seed = "aqua", { size = 11, palette = "abyss" } = {}) {
  if (!Number.isInteger(size) || size < 5 || size > 31 || size % 2 === 0) {
    throw new RangeError("size debe ser un entero impar entre 5 y 31");
  }
  if (!PALETTES[palette]) {
    throw new RangeError(
      `palette inválida: ${palette}. Usa: ${PALETTE_NAMES.join(", ")}`,
    );
  }

  const seedText = String(seed);
  const rng = mulberry32(hashSeed(seedText));
  const half = Math.ceil(size / 2);
  const centerX = Math.floor(half / 2);
  const centerY = Math.floor(size / 2);
  const rows = [];

  for (let y = 0; y < size; y += 1) {
    const left = [];
    for (let x = 0; x < half; x += 1) {
      const isCenter = x === centerX && y === centerY;
      const isEdge = x === 0 || y === 0 || x === half - 1 || y === size - 1;
      const threshold = isCenter ? 0.9 : isEdge ? 0.16 : 0.34;
      const roll = rng();
      left.push(roll < threshold ? pick(rng, GLYPHS) : " ");
    }
    rows.push([...left, ...left.slice(0, size - half).reverse()].join(""));
  }

  const points = Array.from({ length: 18 }, () => ({
    x: rng(),
    y: rng(),
    r: 0.6 + rng() * 1.8,
    opacity: 0.18 + rng() * 0.55,
  }));

  return {
    seed: seedText,
    size,
    palette,
    hash: hashSeed(seedText).toString(16).padStart(8, "0"),
    grid: rows,
    points,
  };
}

export function renderText(result) {
  return result.grid.join("\n");
}

export function renderSvg(result, { width = 900, height = 900 } = {}) {
  const style = PALETTES[result.palette];
  const cell = Math.min(width, height) / (result.size + 2);
  const startX = width / 2;
  const startY = (height - result.size * cell) / 2 + cell * 0.78;
  const fontSize = cell * 0.82;

  const rows = result.grid
    .map(
      (row, index) =>
        `<text x="${startX}" y="${(startY + index * cell).toFixed(1)}" text-anchor="middle" xml:space="preserve"
          fill="${style.ink}" font-size="${fontSize.toFixed(1)}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${xmlEscape(row)}</text>`,
    )
    .join("");

  const stars = result.points
    .map(
      (point) =>
        `<circle cx="${(point.x * width).toFixed(1)}" cy="${(point.y * height).toFixed(1)}" r="${point.r.toFixed(2)}" fill="${style.glow}" opacity="${point.opacity.toFixed(2)}"/>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="forge-title forge-desc">
  <title id="forge-title">Sigilo de Forge</title>
  <desc id="forge-desc">Sigilo procedural generado con la semilla ${xmlEscape(result.seed)}.</desc>
  <defs>
    <radialGradient id="glow" cx="50%" cy="46%" r="58%">
      <stop offset="0" stop-color="${style.accent}" stop-opacity="0.22"/>
      <stop offset="1" stop-color="${style.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${style.bg}"/>
      <stop offset="1" stop-color="${style.panel}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#panel)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  ${stars}
  <rect x="28" y="28" width="${width - 56}" height="${height - 56}" rx="26" fill="none" stroke="${style.glow}" stroke-opacity="0.35"/>
  <text x="${width / 2}" y="74" text-anchor="middle" fill="${style.glow}" font-size="14" letter-spacing="6" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">AQUA FORGE</text>
  ${rows}
  <text x="${width / 2}" y="${height - 86}" text-anchor="middle" fill="${style.muted}" font-size="12"
    font-family="ui-monospace, SFMono-Regular, Menlo, monospace">seed ${xmlEscape(result.seed)} · ${result.size}×${result.size} · ${xmlEscape(result.palette)} · ${result.hash}</text>
  <text x="${width / 2}" y="${height - 52}" text-anchor="middle" fill="${style.muted}" font-size="10"
    font-family="Fira Sans, ui-sans-serif, system-ui, sans-serif">✦ ${xmlEscape(WATERMARK)}</text>
</svg>`;
}

export function toJSON(result) {
  return JSON.stringify(
    {
      seed: result.seed,
      size: result.size,
      palette: result.palette,
      hash: result.hash,
      grid: result.grid,
      watermark: WATERMARK,
    },
    null,
    2,
  );
}
