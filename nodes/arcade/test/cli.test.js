import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/arcade.js", import.meta.url));

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" },
  });
}

test("la ayuda no compila ni abre el juego", () => {
  const result = run(["--help"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Aqua Drift/);
});

test("--dry-run muestra el plan y el modo", () => {
  const result = run(["--dry-run"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /AQUA ARCADE/);
  assert.match(result.stdout, /modo/);
  assert.match(result.stdout, /plan/);
  assert.match(result.stdout, /play/);
  assert.match(result.stdout, /proyecto fan no oficial/);
});

test("las opciones inválidas salen con código 2", () => {
  const conflict = run(["--build", "--no-build"]);
  assert.equal(conflict.status, 2);
  assert.match(conflict.stderr, /contradicen/);
});
