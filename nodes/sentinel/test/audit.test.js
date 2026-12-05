import test from "node:test";
import assert from "node:assert/strict";

import { runAudit } from "../src/audit.js";

const SAFE_FILES = {
  "/etc/passwd": [
    "root:x:0:0:root:/root:/bin/bash",
    "sysadmin:x:1000:1000::/home/sysadmin:/bin/bash",
  ].join("\n"),
  "/etc/sudoers": "root ALL=(ALL:ALL) ALL\n",
  "/etc/ssh/sshd_config": "PermitRootLogin no\nPasswordAuthentication no\n",
};

const BAD_FILES = {
  "/etc/passwd": [
    "root:x:0:0:root:/root:/bin/bash",
    "toor:x:0:0::/root:/bin/bash",
  ].join("\n"),
  "/etc/sudoers": "%sudo ALL=(ALL) NOPASSWD: ALL\n",
  "/etc/ssh/sshd_config": "PermitRootLogin yes\nPasswordAuthentication yes\n",
};

function statFor(auditPath, { bad = false } = {}) {
  return (file) => {
    if (file === "/tmp" || file === "/var/tmp" || file === "/dev/shm") {
      const mode = bad && file === "/var/tmp" ? 0o777 : 0o1777;
      return { mode, isDirectory: () => true, isFile: () => false };
    }
    if (file === "/usr/local/bin") {
      return { mode: bad ? 0o777 : 0o755, isDirectory: () => true, isFile: () => false };
    }
    if (file === "/usr/bin" || file === "/bin") {
      return { mode: 0o755, isDirectory: () => true, isFile: () => false };
    }
    if (file === auditPath) {
      return { mode: 0o600, isDirectory: () => false, isFile: () => true };
    }
    throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
  };
}

function execFor({ bad = false } = {}) {
  return (command) => {
    if (command === "ss") {
      return bad
        ? "tcp LISTEN 0 4096 0.0.0.0:3306 0.0.0.0:*\n"
        : "tcp LISTEN 0 4096 127.0.0.1:631 0.0.0.0:*\n";
    }
    if (command === "ufw") return bad ? "Status: inactive\n" : "Status: active\n";
    return null;
  };
}

test("runAudit devuelve un informe limpio con datos seguros", () => {
  const auditPath = "/home/sysadmin/.local/state/aqua-capanis/audit.log";
  const report = runAudit({
    readFile: (file) => SAFE_FILES[file],
    exec: execFor(),
    stat: statFor(auditPath),
    env: { PATH: "/usr/local/bin:/usr/bin:/bin" },
    auditPath,
  });

  assert.equal(report.ok, true);
  assert.equal(report.score, 100);
  assert.equal(report.critical, 0);
  assert.equal(report.warning, 0);
  assert.equal(report.findings.length, 8);
  assert.ok(report.findings.every((item) => item.severity !== "critical"));
  assert.equal(report.auditPath, auditPath);
});

test("runAudit acumula hallazgos graves y baja la puntuación", () => {
  const auditPath = "/tmp/audit.log";
  const report = runAudit({
    readFile: (file) => BAD_FILES[file],
    exec: execFor({ bad: true }),
    stat: statFor(auditPath, { bad: true }),
    env: { PATH: "/usr/local/bin:/usr/bin:/bin" },
    auditPath,
  });

  assert.equal(report.ok, false);
  assert.ok(report.critical >= 1);
  assert.ok(report.warning >= 1);
  assert.ok(report.score < 100);

  const root = report.findings.find((item) => item.id === "root-accounts");
  assert.equal(root.severity, "critical");
  const ssh = report.findings.find((item) => item.id === "ssh");
  assert.equal(ssh.severity, "warning");
});

test("runAudit tolera fuentes ausentes", () => {
  const auditPath = "/no/existe/audit.log";
  const report = runAudit({
    readFile: () => {
      throw new Error("sin lectura");
    },
    exec: () => {
      throw new Error("sin comando");
    },
    stat: () => {
      throw new Error("sin stat");
    },
    env: { PATH: "" },
    auditPath,
  });

  assert.equal(report.ok, true);
  assert.equal(report.findings.find((item) => item.id === "root-accounts").severity, "info");
  assert.equal(report.findings.find((item) => item.id === "ports").severity, "info");
});
