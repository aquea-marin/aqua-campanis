import fs from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";

import { auditFile, identity } from "@aqua/core";
import {
  SEVERITY_WEIGHT,
  checkAuditFile,
  checkFirewall,
  checkListeningPorts,
  checkPathWritable,
  checkRootAccounts,
  checkSshConfig,
  checkSudoers,
  checkTempDirs,
} from "./checks.js";

/**
 * Auditoría de solo lectura. Todas las fuentes son inyectables para poder
 * probar los checks sin tocar el sistema real.
 */
export function runAudit(options = {}) {
  const {
    readFile = (file) => fs.readFileSync(file, "utf8"),
    exec = (command, args) =>
      execFileSync(command, args, {
        encoding: "utf8",
        timeout: 2500,
        stdio: ["ignore", "pipe", "ignore"],
      }),
    stat = (file) => fs.statSync(file),
    env = process.env,
    auditPath = auditFile(env),
  } = options;

  const safeRead = (file) => {
    try {
      return readFile(file);
    } catch {
      return null;
    }
  };

  const safeExec = (command, args) => {
    try {
      return exec(command, args);
    } catch {
      return null;
    }
  };

  const passwd = safeRead("/etc/passwd");
  const sudoers = safeRead("/etc/sudoers");
  const ssh = safeRead("/etc/ssh/sshd_config");
  const sockets = safeExec("ss", ["-lntup"]) ?? safeExec("ss", ["-lntu"]);
  const ufw = safeExec("ufw", ["status"]);

  const findings = [
    checkRootAccounts(passwd),
    checkSudoers(sudoers),
    checkSshConfig(ssh),
    checkListeningPorts(sockets),
    checkPathWritable(env.PATH ?? "", stat),
    checkTempDirs(stat),
    checkFirewall(ufw),
    checkAuditFile(stat, auditPath),
  ];

  const penalty = findings.reduce(
    (total, item) => total + (SEVERITY_WEIGHT[item.severity] ?? 0),
    0,
  );
  const critical = findings.filter((item) => item.severity === "critical").length;
  const warning = findings.filter((item) => item.severity === "warning").length;

  return {
    generatedAt: new Date().toISOString(),
    host: os.hostname(),
    kernel: os.release(),
    user: identity(env),
    auditPath,
    score: Math.max(0, 100 - penalty),
    critical,
    warning,
    ok: critical === 0,
    findings,
  };
}
