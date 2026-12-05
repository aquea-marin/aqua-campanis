import test, { after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/aqua.js", import.meta.url));
const STATE = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-cli-"));

after(() => {
  fs.rmSync(STATE, { recursive: true, force: true });
});

function run(args, extraEnv = {}) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      NO_COLOR: "1",
      AQUA_STATE_DIR: STATE,
      ...extraEnv,
    },
  });
}

test("list muestra los nodos y respeta NO_COLOR", () => {
  const result = run(["list"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /AQUA CAMPANIS/);
  assert.match(result.stdout, /atlas/);
  assert.match(result.stdout, /sentinel/);
  assert.match(result.stdout, /root/);
  assert.ok(!result.stdout.includes("\x1b["));
  assert.ok(!result.stdout.includes("launcher"), "launcher está oculto");
});

test("list --all incluye nodos internos", () => {
  const result = run(["list", "--all"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /launcher/);
});

test("info describe un nodo y falla con ids inexistentes", () => {
  const ok = run(["info", "atlas"]);
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /Atlas/);
  assert.match(ok.stdout, /grafo SVG/);
  assert.match(ok.stdout, /Carpeta/);

  const missing = run(["info", "nope"]);
  assert.equal(missing.status, 2);
});

test("run --dry-run muestra el comando sin ejecutarlo", () => {
  const result = run(["run", "atlas", "--dry-run"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /plan atlas/);
  assert.match(result.stdout, /bin\/atlas\.js/);
});

test("un bloqueo admin rechaza run pero deja consultar", () => {
  const lock = path.join(STATE, "admin.lock");
  fs.mkdirSync(STATE, { recursive: true });
  fs.writeFileSync(
    lock,
    JSON.stringify({
      pid: process.pid,
      action: "sentinel",
      started: new Date().toISOString(),
    }),
  );

  try {
    const blocked = run(["run", "atlas"]);
    assert.equal(blocked.status, 75);
    assert.match(blocked.stderr, /operación admin en curso/);

    const list = run(["list"]);
    assert.equal(list.status, 0);
    assert.match(list.stdout, /Atlas/);

    const admin = run(["admin"]);
    assert.equal(admin.status, 0);
    assert.match(admin.stdout, /activo pid/);
  } finally {
    fs.rmSync(lock, { force: true });
  }
});

test("las bibliotecas y nodos internos no se ejecutan", () => {
  const library = run(["run", "core"]);
  assert.equal(library.status, 2);

  const hidden = run(["run", "launcher"]);
  assert.equal(hidden.status, 2);
});

test("sentinel exige root de verdad y deja auditoría", (t) => {
  if (process.geteuid?.() === 0) {
    t.skip("el test corre como root; la puerta admin está abierta");
    return;
  }

  const denied = run(["sentinel"]);
  assert.equal(denied.status, 77);
  assert.match(denied.stderr, /requiere root/);

  const audit = run(["audit", "--json"]);
  assert.equal(audit.status, 0);
  const entries = JSON.parse(audit.stdout);
  assert.ok(
    entries.some(
      (entry) => entry.action === "sentinel" && entry.status === "denied",
    ),
  );
});

test("admin muestra la identidad y el estado del bloqueo", () => {
  const result = run(["admin"]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Modo admin/);
  assert.match(result.stdout, /Sudo/);
  assert.match(result.stdout, /Bloqueo/);
});

test("un comando desconocido sale con código 2", () => {
  const result = run(["no-existe"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Comando desconocido/);
});
