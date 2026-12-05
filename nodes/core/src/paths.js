import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** Raíz del repositorio (nodes/core/src -> repo). */
export function repoRoot() {
  return path.resolve(HERE, "../../..");
}

/** Carpeta que contiene todos los nodos. */
export function nodesRoot() {
  return path.join(repoRoot(), "nodes");
}

/** Directorio de estado por usuario (auditoría, bloqueos). */
export function stateDir(env = process.env) {
  if (env.AQUA_STATE_DIR) return path.resolve(env.AQUA_STATE_DIR);
  const base = env.XDG_STATE_HOME || path.join(os.homedir(), ".local", "state");
  return path.join(base, "aqua-campanis");
}

export function auditFile(env = process.env) {
  if (env.AQUA_AUDIT_FILE) return path.resolve(env.AQUA_AUDIT_FILE);
  return path.join(stateDir(env), "audit.log");
}

export function lockFile(env = process.env) {
  if (env.AQUA_LOCK_FILE) return path.resolve(env.AQUA_LOCK_FILE);
  return path.join(stateDir(env), "admin.lock");
}

export const workspaceFile = () =>
  path.join(repoRoot(), "aqua-campanis.code-workspace");
