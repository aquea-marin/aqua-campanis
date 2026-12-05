import test from "node:test";
import assert from "node:assert/strict";

import {
  checkAuditFile,
  checkFirewall,
  checkListeningPorts,
  checkPathWritable,
  checkRootAccounts,
  checkSshConfig,
  checkSudoers,
  checkTempDirs,
  parseListeners,
  parsePasswd,
} from "../src/checks.js";

const PASSWD_SAFE = [
  "root:x:0:0:root:/root:/bin/bash",
  "sysadmin:x:1000:1000::/home/sysadmin:/bin/bash",
].join("\n");

const PASSWD_BAD = [
  "root:x:0:0:root:/root:/bin/bash",
  "toor:x:0:0::/root:/bin/bash",
  "sysadmin:x:1000:1000::/home/sysadmin:/bin/bash",
].join("\n");

function statMap(map) {
  return (file) => {
    if (!(file in map)) throw Object.assign(new Error("ENOENT"), { code: "ENOENT" });
    const value = map[file];
    return {
      mode: value,
      isDirectory: () => true,
      isFile: () => true,
    };
  };
}

test("parsePasswd y cuentas root", () => {
  const users = parsePasswd(PASSWD_SAFE);
  assert.equal(users.length, 2);
  assert.equal(users[0].name, "root");

  assert.equal(checkRootAccounts(PASSWD_SAFE).severity, "ok");
  const bad = checkRootAccounts(PASSWD_BAD);
  assert.equal(bad.severity, "critical");
  assert.match(bad.summary, /toor/);
  assert.equal(checkRootAccounts(null).severity, "info");
});

test("sudoers detecta NOPASSWD", () => {
  assert.equal(
    checkSudoers("root ALL=(ALL:ALL) ALL\n").severity,
    "ok",
  );
  const bad = checkSudoers("%sudo ALL=(ALL) NOPASSWD: ALL\n");
  assert.equal(bad.severity, "warning");
  assert.match(bad.summary, /NOPASSWD/);
  assert.equal(checkSudoers(null).severity, "info");
});

test("SSH detecta root y contraseñas", () => {
  assert.equal(
    checkSshConfig("PermitRootLogin no\nPasswordAuthentication no\n").severity,
    "ok",
  );
  const bad = checkSshConfig(
    "PermitRootLogin yes\nPasswordAuthentication yes\n",
  );
  assert.equal(bad.severity, "warning");
  assert.equal(bad.evidence.length, 2);
  assert.equal(checkSshConfig(null).severity, "info");
});

test("parseListeners y puertos sensibles", () => {
  const sample = [
    "tcp LISTEN 0 4096 127.0.0.1:631 0.0.0.0:*",
    "tcp LISTEN 0 4096 0.0.0.0:22 0.0.0.0:*",
    "tcp LISTEN 0 4096 [::]:3306 [::]:*",
  ].join("\n");

  const listeners = parseListeners(sample);
  assert.equal(listeners.length, 3);
  assert.equal(listeners.filter((item) => item.exposed).length, 2);

  const bad = checkListeningPorts(sample);
  assert.equal(bad.severity, "warning");
  assert.match(bad.summary, /3306/);

  const safe = checkListeningPorts(
    "tcp LISTEN 0 4096 127.0.0.1:631 0.0.0.0:*",
  );
  assert.equal(safe.severity, "ok");
  assert.equal(checkListeningPorts(null).severity, "info");
});

test("PATH y temporales detectan escritura mundial", () => {
  const stat = statMap({
    "/usr/local/bin": 0o777,
    "/usr/bin": 0o755,
    "/bin": 0o755,
  });
  const path = checkPathWritable("/usr/local/bin:/usr/bin:/bin", stat);
  assert.equal(path.severity, "warning");
  assert.deepEqual(path.evidence, ["/usr/local/bin"]);

  const temp = checkTempDirs(
    statMap({
      "/tmp": 0o1777,
      "/var/tmp": 0o777,
      "/dev/shm": 0o1777,
    }),
  );
  assert.equal(temp.severity, "warning");
  assert.deepEqual(temp.evidence, ["/var/tmp"]);

  const safeTemp = checkTempDirs(
    statMap({ "/tmp": 0o1777, "/var/tmp": 0o1777, "/dev/shm": 0o1777 }),
  );
  assert.equal(safeTemp.severity, "ok");
});

test("firewall y permisos del registro", () => {
  assert.equal(checkFirewall("Status: active\n").severity, "ok");
  assert.equal(checkFirewall("Status: inactive\n").severity, "warning");
  assert.equal(checkFirewall(null).severity, "info");

  const auditPath = "/tmp/audit.log";
  assert.equal(
    checkAuditFile(statMap({ [auditPath]: 0o600 }), auditPath).severity,
    "ok",
  );
  assert.equal(
    checkAuditFile(statMap({ [auditPath]: 0o644 }), auditPath).severity,
    "warning",
  );
  assert.equal(checkAuditFile(statMap({}), auditPath).severity, "info");
});
