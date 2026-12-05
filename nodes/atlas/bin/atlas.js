#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  NODE_WATERMARK,
  colorsEnabled,
  loadRegistry,
  palette,
} from "@aqua/core";

import { buildGraph } from "../src/graph.js";
import { layoutGraph } from "../src/layout.js";
import { renderHtml, renderSvg } from "../src/render.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(HERE, "..");

function help(out) {
  out.write(`aqua-atlas · grafo de nodos

Uso: atlas [opciones]

  -o, --out DIR   Carpeta de salida (por defecto: nodes/atlas/out)
  --json          Imprime el JSON del grafo por stdout
  -q, --quiet     Sin resumen humano
  -h, --help      Esta ayuda
`);
}

function parseArgs(argv) {
  let outDir = path.join(pkgDir, "out");
  let json = false;
  let quiet = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") return { help: true };
    if (arg === "--json") json = true;
    else if (arg === "-q" || arg === "--quiet") quiet = true;
    else if (arg === "-o" || arg === "--out") {
      const value = argv[++i];
      if (!value) throw new Error("--out necesita una carpeta");
      outDir = path.resolve(process.cwd(), value);
    } else {
      throw new Error(`opción desconocida: ${arg}`);
    }
  }

  return { outDir, json, quiet };
}

function main(argv = process.argv.slice(2)) {
  const color = colorsEnabled();
  const p = palette(color);
  let options;

  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 2;
  }

  if (options.help) {
    help(process.stdout);
    return 0;
  }

  const nodes = loadRegistry();
  const graph = buildGraph(nodes);
  const layout = layoutGraph(graph);
  const generatedAt = new Date().toISOString();
  const svg = renderSvg(graph, layout, { generatedAt });
  const html = renderHtml({ graph, svg, generatedAt });
  const data = {
    generatedAt,
    ...graph,
    layout: layout.nodes.map((node) => ({
      id: node.id,
      x: Math.round(node.x * 10) / 10,
      y: Math.round(node.y * 10) / 10,
    })),
  };

  fs.mkdirSync(options.outDir, { recursive: true });
  const files = {
    svg: path.join(options.outDir, "atlas.svg"),
    html: path.join(options.outDir, "atlas.html"),
    json: path.join(options.outDir, "atlas.json"),
  };
  fs.writeFileSync(files.svg, svg);
  fs.writeFileSync(files.html, html);
  fs.writeFileSync(files.json, `${JSON.stringify(data, null, 2)}\n`);

  if (options.json) {
    process.stdout.write(`${JSON.stringify(data, null, 2)}\n`);
  }

  if (!options.quiet) {
    process.stdout.write(
      `${p.cyan("✦")} ${p.bold("ATLAS")} ${p.muted(`· ${graph.counts.nodes} nodos · ${graph.counts.edges} aristas · ${graph.counts.admin} root`)}\n`,
    );
    for (const file of Object.values(files)) {
      process.stdout.write(`  ${p.aqua("→")} ${path.relative(process.cwd(), file)}\n`);
    }
    process.stdout.write(`${p.muted(NODE_WATERMARK)}\n`);
  }

  return 0;
}

process.exitCode = main();
