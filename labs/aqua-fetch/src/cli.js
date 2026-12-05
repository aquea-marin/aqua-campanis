#!/usr/bin/env node
// aqua-fetch — panel de sistema con la identidad de Aqua Campanis.
import { collect, rows } from "./info.js";
import { render, toJSON } from "./render.js";
import { DISCLAIMER, WATERMARK } from "./brand.js";

const VERSION = "0.1.0";

function help() {
  return `aqua-fetch ${VERSION} — ${WATERMARK}

Uso: aqua-fetch [opciones]

Opciones:
  --json          imprime los datos en JSON
  --no-color      sin color ANSI
  --color         fuerza color ANSI (aunque no sea terminal)
  --no-logo       oculta el emblema lateral
  --plain         salida sobria: sin logo ni color
  -h, --help      esta ayuda
  -v, --version   versión

${DISCLAIMER}`;
}

function main(argv) {
  const options = {
    json: false,
    color:
      Boolean(process.stdout.isTTY) &&
      !("NO_COLOR" in process.env) &&
      process.env.TERM !== "dumb",
    logo: true,
  };

  for (const arg of argv) {
    if (arg === "--json") options.json = true;
    else if (arg === "--no-color") options.color = false;
    else if (arg === "--color") options.color = true;
    else if (arg === "--no-logo") options.logo = false;
    else if (arg === "--plain") {
      options.color = false;
      options.logo = false;
    } else if (arg === "-h" || arg === "--help") {
      process.stdout.write(`${help()}\n`);
      return 0;
    } else if (arg === "-v" || arg === "--version") {
      process.stdout.write(`aqua-fetch ${VERSION}\n`);
      return 0;
    } else {
      process.stderr.write(`aqua-fetch: opción desconocida «${arg}»\n`);
      process.stderr.write("Prueba: aqua-fetch --help\n");
      return 2;
    }
  }

  const info = collect();
  info.rows = rows(info);

  if (options.json) {
    process.stdout.write(`${toJSON(info)}\n`);
  } else {
    process.stdout.write(`${render(info, options)}\n`);
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
