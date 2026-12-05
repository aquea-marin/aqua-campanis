import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  formatBytes,
  formatUptime,
  parseMeminfo,
  parseOsRelease,
  rows,
} from "../src/info.js";
import { render, toJSON, LOGO } from "../src/render.js";
import { WATERMARK } from "../src/brand.js";

const CLI = fileURLToPath(new URL("../bin/aqua-fetch.js", import.meta.url));

test("parseMeminfo convierte kB a bytes", () => {
  const info = parseMeminfo("MemTotal:       16384000 kB\nMemAvailable:    4096000 kB\n");
  assert.equal(info.MemTotal, 16_384_000 * 1024);
  assert.equal(info.MemAvailable, 4_096_000 * 1024);
});

test("formatBytes usa unidades binarias", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(1024), "1.0 KiB");
  assert.equal(formatBytes(1024 ** 3 * 3.5), "3.5 GiB");
});

test("formatUptime resume días, horas y minutos", () => {
  assert.equal(formatUptime(0), "0m");
  assert.equal(formatUptime(90), "1m");
  assert.equal(formatUptime(3_600 + 60), "1h 1m");
  assert.equal(formatUptime(86_400 * 2 + 3_600 * 5 + 60 * 7), "2d 5h 7m");
});

test("parseOsRelease limpia comillas", () => {
  const map = parseOsRelease('NAME="Pop!_OS"\nVERSION_ID="22.04"\n');
  assert.equal(map.NAME, "Pop!_OS");
  assert.equal(map.VERSION_ID, "22.04");
});

test("rows descarta valores vacíos", () => {
  const result = rows({
    os: "Linux",
    kernel: "6.0",
    uptime: "1h",
    shell: "bash",
    terminal: "xterm",
    cpu: { label: "CPU" },
    memory: null,
    disk: null,
    desktop: null,
    resolution: null,
    node: "v26",
  });
  assert.ok(result.some(([label]) => label === "OS"));
  assert.ok(!result.some(([label]) => label === "Memoria"));
});

test("render sin color incluye marca de agua y logo", () => {
  const info = {
    title: "sysadmin@pop-os",
    rows: [["OS", "Pop!_OS"]],
  };
  const output = render(info, { color: false, logo: true });
  assert.match(output, /Aqua Campanis/);
  assert.ok(output.includes(WATERMARK));
  assert.ok(output.includes(LOGO[0].text.trim()));
});

test("toJSON expone la marca de agua", () => {
  const json = JSON.parse(
    toJSON({ host: { title: "a@b" }, os: "Linux", cpu: {}, node: "v26" }),
  );
  assert.equal(json.watermark, WATERMARK);
  assert.equal(json.os, "Linux");
});

test("CLI --plain no emite ANSI y muestra la marca", () => {
  const out = execFileSync(process.execPath, [CLI, "--plain"], {
    encoding: "utf8",
  });
  assert.ok(!out.includes("\x1b["), "no debe haber secuencias ANSI");
  assert.ok(out.includes(WATERMARK));
});

test("CLI --json produce JSON válido", () => {
  const out = execFileSync(process.execPath, [CLI, "--json"], {
    encoding: "utf8",
  });
  const json = JSON.parse(out);
  assert.equal(json.watermark, WATERMARK);
  assert.ok(json.os);
});

test("CLI rechaza opciones desconocidas con código 2", () => {
  const result = spawnSync(process.execPath, [CLI, "--no-existe"], {
    encoding: "utf8",
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /opción desconocida/);
});
