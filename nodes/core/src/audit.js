import fs from "node:fs";
import path from "node:path";
import { auditFile } from "./paths.js";
import { currentUser } from "./user.js";

export class AuditError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "AuditError";
    this.code = "AUDIT_ERROR";
  }
}

/**
 * Registro de auditoría en JSON Lines.
 *
 * Cada línea es un objeto con fecha, uid/euid, usuario, acción y resultado.
 * El archivo se crea con permisos 0600 para que solo lo lea su dueño.
 */
export class AuditLog {
  constructor({ file = auditFile(), env = process.env } = {}) {
    this.file = file;
    this.env = env;
  }

  get path() {
    return this.file;
  }

  ensure() {
    const dir = path.dirname(this.file);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    try {
      fs.chmodSync(dir, 0o700);
    } catch {
      // Puede fallar si el directorio es de otro usuario; no es fatal.
    }
  }

  append(entry = {}) {
    const record = {
      ts: new Date().toISOString(),
      pid: process.pid,
      uid: typeof process.getuid === "function" ? process.getuid() : null,
      euid: typeof process.geteuid === "function" ? process.geteuid() : null,
      user: currentUser(this.env),
      ...entry,
    };

    try {
      this.ensure();
      fs.appendFileSync(this.file, `${JSON.stringify(record)}\n`, {
        mode: 0o600,
      });
      try {
        fs.chmodSync(this.file, 0o600);
      } catch {
        // El archivo ya existe con otros permisos; se intenta corregir.
      }
    } catch (error) {
      throw new AuditError(
        `No se pudo escribir el registro de auditoría (${this.file}): ${error.message}`,
        { cause: error },
      );
    }

    return record;
  }

  tail(limit = 20) {
    const count = Number(limit);
    if (!Number.isFinite(count) || count <= 0) return [];

    let text;
    try {
      text = fs.readFileSync(this.file, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw new AuditError(
        `No se pudo leer el registro de auditoría (${this.file}): ${error.message}`,
        { cause: error },
      );
    }

    const lines = text.trimEnd().split("\n").filter(Boolean).slice(-count);
    const entries = [];
    for (const line of lines) {
      try {
        entries.push(JSON.parse(line));
      } catch {
        // Una línea corrupta no debe romper todo el registro.
      }
    }
    return entries;
  }

  count() {
    try {
      return this.tail(Number.MAX_SAFE_INTEGER).length;
    } catch {
      return 0;
    }
  }
}
