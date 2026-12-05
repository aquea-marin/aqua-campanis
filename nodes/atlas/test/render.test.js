import test from "node:test";
import assert from "node:assert/strict";

import { buildGraph } from "../src/graph.js";
import { layoutGraph } from "../src/layout.js";
import { renderHtml, renderSvg, xmlEscape } from "../src/render.js";

const nodes = [
  { id: "core", name: "Core", summary: "Base", kind: "library", deps: [], tags: [] },
  { id: "sentinel", name: "Sentinel", summary: "Auditoría root", kind: "admin", admin: true, deps: ["core"], tags: ["seguridad"] },
  { id: "atlas", name: "Atlas & <grafo>", summary: "Grafo", kind: "tool", deps: ["core"], tags: [] },
];

test("renderSvg incluye nodos, aristas, marca y ningún NaN", () => {
  const graph = buildGraph(nodes);
  const layout = layoutGraph(graph);
  const svg = renderSvg(graph, layout, { generatedAt: "2026-12-05T12:00:00.000Z" });

  assert.match(svg, /^<svg/);
  assert.match(svg, /AQUA ATLAS/);
  assert.match(svg, /Sentinel/);
  assert.match(svg, /Atlas &amp; &lt;grafo&gt;/);
  assert.ok(!svg.includes("NaN"));
  assert.match(svg, /Aqua Campanis · proyecto fan no oficial/);
});

test("renderHtml incrusta el SVG y una tabla", () => {
  const graph = buildGraph(nodes);
  const layout = layoutGraph(graph);
  const svg = renderSvg(graph, layout);
  const html = renderHtml({ graph, svg, generatedAt: "2026-12-05T12:00:00.000Z" });

  assert.match(html, /<!doctype html>/);
  assert.match(html, /<svg/);
  assert.match(html, /<table>/);
  assert.match(html, /Sentinel/);
  assert.match(html, /proyecto fan no oficial/);
});

test("xmlEscape neutraliza los caracteres peligrosos", () => {
  assert.equal(
    xmlEscape(`<a href="x">'&'</a>`),
    "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;",
  );
});
