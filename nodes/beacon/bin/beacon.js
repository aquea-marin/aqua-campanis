#!/usr/bin/env node
import {
  AuditLog,
  NODE_WATERMARK,
  colorsEnabled,
  identity,
  loadRegistry,
  palette,
  sudoState,
} from "@aqua/core";

import { createBeacon } from "../src/server.js";

function help(out) {
  out.write(`aqua-beacon · panel local de nodos

Uso: beacon [opciones]

  --port N     Puerto (0 = aleatorio, por defecto 7787)
  --host HOST  Interfaz (por defecto 127.0.0.1)
  -h, --help   Esta ayuda

El panel es de solo lectura y se enlaza a localhost por defecto.
`);
}

function parseArgs(argv) {
  let port = 7787;
  let host = "127.0.0.1";

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") return { help: true };
    if (arg === "--port") port = Number(argv[++i]);
    else if (arg === "--host") host = argv[++i];
    else throw new Error(`opción desconocida: ${arg}`);
  }

  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error("el puerto debe ser un entero entre 0 y 65535");
  }
  if (!host) throw new Error("falta --host");

  return { port, host };
}

function main(argv = process.argv.slice(2)) {
  const p = palette(colorsEnabled());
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

  const registry = loadRegistry();
  const audit = new AuditLog();
  const server = createBeacon({ registry, audit });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      process.stderr.write(
        `✖ El puerto ${options.port} está ocupado. Prueba --port 0 o --port 7788.\n`,
      );
    } else {
      process.stderr.write(`✖ ${error.message}\n`);
    }
    process.exitCode = 1;
  });

  server.listen(options.port, options.host, () => {
    const address = server.address();
    const host = options.host === "0.0.0.0" ? "localhost" : options.host;
    const url = `http://${host}:${address.port}/`;
    const id = identity();
    const sudo = sudoState();

    process.stdout.write(
      `${p.cyan("✦")} ${p.bold("BEACON")} ${p.muted("· panel de nodos")}\n` +
        `  ${p.aqua(url)}\n` +
        `  ${p.muted(`${registry.length} nodos · ${registry.filter((node) => node.admin).length} root · ${id.isRoot ? "modo root" : "modo usuario"} · sudo ${sudo}`)}\n` +
        `  ${p.muted("Ctrl+C para parar")}\n` +
        `${p.muted(NODE_WATERMARK)}\n`,
    );
  });

  const stop = () => {
    server.close(() => {
      process.stdout.write(`\n${p.muted(NODE_WATERMARK)}\n`);
      process.exit(0);
    });
  };

  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);

  return 0;
}

process.exitCode = main();
