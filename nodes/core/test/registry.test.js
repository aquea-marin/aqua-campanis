import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  RegistryError,
  findNode,
  loadRegistry,
  visibleNodes,
} from "../src/registry.js";

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-registry-"));

  const core = path.join(root, "core");
  fs.mkdirSync(core, { recursive: true });
  fs.writeFileSync(
    path.join(core, "node.json"),
    JSON.stringify({
      id: "core",
      name: "Core",
      summary: "Base",
      kind: "library",
      admin: false,
      deps: [],
    }),
  );

  const sentinel = path.join(root, "sentinel");
  fs.mkdirSync(path.join(sentinel, "bin"), { recursive: true });
  fs.writeFileSync(path.join(sentinel, "bin", "sentinel.js"), "console.log('x')\n");
  fs.writeFileSync(
    path.join(sentinel, "node.json"),
    JSON.stringify({
      id: "sentinel",
      name: "Sentinel",
      summary: "Auditoría",
      kind: "admin",
      admin: true,
      entry: "bin/sentinel.js",
      deps: ["core"],
      tags: ["seguridad"],
    }),
  );

  return { root, core, sentinel };
}

function writeManifest(dir, manifest) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "node.json"), JSON.stringify(manifest));
}

test("loadRegistry descubre, valida y ordena los nodos", () => {
  const { root } = fixture();
  const nodes = loadRegistry({ root });

  assert.deepEqual(
    nodes.map((node) => node.id),
    ["core", "sentinel"],
  );

  const sentinel = findNode(nodes, "sentinel");
  assert.equal(sentinel.admin, true);
  assert.equal(sentinel.runtime, "node");
  assert.ok(sentinel.entryPath.endsWith("bin/sentinel.js"));
  assert.ok(fs.existsSync(sentinel.entryPath));
  assert.deepEqual(sentinel.deps, ["core"]);
  assert.equal(findNode(nodes, "nope"), null);

  assert.deepEqual(
    visibleNodes(nodes).map((node) => node.id),
    ["core", "sentinel"],
  );

  fs.rmSync(root, { recursive: true, force: true });
});

test("loadRegistry rechaza dependencias inexistentes", () => {
  const { root } = fixture();
  writeManifest(path.join(root, "bad"), {
    id: "bad",
    name: "Bad",
    summary: "Dependencia rota",
    kind: "tool",
    entry: "index.js",
    deps: ["fantasma"],
  });
  fs.writeFileSync(path.join(root, "bad", "index.js"), "");

  assert.throws(() => loadRegistry({ root }), RegistryError);
  fs.rmSync(root, { recursive: true, force: true });
});

test("loadRegistry rechaza entry fuera de la carpeta", () => {
  const { root } = fixture();
  writeManifest(path.join(root, "escape"), {
    id: "escape",
    name: "Escape",
    summary: "Intento de salida",
    kind: "tool",
    entry: "../../evil.js",
  });
  fs.writeFileSync(path.join(root, "evil.js"), "");

  assert.throws(() => loadRegistry({ root }), /sale de la carpeta/);
  fs.rmSync(root, { recursive: true, force: true });
});

test("loadRegistry exige admin: true en nodos admin", () => {
  const { root } = fixture();
  writeManifest(path.join(root, "fake-admin"), {
    id: "fake-admin",
    name: "Fake",
    summary: "Sin marca admin",
    kind: "admin",
    entry: "index.js",
  });
  fs.writeFileSync(path.join(root, "fake-admin", "index.js"), "");

  assert.throws(() => loadRegistry({ root }), /declarar admin: true/);
  fs.rmSync(root, { recursive: true, force: true });
});

test("loadRegistry rechaza ids inválidos y duplicados", () => {
  const { root } = fixture();
  writeManifest(path.join(root, "malo"), {
    id: "Malo!",
    name: "Malo",
    summary: "Id inválido",
    kind: "tool",
    entry: "index.js",
  });
  fs.writeFileSync(path.join(root, "malo", "index.js"), "");

  assert.throws(() => loadRegistry({ root }), /id inválido/);
  fs.rmSync(root, { recursive: true, force: true });
});
