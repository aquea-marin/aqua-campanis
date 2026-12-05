import os from "node:os";

/** Nombre del usuario real, incluso si se ejecuta con sudo. */
export function currentUser(env = process.env) {
  try {
    const info = os.userInfo();
    if (info?.username) return info.username;
  } catch {
    // Sin passwd o entorno raro: se usan variables.
  }
  return env.SUDO_USER || env.USER || env.LOGNAME || "desconocido";
}
