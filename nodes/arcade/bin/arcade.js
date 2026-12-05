#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

import {
  NODE_WATERMARK,
  colorsEnabled,
  identity,
  palette,
  repoRoot,
} from "@aqua/core";

import { gamePaths, parseArgs, planGame, runPlan } from "../src/arcade.js";

function help(out) {
  out.write(`aqua-arcade · lanza Aqua Drift

Uso: arcade [opciones]

  --build      Recompila antes de jugar
  --no-build   Falla si el binario no existe (no compila)
  --smoke      Compila y ejecuta la captura de humo (sin ventana)
  --dry-run    Muestra el plan sin compilar ni ejecutar
  -h, --help   Esta ayuda

El juego no necesita root. Si lo ejecutas como root, se avisa y se muestra el
modo admin real; el resto del monorepo sigue protegido por el launcher.

Ejemplos:
  aqua play
  aqua play --build
  aqua run arcade -- --smoke
`);
}

function printMode(id, p) {
  const root = id.isRoot;
  process.stdout.write(
    `${p.cyan("✦")} ${p.bold("AQUA ARCADE")} ${p.muted("· Aqua Drift")}\n` +
      `  ${p.muted("modo")} ${root ? p.coral("admin real · euid 0") : p.green("usuario")} ` +
      `${p.muted(`· uid ${id.uid ?? "?"} · euid ${id.euid ?? "?"}`)}\n`,
  );
  if (root) {
    process.stdout.write(
      `  ${p.yellow("aviso")} el juego no necesita root; se ejecuta igualmente. ` +
        `${p.muted("Las operaciones admin siguen requiriendo el bloqueo.")}\n`,
    );
  }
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

  const paths = gamePaths(repoRoot());
  let plan;

  try {
    plan = planGame({
      paths,
      forceBuild: options.forceBuild,
      noBuild: options.noBuild,
      smoke: options.smoke,
      args: options.passthrough,
    });
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 1;
  }

  const id = identity();
  printMode(id, p);

  if (options.dryRun) {
    process.stdout.write(`  ${p.muted("plan")}\n`);
    for (const step of plan.steps) {
      process.stdout.write(
        `    ${p.aqua(step.label.padEnd(6))} ${step.command} ${step.args.join(" ")}\n`,
      );
    }
    process.stdout.write(`  ${p.muted(`artefacto ${plan.artifact}`)}\n`);
    process.stdout.write(`${p.muted(NODE_WATERMARK)}\n`);
    return 0;
  }

  const building = plan.steps.some((step) => step.label === "build");
  if (building) {
    process.stdout.write(`  ${p.muted("compilando Aqua Drift…")}\n`);
  }
  if (options.smoke) {
    process.stdout.write(`  ${p.muted("ejecutando smoke test…")}\n`);
  }

  let result;
  try {
    result = runPlan(plan);
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 1;
  }

  if (result.code !== 0) {
    process.stderr.write(
      `✖ Aqua Drift falló en "${result.step}" con código ${result.code}` +
        `${result.signal ? ` (${result.signal})` : ""}\n`,
    );
    return result.code;
  }

  if (options.smoke) {
    const ok = fs.existsSync(plan.artifact);
    process.stdout.write(
      ok
        ? `  ${p.green("✓")} smoke OK ${p.muted(path.relative(process.cwd(), plan.artifact))}\n`
        : `  ${p.yellow("·")} smoke terminó sin captura en ${plan.artifact}\n`,
    );
  }

  process.stdout.write(`${p.muted(NODE_WATERMARK)}\n`);
  return 0;
}

process.exitCode = main();
