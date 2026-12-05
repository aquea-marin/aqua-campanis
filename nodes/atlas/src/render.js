import { WATERMARK } from "@aqua/core";

const CARD = { width: 196, height: 88 };

const KIND_STYLE = {
  library: { fill: "#08242c", stroke: "#7df9ff", label: "#7df9ff" },
  tool: { fill: "#07292a", stroke: "#2fe0cf", label: "#2fe0cf" },
  service: { fill: "#0a2238", stroke: "#74b5ff", label: "#74b5ff" },
  admin: { fill: "#2a1420", stroke: "#ff7a90", label: "#ff7a90" },
  runner: { fill: "#2a2412", stroke: "#ffc96b", label: "#ffc96b" },
};

const KIND_LABEL = {
  library: "biblioteca",
  tool: "herramienta",
  service: "servicio",
  admin: "admin",
  runner: "runner",
};

export function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function truncate(text, max) {
  const value = String(text ?? "");
  return value.length <= max ? value : `${value.slice(0, max - 1)}…`;
}

function edgePoints(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const halfW = CARD.width / 2;
  const halfH = CARD.height / 2;
  const scale = Math.min(
    Math.abs(ux) < 1e-6 ? Infinity : halfW / Math.abs(ux),
    Math.abs(uy) < 1e-6 ? Infinity : halfH / Math.abs(uy),
  );
  const offset = Number.isFinite(scale) ? scale : halfW;
  return {
    x1: from.x + ux * offset,
    y1: from.y + uy * offset,
    x2: to.x - ux * offset,
    y2: to.y - uy * offset,
  };
}

function stars(width, height, count = 64) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const x = (i * 137.508) % width;
    const y = (i * 89.317) % height;
    const r = 0.5 + (i % 4) * 0.3;
    const opacity = 0.12 + (i % 5) * 0.06;
    items.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#cffdff" opacity="${opacity.toFixed(2)}"/>`,
    );
  }
  return items.join("");
}

function nodeCard(node) {
  const style = KIND_STYLE[node.kind] ?? KIND_STYLE.tool;
  const x = node.x - CARD.width / 2;
  const y = node.y - CARD.height / 2;
  const kind = KIND_LABEL[node.kind] ?? node.kind;
  const dash = node.admin ? 'stroke-dasharray="6 5"' : "";

  const lock = node.admin
    ? `<g transform="translate(${node.x + 74}, ${node.y - 28})">
         <path d="M -5 0 v -5 a 5 5 0 0 1 10 0 v 5" fill="none" stroke="${style.stroke}" stroke-width="2"/>
         <rect x="-8" y="0" width="16" height="12" rx="2" fill="${style.stroke}"/>
       </g>`
    : "";

  return `<g>
    <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${CARD.width}" height="${CARD.height}" rx="18"
      fill="${style.fill}" stroke="${style.stroke}" stroke-width="1.5" ${dash}/>
    <text x="${(x + 16).toFixed(1)}" y="${(y + 22).toFixed(1)}" fill="${style.label}"
      font-size="10" letter-spacing="1.4" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${xmlEscape(kind.toUpperCase())}</text>
    <text x="${(x + 16).toFixed(1)}" y="${(y + 46).toFixed(1)}" fill="#eafdff"
      font-size="17" font-weight="700" font-family="Fira Sans, ui-sans-serif, system-ui, sans-serif">${xmlEscape(node.name)}</text>
    <text x="${(x + 16).toFixed(1)}" y="${(y + 62).toFixed(1)}" fill="#8fb6c0"
      font-size="10" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${xmlEscape(node.id)}${node.runnable === false ? " · interno" : ""}</text>
    <text x="${(x + 16).toFixed(1)}" y="${(y + 77).toFixed(1)}" fill="#6f98a3"
      font-size="9" font-family="Fira Sans, ui-sans-serif, system-ui, sans-serif">${xmlEscape(truncate(node.summary, 38))}</text>
    ${lock}
  </g>`;
}

export function renderSvg(graph, layout, { generatedAt = new Date().toISOString() } = {}) {
  const { width, height, nodes, edges } = layout;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const date = generatedAt.slice(0, 10);

  const edgeMarkup = edges
    .map((edge) => {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to) return "";
      const points = edgePoints(from, to);
      const color = edge.admin ? "#ff7a90" : "#2f7f8f";
      return `<line x1="${points.x1.toFixed(1)}" y1="${points.y1.toFixed(1)}" x2="${points.x2.toFixed(1)}" y2="${points.y2.toFixed(1)}"
        stroke="${color}" stroke-width="1.4" stroke-opacity="0.55" marker-end="url(#arrow)"/>`;
    })
    .join("");

  const nodeMarkup = nodes.map((node) => nodeCard(node)).join("");

  const legend = Object.entries(KIND_STYLE)
    .map(
      ([kind, style], index) =>
        `<g transform="translate(48, ${height - 58 + 0})">
           <circle cx="${index * 128}" cy="0" r="4" fill="${style.stroke}"/>
           <text x="${index * 128 + 10}" y="4" fill="#8fb6c0" font-size="10"
             font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${xmlEscape(KIND_LABEL[kind])}</text>
         </g>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="atlas-title atlas-desc">
  <title id="atlas-title">Atlas de nodos de Aqua Campanis</title>
  <desc id="atlas-desc">Grafo radial con ${graph.counts.nodes} nodos y ${graph.counts.edges} dependencias.</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#04121f"/>
      <stop offset="0.55" stop-color="#062330"/>
      <stop offset="1" stop-color="#031018"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="55%">
      <stop offset="0" stop-color="#0e7c86" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#0e7c86" stop-opacity="0"/>
    </radialGradient>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#2f7f8f"/>
    </marker>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  <g opacity="0.28">
    ${Array.from({ length: Math.ceil(width / 48) }, (_, i) => `<line x1="${i * 48}" y1="0" x2="${i * 48}" y2="${height}" stroke="#0e3a47" stroke-width="1"/>`).join("")}
    ${Array.from({ length: Math.ceil(height / 48) }, (_, i) => `<line x1="0" y1="${i * 48}" x2="${width}" y2="${i * 48}" stroke="#0e3a47" stroke-width="1"/>`).join("")}
  </g>
  ${stars(width, height)}
  <text x="48" y="64" fill="#7df9ff" font-size="27" font-weight="700" letter-spacing="4" font-family="Fira Sans, ui-sans-serif, system-ui, sans-serif">AQUA ATLAS</text>
  <text x="48" y="88" fill="#8fb6c0" font-size="11" letter-spacing="2" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">mapa de nodos y dependencias · ${xmlEscape(date)}</text>
  <text x="${width - 48}" y="64" text-anchor="end" fill="#eafdff" font-size="13" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${graph.counts.nodes} nodos · ${graph.counts.edges} aristas</text>
  <text x="${width - 48}" y="84" text-anchor="end" fill="#ff7a90" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${graph.counts.admin} solo root</text>
  ${edgeMarkup}
  ${nodeMarkup}
  ${legend}
  <text x="${width - 48}" y="${height - 30}" text-anchor="end" fill="#5d8792" font-size="10" font-family="Fira Sans, ui-sans-serif, system-ui, sans-serif">✦ ${xmlEscape(WATERMARK)}</text>
</svg>`;
}

function tableRows(graph) {
  return graph.nodes
    .map(
      (node) => `<tr>
        <td><code>${xmlEscape(node.id)}</code></td>
        <td>${xmlEscape(node.name)}</td>
        <td>${xmlEscape(KIND_LABEL[node.kind] ?? node.kind)}</td>
        <td>${node.admin ? '<span class="admin">root</span>' : "usuario"}</td>
        <td>${xmlEscape(node.deps.join(", ") || "—")}</td>
        <td>${xmlEscape(node.summary)}</td>
      </tr>`,
    )
    .join("");
}

export function renderHtml({ graph, svg, generatedAt = new Date().toISOString() }) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atlas · Aqua Campanis</title>
  <meta name="description" content="Mapa de nodos y dependencias del laboratorio Aqua Campanis.">
  <style>
    :root { color-scheme: dark; --bg:#04121f; --ink:#eafdff; --muted:#8fb6c0; --cyan:#7df9ff; --aqua:#2fe0cf; --coral:#ff7a90; --line:#123843; }
    * { box-sizing: border-box; }
    body { margin:0; background:radial-gradient(circle at 50% 0%, #0a3140 0%, var(--bg) 55%); color:var(--ink); font:16px/1.55 "Fira Sans", ui-sans-serif, system-ui, sans-serif; }
    main { width:min(1240px, 94vw); margin:0 auto; padding:40px 0 64px; }
    header { display:flex; flex-wrap:wrap; gap:16px; align-items:end; justify-content:space-between; margin-bottom:22px; }
    h1 { margin:0; font-size:clamp(28px,4vw,44px); letter-spacing:.08em; color:var(--cyan); }
    header p { margin:0; color:var(--muted); }
    .stats { display:flex; gap:18px; color:var(--muted); font-size:14px; }
    .stats strong { color:var(--ink); }
    .frame { border:1px solid var(--line); border-radius:22px; overflow:hidden; box-shadow:0 30px 80px #0008; background:#04121f; }
    .frame svg { display:block; width:100%; height:auto; }
    table { width:100%; border-collapse:collapse; margin-top:26px; font-size:14px; }
    th, td { text-align:left; padding:12px 14px; border-bottom:1px solid var(--line); vertical-align:top; }
    th { color:var(--muted); font-weight:500; text-transform:uppercase; letter-spacing:.08em; font-size:11px; }
    code { color:var(--aqua); }
    .admin { color:var(--coral); }
    footer { margin-top:28px; color:var(--muted); font-size:13px; }
    footer a { color:var(--cyan); }
  </style>
</head>
<body>
  <main>
    <header>
      <div>
        <h1>ATLAS</h1>
        <p>Mapa de nodos, bibliotecas y dependencias de Aqua Campanis.</p>
      </div>
      <div class="stats">
        <span><strong>${graph.counts.nodes}</strong> nodos</span>
        <span><strong>${graph.counts.edges}</strong> aristas</span>
        <span><strong>${graph.counts.admin}</strong> root</span>
        <span>${xmlEscape(generatedAt.slice(0, 10))}</span>
      </div>
    </header>
    <div class="frame">${svg}</div>
    <table>
      <thead><tr><th>Nodo</th><th>Nombre</th><th>Tipo</th><th>Acceso</th><th>Depende de</th><th>Resumen</th></tr></thead>
      <tbody>${tableRows(graph)}</tbody>
    </table>
    <footer>
      Generado con <code>aqua graph</code>. Cada nodo vive en su propia carpeta y
      declara sus dependencias en <code>node.json</code>.<br>
      ✦ ${xmlEscape(WATERMARK)}
    </footer>
  </main>
</body>
</html>`;
}
