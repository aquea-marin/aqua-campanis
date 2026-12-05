import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { RunnerError, buildCommand, runNode } from "../src/runner.js";

function tempScript(source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-runner-"));
  const file = path.join(dir, "script.js");
  fs.writeFileSync(file, source);
  return { dir, file };
}

test("buildCommand usa node y el entry del nodo", () => {
  const node = {
    id: "demo",
    runtime: "node",
    dir: "/tmp/demo",
    entryPath: "/tmp/demo/bin/demo.js",
    runnable: true,
  };
  const command = buildCommand(node, ["--flag"]);
  assert.equal(command.command, process.execPath);
  assert.deepEqual(command.args, ["/tmp/demo/bin/demo.js", "--flag"]);
  assert.equal(command.cwd, "/tmp/demo");
});

test("buildCommand soporta runtime exec", () => {
  const node = {
    id: "demo",
    runtime: "exec",
    dir: "/tmp/demo",
    exec: ["printf", "%s"],
    runnable: true,
  };
  const command = buildCommand(node, ["hola"]);
  assert.equal(command.command, "printf");
  assert.deepEqual(command.args, ["%s", "hola"]);
});

test("buildCommand rechaza bibliotecas y nodos no ejecutables", () => {
  assert.throws(
    () => buildCommand({ id: "core", runtime: "node", entryPath: null }),
    RunnerError,
  );
  assert.throws(
    () =>
      buildCommand({
        id: "oculto",
        runtime: "node",
        entryPath: "/tmp/x.js",
        runnable: false,
      }),
    /no se ejecuta/,
  );
});

test("runNode ejecuta y devuelve el código de salida", async () => {
  const { dir, file } = tempScript("process.exit(7);\n");
  const result = await runNode(
    {
      id: "salida",
      runtime: "node",
      dir,
      entryPath: file,
      runnable: true,
      admin: false,
    },
    [],
    { stdio: "ignore" },
  );
  assert.equal(result.code, 7);
  assert.equal(result.node, "salida");
  fs.rmSync(dir, { recursive: true, force: true });
});

test("runNode --dry-run no ejecuta nada", async () => {
  const result = await runNode(
    {
      id: "seco",
      runtime: "node",
      dir: "/tmp",
      entryPath: "/tmp/seco.js",
      runnable: true,
    },
    ["--x"],
    { dryRun: true },
  );
  assert.equal(result.dryRun, true);
  assert.equal(result.command, process.execPath);
});
