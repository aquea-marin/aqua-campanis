import test from "node:test";
import assert from "node:assert/strict";

import {
  PALETTE_NAMES,
  forge,
  renderSvg,
  renderText,
  toJSON,
} from "../src/index.js";

test("forge es determinista y simétrico", () => {
  const a = forge("aqua campanis", { size: 11, palette: "abyss" });
  const b = forge("aqua campanis", { size: 11, palette: "abyss" });

  assert.deepEqual(a, b);
  assert.equal(a.grid.length, 11);
  for (const row of a.grid) {
    assert.equal(row.length, 11);
    assert.equal(row, [...row].reverse().join(""));
  }
  assert.ok(a.grid.join("").trim().length >= 2);
  assert.match(a.hash, /^[0-9a-f]{8}$/);
});

test("semillas distintas producen sigilos distintos", () => {
  const a = forge("uno");
  const b = forge("dos");
  assert.notDeepEqual(a.grid, b.grid);
});

test("valida tamaño y paleta", () => {
  assert.throws(() => forge("x", { size: 10 }), RangeError);
  assert.throws(() => forge("x", { size: 3 }), RangeError);
  assert.throws(() => forge("x", { palette: "neón" }), RangeError);
  for (const palette of PALETTE_NAMES) {
    assert.doesNotThrow(() => forge("x", { palette }));
  }
});

test("renderText devuelve el grid y toJSON incluye la semilla", () => {
  const result = forge("marea");
  const rows = renderText(result).split("\n");
  assert.equal(rows.length, 11);
  assert.deepEqual(rows, result.grid);

  const json = JSON.parse(toJSON(result));
  assert.equal(json.seed, "marea");
  assert.equal(json.grid.length, 11);
});

test("renderSvg escapa la semilla y lleva marca de agua", () => {
  const result = forge("<marea & luna>", { palette: "coral" });
  const svg = renderSvg(result);
  assert.match(svg, /^<svg/);
  assert.match(svg, /&lt;marea &amp; luna&gt;/);
  assert.match(svg, /Aqua Campanis · proyecto fan no oficial/);
  assert.ok(!svg.includes("NaN"));
});
