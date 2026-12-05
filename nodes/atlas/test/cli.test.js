import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/atlas.js", import.meta.url));

test("la CLI genera atlas.svg, atlas.html y atlas.json", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-atlas-"));
  const result = spawnSync(
    process.execPath,
    [CLI, "--out", out, "--quiet"],
    { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } },
  );

  assert.equal(result.status, 0, result.stderr);
  for (const name of ["atlas.svg", "atlas.html", "atlas.json"]) {
    const file = path.join(out, name);
    assert.ok(fs.existsSync(file), `falta ${name}`);
    assert.ok(fs.statSync(file).size > 200, `${name} está vacío`);
  }

  const data = JSON.parse(fs.readFileSync(path.join(out, "atlas.json"), "utf8"));
  assert.ok(data.counts.nodes >= 6);
  assert.ok(data.counts.admin >= 1);
  assert.ok(data.layout.every((node) => Number.isFinite(node.x)));

  fs.rmSync(out, { recursive: true, force: true });
});

test("la CLI rechaza opciones desconocidas", () => {
  const result = spawnSync(process.execPath, [CLI, "--nope"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /opción desconocida/);
});
