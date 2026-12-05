import test from "node:test";
import assert from "node:assert/strict";

import { buildGraph } from "../src/graph.js";

const nodes = [
  {
    id: "core",
    name: "Core",
    summary: "Base",
    kind: "library",
    admin: false,
    deps: [],
    tags: [],
  },
  {
    id: "sentinel",
    name: "Sentinel",
    summary: "Auditoría",
    kind: "admin",
    admin: true,
    deps: ["core"],
    tags: ["seguridad"],
  },
  {
    id: "atlas",
    name: "Atlas",
    summary: "Grafo",
    kind: "tool",
    admin: false,
    deps: ["core", "sentinel"],
    tags: [],
  },
];

test("buildGraph conserva nodos y aristas", () => {
  const graph = buildGraph(nodes);
  assert.equal(graph.counts.nodes, 3);
  assert.equal(graph.counts.edges, 3);
  assert.equal(graph.counts.admin, 1);
  assert.equal(graph.counts.libraries, 1);
  assert.deepEqual(graph.edges, [
    { from: "sentinel", to: "core", admin: true },
    { from: "atlas", to: "core", admin: false },
    { from: "atlas", to: "sentinel", admin: false },
  ]);
});

test("buildGraph copia los arrays para no mutar el registro", () => {
  const graph = buildGraph(nodes);
  graph.nodes[0].deps.push("x");
  assert.deepEqual(nodes[0].deps, []);
});
