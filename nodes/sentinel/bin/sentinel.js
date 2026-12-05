#!/usr/bin/env node
import {
  AuditLog,
  NODE_WATERMARK,
  assertAdmin,
  colorsEnabled,
  lockFile,
  palette,
  withAdminLock,
} from "@aqua/core";

import { runAudit } from "../src/audit.js";
import { SEVERITY_ORDER } from "../src/checks.js";

function help(out) {
  out.write(`aqua-sentinel · auditoría del sistema (solo root)

Uso: sentinel [--json] [--verbose]

  --json      Salida JSON completa
  --verbose   Incluye la evidencia de cada hallazgo
  -h, --help  Esta ayuda

Requiere euid 0. Si no eres root, el intento queda registrado y sale con 77.
`);
}

function parseArgs(argv) {
  let json = false;
  let verbose = false;

  for (const arg of argv) {
    if (arg === "-h" || arg === "--help") return { help: true };
    if (arg === "--json") json = true;
    else if (arg === "--verbose") verbose = true;
    else throw new Error(`opción desconocida: ${arg}`);
  }

  return { json, verbose };
}

function severityStyle(p, severity) {
  if (severity === "critical") return p.coral("CRÍTICO");
  if (severity === "warning") return p.yellow("AVISO");
  if (severity === "info") return p.blue("INFO");
  return p.green("OK");
}

function printReport(report, p, verbose) {
  const bar = "█".repeat(Math.round(report.score / 10)).padEnd(10, "░");
  process.stdout.write(
    `${p.cyan("✦")} ${p.bold("SENTINEL")} ${p.muted("· auditoría del sistema")}\n` +
      `  ${p.muted(`${report.host} · ${report.kernel} · ${report.generatedAt.slice(0, 19).replace("T", " ")}`)}\n` +
      `  ${p.muted("Puntuación")} ${p.bold(`${report.score}/100`)} ${p.aqua(bar)}  ` +
      `${p.coral(`${report.critical} crítico(s)`)} · ${p.yellow(`${report.warning} aviso(s)`)}\n\n`,
  );

  const findings = [...report.findings].sort(
    (a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity),
  );

  for (const item of findings) {
    process.stdout.write(
      `  [${severityStyle(p, item.severity)}] ${p.bold(item.title)}\n` +
        `        ${p.muted(item.summary)}\n`,
    );
    if (verbose && item.evidence.length) {
      for (const line of item.evidence) {
        process.stdout.write(`        ${p.muted("·")} ${line}\n`);
      }
    }
  }

  process.stdout.write(
    `\n  ${p.muted(`registro ${report.auditPath}`)}\n` +
      `${p.muted(NODE_WATERMARK)}\n`,
  );
}

async function main(argv = process.argv.slice(2)) {
  const p = palette(colorsEnabled());
  let options;

  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 2;
  }

  if (options.help) {
    help(process.stdout);
    return 0;
  }

  const audit = new AuditLog();

  try {
    assertAdmin({
      action: "sentinel",
      audit,
      hint: "sudo -E node nodes/launcher/bin/aqua.js sentinel",
    });
  } catch (error) {
    process.stderr.write(`✖ ${error.message}\n`);
    return 77;
  }

  try {
    const report = await withAdminLock(
      { file: lockFile(), action: "sentinel" },
      async () => {
        audit.append({
          scope: "admin",
          action: "sentinel",
          status: "start",
          detail: "auditoría del sistema",
        });

        const result = runAudit();

        audit.append({
          scope: "admin",
          action: "sentinel",
          status: result.ok ? "ok" : "warning",
          detail: `score=${result.score} critical=${result.critical} warning=${result.warning}`,
        });

        return result;
      },
    );

    if (options.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      printReport(report, p, options.verbose);
    }

    return report.ok ? 0 : 1;
  } catch (error) {
    try {
      audit.append({
        scope: "admin",
        action: "sentinel",
        status: "error",
        detail: error.message,
      });
    } catch {
      // Si el registro falla, el error original sigue siendo el importante.
    }

    if (error.code === "ADMIN_LOCKED") {
      process.stderr.write(`✖ ${error.message}\n`);
      return 75;
    }

    process.stderr.write(`✖ ${error.message}\n`);
    return 1;
  }
}

process.exitCode = await main();
