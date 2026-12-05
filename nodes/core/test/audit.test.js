import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { AuditError, AuditLog } from "../src/audit.js";

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-audit-"));
  return { dir, file: path.join(dir, "sub", "audit.log") };
}

test("AuditLog escribe JSONL y devuelve las últimas entradas", () => {
  const { dir, file } = tempFile();
  const log = new AuditLog({ file });

  log.append({ scope: "run", action: "atlas", status: "ok" });
  log.append({ scope: "admin", action: "sentinel", status: "denied" });

  const entries = log.tail(10);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].action, "atlas");
  assert.equal(entries[1].status, "denied");
  assert.equal(typeof entries[0].ts, "string");
  assert.equal(log.count(), 2);

  if (process.platform !== "win32") {
    const mode = fs.statSync(file).mode & 0o777;
    assert.equal(mode, 0o600);
  }

  fs.rmSync(dir, { recursive: true, force: true });
});

test("AuditLog tolera archivo inexistente y líneas corruptas", () => {
  const { dir, file } = tempFile();
  const log = new AuditLog({ file });

  assert.deepEqual(log.tail(5), []);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{"action":"uno"}\nno es json\n{"action":"dos"}\n');

  const entries = log.tail(10);
  assert.deepEqual(
    entries.map((entry) => entry.action),
    ["uno", "dos"],
  );

  fs.rmSync(dir, { recursive: true, force: true });
});

test("AuditLog informa de errores de lectura reales", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-audit-dir-"));
  const log = new AuditLog({ file: dir });
  assert.throws(() => log.tail(1), AuditError);
  fs.rmSync(dir, { recursive: true, force: true });
});
