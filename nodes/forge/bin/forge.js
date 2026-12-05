#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import {
  NODE_WATERMARK,
  colorsEnabled,
  palette,
} from "@aqua/core";

import {
  PALETTE_NAMES,
  forge,
  renderSvg,
  renderText,
  toJSON,
} from "../src/index.js";

function help(out) {
  out.write(`aqua-forge · sigilos procedurales

Uso: forge [semilla] [opciones]

  --size N        Tamaño impar 5-31 (por defecto 11)
  --palette NAME  ${PALETTE_NAMES.join(" | ")}
  --svg FILE      Escribe también el SVG
  --json          Salida JSON
  -h, --help      Esta ayuda

Ejemplos:
  forge "aqua campanis"
  forge luna --size 15 --palette coral --svg /tmp/luna.svg
`);
}

function parseArgs(argv) {
  let seed = null;
  let size = 11;
  let paletteName = "abyss";
  let svg = null;
  let json = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") return { help: true };
    if (arg === "--json") json = true;
    else if (arg === "--size") size = Number(argv[++i]);
    else if (arg === "--palette") paletteName = argv[++i];
    else if (arg === "--svg") svg = argv[++i];
    else if (arg.startsWith("--")) throw new Error(`opción desconocida: ${arg}`);
    else if (seed === null) seed = arg;
    else throw new Error(`semilla duplicada: ${arg}`);
  }

  return { seed, size, palette: paletteName, svg, json };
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

  const seed = options.seed ?? crypto.randomUUID().slice(0, 8);

  let result;
  try {
    result = forge(seed, {
      size: options.size,
      palette: options.palette,
    });
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 2;
  }

  if (options.svg) {
    const file = path.resolve(process.cwd(), options.svg);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, renderSvg(result));
    if (!options.json) {
      process.stdout.write(`${p.muted("svg")} ${file}\n`);
    }
  }

  if (options.json) {
    process.stdout.write(`${toJSON(result)}\n`);
    return 0;
  }

  process.stdout.write(
    `${p.cyan("✦")} ${p.bold("FORGE")} ${p.muted(`· seed "${result.seed}" · ${result.size}×${result.size} · ${result.palette}`)}\n\n`,
  );
  for (const row of result.grid) {
    process.stdout.write(`  ${p.aqua(row)}\n`);
  }
  process.stdout.write(
    `\n  ${p.muted(`hash ${result.hash}`)}\n` +
      `${p.muted(NODE_WATERMARK)}\n`,
  );
  return 0;
}

process.exitCode = main();
