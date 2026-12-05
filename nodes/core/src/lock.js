import fs from "node:fs";
import path from "node:path";
import { lockFile } from "./paths.js";

export class AdminLockError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "AdminLockError";
    this.code = "ADMIN_LOCKED";
  }
}

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

/**
 * Bloqueo exclusivo para operaciones administrativas.
 * Evita que dos acciones root se pisen y deja fuera al resto mientras dura.
 */
export class AdminLock {
  constructor({ file = lockFile() } = {}) {
    this.file = file;
  }

  read() {
    try {
      return JSON.parse(fs.readFileSync(this.file, "utf8"));
    } catch {
      return null;
    }
  }

  snapshot() {
    const exists = fs.existsSync(this.file);
    if (!exists) return { exists: false, active: false, entry: null };
    const entry = this.read();
    return {
      exists,
      active: Boolean(entry && pidAlive(entry.pid)),
      entry,
    };
  }

  isActive() {
    return this.snapshot().active;
  }

  acquire({ action = "admin", owner = process.pid } = {}) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true, mode: 0o700 });
    const payload = `${JSON.stringify({
      pid: owner,
      action,
      started: new Date().toISOString(),
    })}\n`;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const fd = fs.openSync(this.file, "wx", 0o600);
        try {
          fs.writeFileSync(fd, payload);
        } finally {
          fs.closeSync(fd);
        }

        let released = false;
        return () => {
          if (released) return;
          released = true;
          const current = this.read();
          if (current && current.pid !== owner) return;
          try {
            fs.unlinkSync(this.file);
          } catch (error) {
            if (error.code !== "ENOENT") throw error;
          }
        };
      } catch (error) {
        if (error.code !== "EEXIST") {
          throw new AdminLockError(
            `No se pudo crear el bloqueo admin (${this.file}): ${error.message}`,
            { cause: error },
          );
        }

        const current = this.read();
        if (current && !pidAlive(current.pid)) {
          try {
            fs.unlinkSync(this.file);
          } catch {
            // Otro proceso pudo limpiarlo; se reintenta.
          }
          continue;
        }

        throw new AdminLockError(
          `Ya hay una operación admin en curso` +
            (current
              ? ` (pid ${current.pid}, ${current.action}, desde ${current.started})`
              : ""),
        );
      }
    }

    throw new AdminLockError("No se pudo adquirir el bloqueo admin");
  }
}

export async function withAdminLock({ file, action = "admin" }, fn) {
  const lock = new AdminLock({ file });
  const release = lock.acquire({ action });
  try {
    return await fn();
  } finally {
    release();
  }
}
