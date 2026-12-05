import { spawnSync } from "node:child_process";
import { currentUser } from "./user.js";

export class AdminRequiredError extends Error {
  constructor(action, { hint } = {}) {
    const command =
      hint ?? `sudo -E node nodes/launcher/bin/aqua.js ${action}`;
    super(
      `La acción "${action}" requiere root (modo admin real).\n  Prueba: ${command}`,
    );
    this.name = "AdminRequiredError";
    this.code = "ADMIN_REQUIRED";
    this.action = action;
  }
}

/** Identidad efectiva del proceso. */
export function identity(env = process.env) {
  const uid = typeof process.getuid === "function" ? process.getuid() : null;
  const euid =
    typeof process.geteuid === "function" ? process.geteuid() : null;
  const isRoot = euid === 0;
  const sudoUser = env.SUDO_USER || null;
  const user = currentUser(env);

  return {
    user,
    uid,
    euid,
    isRoot,
    sudoUser,
    effectiveUser: isRoot ? "root" : sudoUser || user,
    platform: process.platform,
  };
}

/** root | nopasswd | password | blocked | missing */
export function sudoState({ env = process.env } = {}) {
  if (identity(env).isRoot) return "root";

  const probe = spawnSync("sudo", ["--version"], {
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 1500,
  });
  if (probe.error?.code === "ENOENT" || probe.status === 127) return "missing";
  if (probe.status !== 0) {
    return /no new privileges|not allowed to|may not run sudo/i.test(
      `${probe.stderr ?? ""}${probe.stdout ?? ""}`,
    )
      ? "blocked"
      : "missing";
  }

  const quiet = spawnSync("sudo", ["-n", "true"], {
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 1500,
  });
  if (quiet.status === 0) return "nopasswd";
  if (/no new privileges|not allowed to|may not run sudo/i.test(quiet.stderr ?? "")) {
    return "blocked";
  }
  return "password";
}

export function sudoAvailable(options) {
  return ["root", "nopasswd"].includes(sudoState(options));
}

/**
 * Puerta de seguridad para acciones root.
 * Si no hay root, registra el intento denegado y lanza AdminRequiredError.
 */
export function assertAdmin({
  action = "admin",
  audit = null,
  env = process.env,
  euid,
  hint,
} = {}) {
  const effective =
    euid ?? (typeof process.geteuid === "function" ? process.geteuid() : null);
  if (effective === 0) return true;

  const id = identity(env);
  try {
    audit?.append({
      scope: "admin",
      action,
      status: "denied",
      detail: "se requiere root",
      euid: effective,
      user: id.user,
    });
  } catch {
    // El rechazo debe ocurrir aunque el registro no se pueda escribir.
  }

  throw new AdminRequiredError(action, { hint });
}
