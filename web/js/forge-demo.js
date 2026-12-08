/* Demo interactiva de Forge — corre en el navegador, sin dependencias.
   Port mínimo del algoritmo de nodes/forge (misma salida para misma semilla). */
(() => {
  "use strict";

  const GLYPHS = ["✦","✧","◇","◆","○","●","△","▽","╱","╲","┼","☾","☽","✶","✷","⌁","◈","◉","▣","⬡"];
  const PALETTES = {
    abyss: { bg: "#04121f", panel: "#062330", ink: "#eafdff", glow: "#7df9ff", accent: "#2fe0cf", muted: "#6f98a3" },
    coral: { bg: "#1a0d12", panel: "#2a1420", ink: "#ffe9ee", glow: "#ff7a90", accent: "#ffc96b", muted: "#b98492" },
    gold:  { bg: "#1a1408", panel: "#2a2412", ink: "#fff7e6", glow: "#ffc96b", accent: "#2fe0cf", muted: "#b8a372" },
  };

  function hashSeed(input) {
    const text = String(input);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }
  function mulberry32(seed) {
    let t = seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let value = Math.imul(t ^ (t >>> 15), t | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, list) => list[Math.floor(rng() * list.length)];
  const esc = (v) => String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

  function forge(seed = "aqua", { size = 11, palette = "abyss" } = {}) {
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
        left.push(rng() < threshold ? pick(rng, GLYPHS) : " ");
      }
      rows.push([...left, ...left.slice(0, size - half).reverse()].join(""));
    }
    const points = Array.from({ length: 18 }, () => ({
      x: rng(), y: rng(), r: 0.6 + rng() * 1.8, opacity: 0.18 + rng() * 0.55,
    }));
    return { seed: seedText, size, palette, hash: hashSeed(seedText).toString(16).padStart(8, "0"), grid: rows, points };
  }

  function renderSvg(result, width = 900, height = 900) {
    const style = PALETTES[result.palette];
    const cell = Math.min(width, height) / (result.size + 2);
    const startX = width / 2;
    const startY = (height - result.size * cell) / 2 + cell * 0.78;
    const fontSize = cell * 0.82;
    const rows = result.grid.map((row, i) =>
      `<text x="${startX}" y="${(startY + i * cell).toFixed(1)}" text-anchor="middle" xml:space="preserve" fill="${style.ink}" font-size="${fontSize.toFixed(1)}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(row)}</text>`
    ).join("");
    const stars = result.points.map((p) =>
      `<circle cx="${(p.x * width).toFixed(1)}" cy="${(p.y * height).toFixed(1)}" r="${p.r.toFixed(2)}" fill="${style.glow}" opacity="${p.opacity.toFixed(2)}"/>`
    ).join("");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Sigilo Aqua Campanis: ${esc(result.seed)}">\n  <defs><radialGradient id="g" cx="50%" cy="38%" r="70%"><stop offset="0%" stop-color="${style.panel}"/><stop offset="100%" stop-color="${style.bg}"/></radialGradient></defs>\n  <rect width="100%" height="100%" fill="url(#g)"/>\n  <g>${stars}</g>\n  <g opacity="0.12" stroke="${style.glow}"><line x1="${width/2}" y1="70" x2="${width/2}" y2="${height-70}"/><line x1="70" y1="${height/2}" x2="${width-70}" y2="${height/2}"/><circle cx="${width/2}" cy="${height/2}" r="${Math.min(width,height)*0.31}" fill="none"/></g>\n  <g>${rows}</g>\n  <text x="${width/2}" y="${height-52}" text-anchor="middle" fill="${style.accent}" font-size="22" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${esc(result.seed)}</text>\n  <text x="${width/2}" y="${height-28}" text-anchor="middle" fill="${style.muted}" font-size="13" font-family="ui-sans-serif, system-ui, sans-serif">Aqua Campanis · forge · ${result.hash}</text>\n</svg>`;
  }

  const $ = (id) => document.getElementById(id);
  const seedInput = $("forge-seed");
  const sizeInput = $("forge-size");
  const sizeOut = $("forge-size-out");
  const paletteInput = $("forge-palette");
  const preview = $("forge-preview");
  const meta = $("forge-meta");
  const downloadBtn = $("forge-download");
  const copyBtn = $("forge-copy");
  if (!seedInput || !preview) return;

  function current() {
    const seed = seedInput.value.trim() || "aqua";
    const size = parseInt(sizeInput.value, 10) || 11;
    const palette = paletteInput.value || "abyss";
    const r = forge(seed, { size, palette });
    const svg = renderSvg(r);
    preview.innerHTML = svg;
    meta.textContent = `semilla "${r.seed}" · ${r.size}×${r.size} · ${r.palette} · #${r.hash}`;
    return { r, svg };
  }

  let state = current();
  const update = () => { state = current(); };
  seedInput.addEventListener("input", update);
  sizeInput.addEventListener("input", () => { sizeOut.textContent = sizeInput.value; update(); });
  paletteInput.addEventListener("change", update);

  downloadBtn.addEventListener("click", () => {
    const { r, svg } = state;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a");
    const safe = r.seed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "sigilo";
    a.href = URL.createObjectURL(blob);
    a.download = `aqua-sigilo-${safe}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.svg);
      copyBtn.textContent = "Copiado ✓";
      setTimeout(() => (copyBtn.textContent = "Copiar SVG"), 1400);
    } catch {
      copyBtn.textContent = "No se pudo copiar";
      setTimeout(() => (copyBtn.textContent = "Copiar SVG"), 1400);
    }
  });
})();
