export const SEVERITY_WEIGHT = {
  critical: 30,
  warning: 12,
  info: 0,
  ok: 0,
};

export const SEVERITY_ORDER = ["critical", "warning", "info", "ok"];

export function finding(id, title, severity, summary, evidence = []) {
  return { id, title, severity, summary, evidence };
}

function isDirectory(info) {
  if (!info) return false;
  if (typeof info.isDirectory === "function") return info.isDirectory();
  return Boolean(info.isDirectory);
}

function isFile(info) {
  if (!info) return false;
  if (typeof info.isFile === "function") return info.isFile();
  return info.isFile !== false;
}

export function parsePasswd(text) {
  return String(text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const [name, , uid, gid, gecos, home, shell] = line.split(":");
      return {
        name,
        uid: Number(uid),
        gid: Number(gid),
        gecos: gecos ?? "",
        home: home ?? "",
        shell: shell ?? "",
      };
    })
    .filter((user) => user.name && Number.isInteger(user.uid));
}

export function checkRootAccounts(passwdText) {
  if (!passwdText) {
    return finding(
      "root-accounts",
      "Cuentas con UID 0",
      "info",
      "No se pudo leer /etc/passwd",
    );
  }

  const roots = parsePasswd(passwdText).filter((user) => user.uid === 0);
  const extra = roots.filter((user) => user.name !== "root");
  const evidence = roots.map((user) => `${user.name} (uid 0, shell ${user.shell || "?"})`);

  if (extra.length) {
    return finding(
      "root-accounts",
      "Cuentas con UID 0",
      "critical",
      `Hay ${extra.length} cuenta(s) con UID 0 además de root: ${extra.map((user) => user.name).join(", ")}`,
      evidence,
    );
  }

  return finding(
    "root-accounts",
    "Cuentas con UID 0",
    "ok",
    "Solo root tiene UID 0",
    evidence,
  );
}

export function checkSudoers(text) {
  if (!text) {
    return finding(
      "sudoers",
      "Reglas sudo",
      "info",
      "No se pudo leer /etc/sudoers (normal sin root)",
    );
  }

  const rules = String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .filter((line) => /NOPASSWD/i.test(line));

  if (rules.length) {
    return finding(
      "sudoers",
      "Reglas sudo",
      "warning",
      `Hay ${rules.length} regla(s) NOPASSWD`,
      rules,
    );
  }

  return finding(
    "sudoers",
    "Reglas sudo",
    "ok",
    "Sin reglas NOPASSWD en /etc/sudoers",
  );
}

export function checkSshConfig(text) {
  if (!text) {
    return finding(
      "ssh",
      "Configuración SSH",
      "info",
      "No se pudo leer /etc/ssh/sshd_config",
    );
  }

  const values = {};
  for (const line of String(text).split("\n")) {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) continue;
    const match = clean.match(/^([A-Za-z]+)\s+(.+?)\s*$/);
    if (match) values[match[1].toLowerCase()] = match[2].split(/\s+/)[0].toLowerCase();
  }

  const evidence = [];
  let severity = "ok";
  const rootLogin = values.permitrootlogin;
  const passwordLogin = values.passwordauthentication;

  if (rootLogin === "yes") {
    severity = "warning";
    evidence.push("PermitRootLogin yes");
  }
  if (passwordLogin === "yes") {
    severity = "warning";
    evidence.push("PasswordAuthentication yes");
  }

  if (!rootLogin && !passwordLogin) {
    return finding(
      "ssh",
      "Configuración SSH",
      "info",
      "Sin directivas explícitas de root o contraseñas",
    );
  }

  return finding(
    "ssh",
    "Configuración SSH",
    severity,
    severity === "ok"
      ? "Root y contraseñas SSH sin exposición explícita"
      : "SSH permite acceso sensible; revisa sshd_config",
    evidence,
  );
}

export function parseListeners(text) {
  const listeners = [];
  const seen = new Set();

  for (const line of String(text ?? "").split("\n")) {
    const fields = line.trim().split(/\s+/);
    if (fields.length < 5) continue;
    if (!["tcp", "udp"].includes(fields[0])) continue;

    const local = fields[4];
    const match = local.match(/^(.*):(\d+)$/);
    if (!match) continue;

    const address = match[1];
    const port = Number(match[2]);
    if (!Number.isInteger(port)) continue;

    const key = `${address}:${port}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const exposed =
      address === "*" ||
      address === "::" ||
      address === "0.0.0.0" ||
      address === "[::]" ||
      address.startsWith("0.0.0.0") ||
      address.startsWith("[::]");

    listeners.push({ address, port, exposed });
  }

  return listeners;
}

export function checkListeningPorts(ssText) {
  if (!ssText) {
    return finding(
      "ports",
      "Puertos a la escucha",
      "info",
      "ss no disponible o sin sockets",
    );
  }

  const listeners = parseListeners(ssText);
  const exposed = listeners.filter((listener) => listener.exposed);
  const riskyPorts = new Set([21, 23, 3306, 5432, 6379, 27017]);
  const risky = exposed.filter((listener) => riskyPorts.has(listener.port));
  const evidence = exposed.map(
    (listener) => `${listener.address}:${listener.port}`,
  );

  if (risky.length) {
    return finding(
      "ports",
      "Puertos a la escucha",
      "warning",
      `${risky.length} servicio(s) sensible(s) expuestos: ${risky.map((item) => item.port).join(", ")}`,
      evidence,
    );
  }

  if (exposed.length) {
    return finding(
      "ports",
      "Puertos a la escucha",
      "info",
      `${listeners.length} sockets · ${exposed.length} en interfaces públicas`,
      evidence,
    );
  }

  return finding(
    "ports",
    "Puertos a la escucha",
    "ok",
    `${listeners.length} sockets, todos en localhost`,
  );
}

export function checkPathWritable(pathEnv, stat) {
  const dirs = [...new Set(String(pathEnv ?? "").split(":").filter(Boolean))];
  if (!dirs.length) {
    return finding("path", "Directorios del PATH", "info", "PATH vacío");
  }

  const writable = [];
  for (const dir of dirs) {
    try {
      const info = stat(dir);
      if (isDirectory(info) && (info.mode & 0o002) !== 0) {
        writable.push(dir);
      }
    } catch {
      // Directorio inexistente o sin permisos: se ignora.
    }
  }

  if (writable.length) {
    return finding(
      "path",
      "Directorios del PATH",
      "warning",
      "Hay directorios del PATH escribibles por cualquiera",
      writable,
    );
  }

  return finding(
    "path",
    "Directorios del PATH",
    "ok",
    `${dirs.length} directorios sin escritura mundial`,
  );
}

export function checkTempDirs(stat) {
  const candidates = ["/tmp", "/var/tmp", "/dev/shm"];
  const findings = [];

  for (const dir of candidates) {
    try {
      const info = stat(dir);
      if (!isDirectory(info)) continue;
      const worldWritable = (info.mode & 0o002) !== 0;
      const sticky = (info.mode & 0o1000) !== 0;
      if (worldWritable && !sticky) findings.push(dir);
    } catch {
      // No existe en este sistema.
    }
  }

  if (findings.length) {
    return finding(
      "temp",
      "Directorios temporales",
      "warning",
      "Directorios temporales escribibles sin sticky bit",
      findings,
    );
  }

  return finding(
    "temp",
    "Directorios temporales",
    "ok",
    "Temporales con sticky bit o sin escritura mundial",
  );
}

export function checkFirewall(ufwText) {
  if (!ufwText) {
    return finding(
      "firewall",
      "Cortafuegos",
      "info",
      "ufw no disponible",
    );
  }

  if (/status:\s*active/i.test(ufwText)) {
    return finding("firewall", "Cortafuegos", "ok", "ufw activo");
  }

  if (/status:\s*inactive/i.test(ufwText)) {
    return finding(
      "firewall",
      "Cortafuegos",
      "warning",
      "ufw está instalado pero inactivo",
    );
  }

  return finding(
    "firewall",
    "Cortafuegos",
    "info",
    "No se pudo interpretar el estado de ufw",
  );
}

export function checkAuditFile(stat, auditPath) {
  let info;
  try {
    info = stat(auditPath);
  } catch {
    return finding(
      "audit-file",
      "Registro de auditoría",
      "info",
      "Todavía no existe",
    );
  }

  if (!isFile(info)) {
    return finding(
      "audit-file",
      "Registro de auditoría",
      "info",
      "La ruta del registro no es un archivo",
    );
  }

  if ((info.mode & 0o077) !== 0) {
    return finding(
      "audit-file",
      "Registro de auditoría",
      "warning",
      `Permisos amplios (${(info.mode & 0o777).toString(8)})`,
      [auditPath],
    );
  }

  return finding(
    "audit-file",
    "Registro de auditoría",
    "ok",
    "Registro privado (0600)",
    [auditPath],
  );
}
