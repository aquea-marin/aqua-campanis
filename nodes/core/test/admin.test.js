import test from "node:test";
import assert from "node:assert/strict";

import { AdminRequiredError, assertAdmin, identity, sudoState } from "../src/admin.js";

test("identity devuelve uid/euid y si es root", () => {
  const id = identity({ USER: "prueba" });
  assert.equal(typeof id.user, "string");
  assert.equal(typeof id.isRoot, "boolean");
  assert.ok("uid" in id);
  assert.ok("euid" in id);
});

test("assertAdmin deja pasar a root", () => {
  assert.equal(assertAdmin({ action: "sentinel", euid: 0 }), true);
});

test("assertAdmin bloquea, registra y explica cómo elevar", () => {
  const entries = [];
  const audit = { append: (entry) => entries.push(entry) };

  assert.throws(
    () => assertAdmin({ action: "sentinel", audit, euid: 1000 }),
    (error) => {
      assert.ok(error instanceof AdminRequiredError);
      assert.equal(error.code, "ADMIN_REQUIRED");
      assert.match(error.message, /requiere root/);
      assert.match(error.message, /sudo -E/);
      return true;
    },
  );

  assert.equal(entries.length, 1);
  assert.equal(entries[0].status, "denied");
  assert.equal(entries[0].scope, "admin");
});

test("sudoState devuelve un estado conocido", () => {
  assert.ok(
    ["root", "nopasswd", "password", "blocked", "missing"].includes(
      sudoState({ env: {} }),
    ),
  );
});
