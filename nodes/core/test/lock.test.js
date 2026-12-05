import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { AdminLock, AdminLockError, withAdminLock } from "../src/lock.js";

function tempLock() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "aqua-lock-"));
  return { dir, file: path.join(dir, "admin.lock") };
}

test("AdminLock es exclusivo y se libera", () => {
  const { dir, file } = tempLock();
  const lock = new AdminLock({ file });

  assert.equal(lock.isActive(), false);
  const release = lock.acquire({ action: "sentinel", owner: process.pid });
  assert.equal(lock.isActive(), true);

  const snapshot = lock.snapshot();
  assert.equal(snapshot.entry.action, "sentinel");
  assert.equal(snapshot.entry.pid, process.pid);

  assert.throws(
    () => lock.acquire({ action: "otra" }),
    (error) => error instanceof AdminLockError && error.code === "ADMIN_LOCKED",
  );

  release();
  assert.equal(fs.existsSync(file), false);
  assert.equal(lock.isActive(), false);

  const release2 = lock.acquire({ action: "otra" });
  release2();
  fs.rmSync(dir, { recursive: true, force: true });
});

test("AdminLock recupera un bloqueo huérfano", () => {
  const { dir, file } = tempLock();
  fs.writeFileSync(
    file,
    JSON.stringify({ pid: 999999, action: "viejo", started: "ayer" }),
  );

  const lock = new AdminLock({ file });
  assert.equal(lock.isActive(), false);
  const release = lock.acquire({ action: "nuevo" });
  assert.equal(lock.snapshot().entry.action, "nuevo");
  release();

  fs.rmSync(dir, { recursive: true, force: true });
});

test("withAdminLock libera incluso si la función falla", async () => {
  const { dir, file } = tempLock();
  await assert.rejects(
    withAdminLock({ file, action: "sentinel" }, async () => {
      throw new Error("boom");
    }),
    /boom/,
  );
  assert.equal(fs.existsSync(file), false);
  fs.rmSync(dir, { recursive: true, force: true });
});
