import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/forge.js", import.meta.url));

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: { ...process.env, NO_COLOR: "1" },
  });
}

test("la CLI imprime un sigilo determinista", () => {
  const a = run(["marea"]);
  const b = run(["marea"]);
  assert.equal(a.status, 0);
  assert.equal(a.stdout, b.stdout);
  assert.match(a.stdout, /FORGE/);
  assert.match(a.stdout, /proyecto fan no oficial/);
});

test("la CLI produce JSON válido y SVG", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-forge-"));
  const svg = path.join(dir, "sigilo.svg");

  const json = run(["luna", "--size", "15", "--palette", "gold", "--json"]);
  assert.equal(json.status, 0);
  const data = JSON.parse(json.stdout);
  assert.equal(data.seed, "luna");
  assert.equal(data.size, 15);
  assert.equal(data.palette, "gold");

  const file = run(["luna", "--svg", svg]);
  assert.equal(file.status, 0);
  assert.ok(fs.existsSync(svg));
  assert.match(fs.readFileSync(svg, "utf8"), /AQUA FORGE/);

  fs.rmSync(dir, { recursive: true, force: true });
});

test("la CLI rechaza tamaños y paletas inválidas", () => {
  assert.equal(run(["x", "--size", "10"]).status, 2);
  assert.equal(run(["x", "--palette", "neon"]).status, 2);
});
