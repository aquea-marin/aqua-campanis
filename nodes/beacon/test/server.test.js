import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { AuditLog } from "@aqua/core";
import { createBeacon, statusPayload } from "../src/server.js";

const REGISTRY = [
  {
    id: "core",
    name: "Core",
    version: "0.1.0",
    summary: "Base",
    kind: "library",
    admin: false,
    hidden: false,
    runnable: false,
    deps: [],
    tags: [],
  },
  {
    id: "sentinel",
    name: "Sentinel",
    version: "0.1.0",
    summary: "Auditoría",
    kind: "admin",
    admin: true,
    hidden: false,
    runnable: true,
    deps: ["core"],
    tags: ["seguridad"],
  },
];

function tempAudit() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-beacon-"));
  const audit = new AuditLog({ file: path.join(dir, "audit.log") });
  audit.append({ scope: "admin", action: "sentinel", status: "start" });
  audit.append({ scope: "admin", action: "sentinel", status: "ok" });
  return { dir, audit };
}

async function withServer(fn) {
  const { dir, audit } = tempAudit();
  const server = createBeacon({
    registry: REGISTRY,
    audit,
    env: { USER: "prueba", PATH: process.env.PATH },
    startedAt: Date.now() - 65_000,
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base, audit);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("statusPayload resume identidad, nodos y auditoría", () => {
  const { dir, audit } = tempAudit();
  const payload = statusPayload({
    registry: REGISTRY,
    audit,
    env: { USER: "prueba" },
    startedAt: Date.now() - 5_000,
  });

  assert.equal(payload.brand, "Aqua Campanis");
  assert.match(payload.watermark, /proyecto fan no oficial/);
  assert.equal(payload.nodes.length, 2);
  assert.equal(payload.counts.nodes, 2);
  assert.equal(payload.counts.admin, 1);
  assert.equal(payload.counts.services, 0);
  assert.equal(payload.audit.length, 2);
  assert.equal(payload.auditPath, audit.path);
  assert.ok(payload.uptimeSeconds >= 5);

  fs.rmSync(dir, { recursive: true, force: true });
});

test("el panel sirve la interfaz y las APIs", async () => {
  await withServer(async (base) => {
    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html/);
    assert.match(page.headers.get("content-security-policy"), /default-src 'self'/);
    const html = await page.text();
    assert.match(html, /BEACON/);
    assert.match(html, /proyecto fan no oficial/);

    const css = await fetch(`${base}/assets/styles.css`);
    assert.equal(css.status, 200);
    assert.match(css.headers.get("content-type"), /text\/css/);

    const js = await fetch(`${base}/assets/app.js`);
    assert.equal(js.status, 200);
    assert.match(js.headers.get("content-type"), /javascript/);

    const health = await (await fetch(`${base}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.ok(health.uptimeSeconds >= 60, `uptime ${health.uptimeSeconds}`);

    const status = await (await fetch(`${base}/api/status`)).json();
    assert.equal(status.counts.nodes, 2);
    assert.equal(typeof status.identity.user, "string");
    assert.ok(status.identity.user.length > 0);
    assert.ok(
      ["root", "nopasswd", "password", "blocked", "missing"].includes(
        status.identity.sudo,
      ),
    );
    assert.equal(status.audit.length, 2);

    const nodes = await (await fetch(`${base}/api/nodes`)).json();
    assert.equal(nodes.nodes.length, 2);
    assert.match(nodes.watermark, /proyecto fan no oficial/);

    const audit = await (await fetch(`${base}/api/audit?limit=1`)).json();
    assert.equal(audit.entries.length, 1);
    assert.equal(audit.entries[0].status, "ok");
  });
});

test("métodos, rutas y límites no permitidos", async () => {
  await withServer(async (base) => {
    const post = await fetch(`${base}/api/status`, { method: "POST" });
    assert.equal(post.status, 405);

    const missing = await fetch(`${base}/nope`);
    assert.equal(missing.status, 404);

    const audit = await (await fetch(`${base}/api/audit?limit=9999`)).json();
    assert.equal(audit.entries.length, 2);
  });
});

test("el stream SSE envía el estado inicial", async () => {
  await withServer(async (base) => {
    const controller = new AbortController();
    const response = await fetch(`${base}/events`, { signal: controller.signal });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /text\/event-stream/);

    const reader = response.body.getReader();
    const { value } = await reader.read();
    const text = new TextDecoder().decode(value);
    assert.match(text, /event: status/);
    assert.match(text, /Aqua Campanis/);

    await reader.cancel();
    controller.abort();
  });
});
