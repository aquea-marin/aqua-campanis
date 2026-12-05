import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  GAME_SUBDIR,
  gamePaths,
  parseArgs,
  planGame,
  runPlan,
} from "../src/arcade.js";

function fixture({ binary = false } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-arcade-"));
  const paths = gamePaths(root);
  fs.mkdirSync(paths.dir, { recursive: true });
  fs.writeFileSync(paths.makefile, "all:\n\t@true\nsmoke:\n\t@true\n");
  if (binary) {
    fs.mkdirSync(path.dirname(paths.binary), { recursive: true });
    fs.writeFileSync(paths.binary, "#!/bin/sh\nexit 0\n");
  }
  return { root, paths };
}

test("gamePaths apunta al juego dentro del repo", () => {
  const paths = gamePaths("/repo");
  assert.equal(paths.dir, path.join("/repo", GAME_SUBDIR));
  assert.ok(paths.binary.endsWith("bin/aqua-drift"));
  assert.ok(paths.smoke.endsWith("out/smoke.png"));
});

test("parseArgs separa opciones y argumentos del juego", () => {
  const options = parseArgs(["--build", "--dry-run", "--fullscreen"]);
  assert.equal(options.forceBuild, true);
  assert.equal(options.dryRun, true);
  assert.deepEqual(options.passthrough, ["--fullscreen"]);

  assert.equal(parseArgs(["--smoke"]).smoke, true);
  assert.equal(parseArgs(["--help"]).help, true);
});

test("parseArgs rechaza combinaciones incoherentes", () => {
  assert.throws(() => parseArgs(["--build", "--no-build"]), /contradicen/);
  assert.throws(() => parseArgs(["--smoke", "--fullscreen"]), /no acepta/);
  assert.throws(() => parseArgs(["--build=1"]), /no acepta valor/);
});

test("planGame compila solo si falta el binario o se fuerza", () => {
  const missing = fixture();
  const build = planGame({ paths: missing.paths });
  assert.deepEqual(
    build.steps.map((step) => step.label),
    ["build", "play"],
  );
  assert.equal(build.steps[0].command, "make");
  assert.deepEqual(build.steps[0].args, ["-C", missing.paths.dir, "all"]);
  assert.deepEqual(build.steps[1].args, []);
  fs.rmSync(missing.root, { recursive: true, force: true });

  const ready = fixture({ binary: true });
  const direct = planGame({ paths: ready.paths, args: ["--fullscreen"] });
  assert.deepEqual(
    direct.steps.map((step) => step.label),
    ["play"],
  );
  assert.deepEqual(direct.steps[0].args, ["--fullscreen"]);

  const forced = planGame({ paths: ready.paths, forceBuild: true });
  assert.deepEqual(
    forced.steps.map((step) => step.label),
    ["build", "play"],
  );
  fs.rmSync(ready.root, { recursive: true, force: true });
});

test("planGame soporta smoke y rechaza --no-build sin binario", () => {
  const { root, paths } = fixture();
  const smoke = planGame({ paths, smoke: true });
  assert.deepEqual(smoke.steps[0].args, ["-C", paths.dir, "smoke"]);
  assert.equal(smoke.artifact, paths.smoke);

  assert.throws(
    () => planGame({ paths, noBuild: true }),
    /no está compilado/,
  );
  fs.rmSync(root, { recursive: true, force: true });
});

test("runPlan ejecuta los pasos en orden y se detiene al fallar", () => {
  const calls = [];
  const plan = {
    steps: [
      { label: "build", command: "make", args: ["all"], cwd: "/tmp" },
      { label: "play", command: "game", args: [], cwd: "/tmp" },
    ],
  };

  const ok = runPlan(plan, {
    spawn: (command, args, options) => {
      calls.push({ command, args, options });
      return { status: 0, signal: null };
    },
  });
  assert.equal(ok.code, 0);
  assert.deepEqual(
    calls.map((call) => call.command),
    ["make", "game"],
  );
  assert.equal(calls[0].options.stdio, "inherit");

  const stop = runPlan(plan, {
    spawn: (command) => ({ status: command === "make" ? 2 : 0, signal: null }),
  });
  assert.equal(stop.code, 2);
  assert.equal(stop.step, "build");

  const signal = runPlan(plan, {
    spawn: () => ({ status: null, signal: "SIGINT" }),
  });
  assert.equal(signal.code, 130);
});

test("runPlan --dry-run no lanza procesos", () => {
  let called = false;
  const result = runPlan(
    { steps: [{ label: "play", command: "game", args: [], cwd: "/tmp" }] },
    {
      dryRun: true,
      spawn: () => {
        called = true;
        return { status: 0 };
      },
    },
  );
  assert.equal(result.code, 0);
  assert.equal(called, false);
});
