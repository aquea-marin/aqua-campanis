import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const GAME_SUBDIR = path.join("labs", "aqua-drift");

/** Rutas del juego y de su build. */
export function gamePaths(root) {
  const dir = path.join(root, GAME_SUBDIR);
  return {
    root,
    dir,
    source: path.join(dir, "src", "main.cpp"),
    makefile: path.join(dir, "Makefile"),
    binary: path.join(dir, "bin", "aqua-drift"),
    smoke: path.join(dir, "out", "smoke.png"),
  };
}

export function parseArgs(argv) {
  const options = {
    build: false,
    forceBuild: false,
    noBuild: false,
    smoke: false,
    dryRun: false,
    help: false,
    passthrough: [],
  };

  for (const arg of argv) {
    if (arg === "-h" || arg === "--help") options.help = true;
    else if (arg === "--build") options.forceBuild = true;
    else if (arg === "--no-build") options.noBuild = true;
    else if (arg === "--smoke") options.smoke = true;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg.startsWith("--build=")) {
      throw new Error("--build no acepta valor; usa --build o --no-build");
    } else options.passthrough.push(arg);
  }

  if (options.forceBuild && options.noBuild) {
    throw new Error("--build y --no-build se contradicen");
  }
  if (options.smoke && options.passthrough.length) {
    throw new Error("--smoke no acepta argumentos del juego");
  }

  return options;
}

/**
 * Plan determinista de ejecución. Las dependencias externas se inyectan para
 * poder probar el flujo sin compilar ni abrir ventanas.
 */
export function planGame({
  paths,
  forceBuild = false,
  noBuild = false,
  smoke = false,
  args = [],
  exists = fs.existsSync,
}) {
  if (!exists(paths.makefile)) {
    throw new Error(`No se encontró el Makefile de Aqua Drift (${paths.makefile})`);
  }

  if (smoke) {
    return {
      steps: [
        {
          label: "smoke",
          command: "make",
          args: ["-C", paths.dir, "smoke"],
          cwd: paths.dir,
        },
      ],
      artifact: paths.smoke,
    };
  }

  const hasBinary = exists(paths.binary);
  if (!hasBinary && noBuild) {
    throw new Error(
      "Aqua Drift no está compilado y se pidió --no-build. Quita --no-build o ejecuta make.",
    );
  }

  const steps = [];
  if (forceBuild || !hasBinary) {
    steps.push({
      label: "build",
      command: "make",
      args: ["-C", paths.dir, "all"],
      cwd: paths.dir,
    });
  }
  steps.push({
    label: "play",
    command: paths.binary,
    args: [...args],
    cwd: paths.dir,
  });

  return { steps, artifact: paths.binary };
}

/** Ejecuta un plan con stdio heredado (el juego necesita la terminal real). */
export function runPlan(
  plan,
  { dryRun = false, spawn = spawnSync, stdio = "inherit" } = {},
) {
  for (const step of plan.steps) {
    if (dryRun) continue;

    const result = spawn(step.command, step.args, {
      cwd: step.cwd,
      stdio,
    });

    if (result.error) {
      if (result.error.code === "ENOENT") {
        throw new Error(
          `No se encontró "${step.command}". Instala make y g++ para compilar Aqua Drift.`,
        );
      }
      throw result.error;
    }

    if (result.signal) {
      return { code: 130, signal: result.signal, step: step.label };
    }

    if (result.status !== 0) {
      return { code: result.status ?? 1, signal: null, step: step.label };
    }
  }

  return { code: 0, signal: null, step: plan.steps.at(-1)?.label ?? "play" };
}
