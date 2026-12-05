import test, { after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/sentinel.js", import.meta.url));
const STATE = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-sentinel-"));

after(() => {
  fs.rmSync(STATE, { recursive: true, force: true });
});

function run(args) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
      AQUA_STATE_DIR: STATE,
    },
  });
}

test("la ayuda no exige root", () => {
  const result = run(["--help"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /solo root/);
});

test("sin root se niega y deja constancia", (t) => {
  if (process.geteuid?.() === 0) {
    t.skip("corre como root; la auditoría real se probaría aparte");
    return;
  }

  const result = run(["--json"]);
  assert.equal(result.status, 77);
  assert.match(result.stderr, /requiere root/);

  const log = path.join(STATE, "audit.log");
  assert.ok(fs.existsSync(log));
  const entries = fs
    .readFileSync(log, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  assert.ok(
    entries.some(
      (entry) => entry.action === "sentinel" && entry.status === "denied",
    ),
  );
});

test("rechaza opciones desconocidas", () => {
  const result = run(["--nope"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /opción desconocida/);
});
