import test from "node:test";
import assert from "node:assert/strict";

import { buildGraph } from "../src/graph.js";
import { layoutGraph } from "../src/layout.js";

const nodes = [
  { id: "core", name: "Core", summary: "Base", kind: "library", deps: [], tags: [] },
  { id: "a", name: "A", summary: "A", kind: "tool", deps: ["core"], tags: [] },
  { id: "b", name: "B", summary: "B", kind: "service", deps: ["core"], tags: [] },
  { id: "c", name: "C", summary: "C", kind: "admin", admin: true, deps: ["core"], tags: [] },
];

test("layoutGraph pone core en el centro y el resto en el anillo", () => {
  const layout = layoutGraph(buildGraph(nodes), { width: 1000, height: 700 });
  assert.equal(layout.width, 1000);
  assert.equal(layout.height, 700);

  const core = layout.nodes.find((node) => node.id === "core");
  assert.equal(core.x, 500);
  assert.equal(core.y, 350);

  for (const node of layout.nodes) {
    assert.ok(Number.isFinite(node.x));
    assert.ok(Number.isFinite(node.y));
    assert.ok(node.x >= 0 && node.x <= 1000);
    assert.ok(node.y >= 0 && node.y <= 700);
  }
});

test("layoutGraph es determinista", () => {
  const graph = buildGraph(nodes);
  assert.deepEqual(layoutGraph(graph), layoutGraph(graph));
});
