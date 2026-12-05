import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import * as readline from "node:readline/promises";

import {
  AdminLock,
  AuditError,
  AuditLog,
  KIND_LABEL,
  NODE_WATERMARK,
  VERSION,
  assertAdmin,
  colorsEnabled,
  findNode,
  identity,
  loadRegistry,
  lockFile,
  palette,
  repoRoot,
  runNode,
  stateDir,
  sudoState,
  visibleNodes,
  withAdminLock,
} from "@aqua/core";

export const EXIT = {
  OK: 0,
  FAIL: 1,
  USAGE: 2,
  LOCKED: 75,
  ADMIN_REQUIRED: 77,
};

const HELP = `AQUA · launcher de nodos

Uso: aqua <comando> [opciones]

  list, ls [--all]        Lista los nodos y su nivel de acceso
  info <nodo>             Detalles de un nodo
  run <nodo> [args...]    Ejecuta un nodo
  play [args...]          Lanza Aqua Drift
  graph [args...]         Genera el atlas de dependencias
  serve [args...]         Inicia el panel Beacon
  forge [args...]         Genera un sigilo procedural
  sentinel [args...]      Auditoría del sistema (solo root)
  admin                   Identidad, sudo, bloqueo y últimas entradas
  audit [-n N] [--json]   Muestra el registro de auditoría
  doctor                  Comprueba el entorno
  menu                    Menú interactivo
  help                    Esta ayuda
  version                 Versión

Opciones de run:
  --dry-run              Muestra el comando sin ejecutarlo
  --                     Pasa el resto de argumentos al nodo

Seguridad:
  Los nodos con acceso "root" solo se ejecutan con euid 0.
  Prueba: sudo -E node nodes/launcher/bin/aqua.js sentinel
  Cada intento queda en ~/.local/state/aqua-campanis/audit.log

Ejemplos:
  aqua list
  aqua doctor
  aqua run atlas -- --out /tmp/atlas
  aqua play
  sudo -E aqua sentinel
`;

function banner(p) {
  return (
    `${p.cyan("✦")} ${p.bold("AQUA CAMPANIS")} ${p.muted("· nodos")}\n` +
    `  ${p.muted("constelación de bibliotecas y herramientas")}\n`
  );
}

function pad(text, width) {
  return String(text).padEnd(width, " ");
}

function colorForKind(p, kind) {
  const map = {
    library: p.cyan,
    tool: p.aqua,
    service: p.blue,
    admin: p.coral,
    runner: p.gold,
  };
  return map[kind] ?? p.ice;
}

function formatEntry(entry, p) {
  const ts = String(entry.ts ?? "").replace("T", " ").replace("Z", "");
  const status = entry.status ?? "?";
  const color =
    status === "denied" || status === "error"
      ? p.coral
      : status === "start"
        ? p.yellow
        : p.green;
  const detail = entry.detail ? ` ${p.muted(entry.detail)}` : "";
  return (
    `${p.muted(ts)}  ${p.ice(entry.user ?? "?")}  ` +
    `${p.bold(entry.action ?? "?")}  ${color(status)}${detail}\n`
  );
}

function printTable(nodes, { all = false }, out, p) {
  const list = visibleNodes(nodes, { all });
  const rows = list.map((node) => ({
    id: node.id,
    name: node.name,
    kind: KIND_LABEL[node.kind] ?? node.kind,
    access: node.admin ? "root" : "usuario",
    summary: node.summary,
    node,
  }));

  const widths = {
    id: Math.max(4, ...rows.map((row) => row.id.length)),
    name: Math.max(4, ...rows.map((row) => row.name.length)),
    kind: Math.max(6, ...rows.map((row) => row.kind.length)),
    access: 7,
  };

  out.write(banner(p));
  out.write("\n");
  out.write(
    `${p.muted(pad("NODO", widths.id))}  ` +
      `${p.muted(pad("NOMBRE", widths.name))}  ` +
      `${p.muted(pad("TIPO", widths.kind))}  ` +
      `${p.muted(pad("ACCESO", widths.access))}  ` +
      `${p.muted("RESUMEN")}\n`,
  );
  out.write(`${p.muted("─".repeat(72))}\n`);

  for (const row of rows) {
    const kindColor = colorForKind(p, row.node.kind);
    const accessText = pad(row.access, widths.access);
    const access = row.node.admin ? p.coral(accessText) : p.green(accessText);
    out.write(
      `${p.bold(pad(row.id, widths.id))}  ` +
        `${p.ice(pad(row.name, widths.name))}  ` +
        `${kindColor(pad(row.kind, widths.kind))}  ` +
        `${access}  ` +
        `${p.muted(row.summary)}\n`,
    );
  }

  const adminCount = list.filter((node) => node.admin).length;
  out.write(`\n${p.muted("─".repeat(72))}\n`);
  out.write(
    `${p.muted(`${list.length} nodos · ${adminCount} solo root`)}  ` +
      `${p.dim("aqua info <nodo> · aqua run <nodo> · aqua admin")}\n`,
  );
  out.write(`${p.muted(NODE_WATERMARK)}\n`);
  return EXIT.OK;
}

function printInfo(node, out, p) {
  if (!node) {
    out.write("Nodo no encontrado. Prueba: aqua list\n");
    return EXIT.USAGE;
  }

  const kindColor = colorForKind(p, node.kind);
  out.write(banner(p));
  out.write("\n");
  out.write(`${p.bold(node.name)} ${p.muted(`(${node.id})`)}  ${kindColor(KIND_LABEL[node.kind] ?? node.kind)}\n`);
  out.write(`${p.muted(node.summary)}\n\n`);

  const rows = [
    ["Versión", node.version ?? "—"],
    ["Acceso", node.admin ? p.coral("root · modo admin real") : p.green("usuario")],
    ["Runtime", node.runtime],
    ["Entry", node.entry ?? "— (biblioteca)"],
    ["Depende de", node.deps.length ? node.deps.join(", ") : "—"],
    ["Tags", node.tags.length ? node.tags.join(", ") : "—"],
    ["Carpeta", node.dir],
    ["Manifiesto", node.manifestPath],
  ];

  for (const [label, value] of rows) {
    out.write(`  ${p.muted(pad(label, 12))} ${value}\n`);
  }

  if (node.admin) {
    out.write(
      `\n  ${p.coral("Requiere root.")} ` +
        `${p.muted(`sudo -E node nodes/launcher/bin/aqua.js ${node.id}`)}\n`,
    );
  }
  if (node.kind === "library") {
    out.write(`\n  ${p.cyan("Biblioteca:")} se importa desde otros nodos; no se ejecuta.\n`);
  }
  if (node.runnable === false) {
    out.write(`\n  ${p.yellow("Nodo interno:")} no se ejecuta directamente.\n`);
  }

  out.write(`\n${p.muted(NODE_WATERMARK)}\n`);
  return EXIT.OK;
}

function parseRunArgs(rest) {
  let id = null;
  let dryRun = false;
  let after = false;
  const args = [];

  for (const arg of rest) {
    if (!after && arg === "--") {
      after = true;
      continue;
    }
    if (!after && arg === "--dry-run") {
      dryRun = true;
      continue;
    }
    if (id === null) id = arg;
    else args.push(arg);
  }

  return { id, args, dryRun };
}

async function runCommand(id, args, options) {
  const { out, err, env, p, dryRun = false, admin = false } = options;
  const nodes = loadRegistry();
  const node = findNode(nodes, id);

  if (!node) {
    err.write(`✖ No existe el nodo "${id}". Prueba: aqua list\n`);
    return EXIT.USAGE;
  }
  if (node.kind === "library") {
    err.write(`✖ "${id}" es una biblioteca; no se ejecuta. Prueba: aqua info ${id}\n`);
    return EXIT.USAGE;
  }
  if (node.runnable === false) {
    err.write(`✖ "${id}" es un nodo interno y no se ejecuta directamente.\n`);
    return EXIT.USAGE;
  }

  const isAdminNode = node.admin === true || admin === true;
  const audit = new AuditLog({ env });

  if (dryRun) {
    const plan = await runNode(node, args, { dryRun: true, env });
    out.write(
      `${p.cyan("▸")} plan ${p.bold(node.id)}${isAdminNode ? p.coral(" [root]") : ""}\n`,
    );
    out.write(`  ${p.muted("cwd")}     ${plan.cwd}\n`);
    out.write(`  ${p.muted("comando")} ${[plan.command, ...plan.args].join(" ")}\n`);
    if (isAdminNode) {
      out.write(`  ${p.yellow("dry-run:")} no se comprueba root ni se abre el bloqueo.\n`);
    }
    return EXIT.OK;
  }

  if (isAdminNode) {
    assertAdmin({
      action: node.id,
      audit,
      env,
      hint: `sudo -E node nodes/launcher/bin/aqua.js ${node.id}`,
    });
  } else {
    const lock = new AdminLock({ file: lockFile(env) });
    if (lock.isActive()) {
      const { entry } = lock.snapshot();
      throw Object.assign(
        new Error(
          `Hay una operación admin en curso` +
            (entry ? ` (pid ${entry.pid}, ${entry.action})` : "") +
            `. Espera o revisa: aqua admin`,
        ),
        { code: "ADMIN_LOCKED" },
      );
    }
  }

  const log = (entry) => {
    try {
      audit.append({
        scope: isAdminNode ? "admin" : "run",
        action: node.id,
        detail: args.join(" "),
        ...entry,
      });
    } catch (error) {
      if (isAdminNode) throw error;
      err.write(`⚠ auditoría: ${error.message}\n`);
    }
  };

  out.write(
    `${p.cyan("▸")} ${p.bold(node.name)} ${p.muted(`(${node.id})`)}` +
      `${isAdminNode ? p.coral(" · root") : ""}\n`,
  );

  const execute = async () => {
    log({ status: "start" });
    try {
      const result = await runNode(node, args, { env });
      log({
        status: result.code === 0 ? "ok" : "error",
        code: result.code,
      });
      return result;
    } catch (error) {
      log({ status: "error", detail: error.message });
      throw error;
    }
  };

  const result = isAdminNode
    ? await withAdminLock({ file: lockFile(env), action: node.id }, execute)
    : await execute();

  return result.code ?? EXIT.OK;
}

function showAdmin({ out, err, env, p }) {
  const id = identity(env);
  const state = sudoState({ env });
  const audit = new AuditLog({ env });
  const lock = new AdminLock({ file: lockFile(env) }).snapshot();

  let nodes = [];
  let registryError = null;
  try {
    nodes = loadRegistry();
  } catch (error) {
    registryError = error.message;
  }

  let entries = [];
  let auditError = null;
  try {
    entries = audit.tail(5);
  } catch (error) {
    auditError = error.message;
  }

  const stateLabel = {
    root: "root (euid 0)",
    nopasswd: "sudo sin contraseña",
    password: "sudo con contraseña",
    blocked: "sudo bloqueado por el entorno",
    missing: "sudo no disponible",
  }[state];

  out.write(banner(p));
  out.write("\n");
  out.write(`  ${p.muted(pad("Usuario", 16))} ${id.user} ${p.muted(`(uid ${id.uid})`)}\n`);
  out.write(`  ${p.muted(pad("EUID", 16))} ${id.euid}\n`);
  out.write(`  ${p.muted(pad("Modo admin", 16))} ${id.isRoot ? p.coral("sí · root") : p.yellow("no")}\n`);
  out.write(`  ${p.muted(pad("Sudo", 16))} ${stateLabel}\n`);
  if (id.sudoUser) {
    out.write(`  ${p.muted(pad("Usuario real", 16))} ${id.sudoUser}\n`);
  }
  const adminNodes = nodes.filter((node) => node.admin).map((node) => node.id);
  out.write(
    `  ${p.muted(pad("Nodos root", 16))} ${adminNodes.length ? adminNodes.join(", ") : "—"}\n`,
  );
  out.write(`  ${p.muted(pad("Registro", 16))} ${audit.path}\n`);
  out.write(
    `  ${p.muted(pad("Bloqueo", 16))} ` +
      `${lock.active ? p.coral(`activo pid ${lock.entry?.pid} · ${lock.entry?.action}`) : p.green("libre")}\n`,
  );
  if (auditError) {
    out.write(`\n  ${p.yellow("Aviso:")} ${auditError}\n`);
  }
  if (registryError) {
    out.write(`\n  ${p.coral("Registro de nodos roto:")} ${registryError}\n`);
  }

  out.write(`\n  ${p.muted("Últimas entradas")}\n`);
  if (!entries.length) {
    out.write(`  ${p.muted("Sin actividad registrada todavía.")}\n`);
  } else {
    for (const entry of entries) out.write(`  ${formatEntry(entry, p)}`);
  }
  if (!id.isRoot) {
    const hint =
      state === "blocked"
        ? "El entorno bloquea sudo (no_new_privs). Ejecuta el contenedor con privilegios o usa una sesión con sudo real."
        : state === "missing"
          ? "Instala sudo para ejecutar Sentinel como root."
          : "sudo -E node nodes/launcher/bin/aqua.js sentinel";
    out.write(`\n  ${p.muted("Para una auditoría real:")} ${p.cyan(hint)}\n`);
  }
  out.write(`\n${p.muted(NODE_WATERMARK)}\n`);
  return EXIT.OK;
}

function showAudit(rest, { out, err, env, p }) {
  let limit = 20;
  let json = false;

  for (let i = 0; i < rest.length; i += 1) {
    if (rest[i] === "--json") json = true;
    else if (rest[i] === "-n" || rest[i] === "--limit") {
      limit = Number(rest[++i]);
    } else {
      err.write(`✖ Opción desconocida: ${rest[i]}\n`);
      return EXIT.USAGE;
    }
  }

  if (!Number.isInteger(limit) || limit <= 0) {
    err.write("✖ El límite debe ser un entero positivo.\n");
    return EXIT.USAGE;
  }

  const audit = new AuditLog({ env });
  let entries;
  try {
    entries = audit.tail(limit);
  } catch (error) {
    if (error instanceof AuditError) {
      err.write(`✖ ${error.message}\n`);
      return EXIT.FAIL;
    }
    throw error;
  }

  if (json) {
    out.write(`${JSON.stringify(entries, null, 2)}\n`);
    return EXIT.OK;
  }

  out.write(banner(p));
  out.write(`\n  ${p.muted(audit.path)}\n\n`);
  if (!entries.length) {
    out.write(`  ${p.muted("Registro vacío. Las acciones admin aparecen aquí.")}\n`);
  } else {
    for (const entry of entries) out.write(`  ${formatEntry(entry, p)}`);
  }
  out.write(`\n${p.muted(NODE_WATERMARK)}\n`);
  return EXIT.OK;
}

function check(command, args) {
  const result = spawnSync(command, args, { stdio: "ignore", timeout: 4000 });
  return result.error ? false : result.status === 0;
}

function doctor({ out, env, p }) {
  const checks = [];
  const root = repoRoot();

  const major = Number(process.versions.node.split(".")[0]);
  checks.push({
    status: major >= 20 ? "ok" : "fail",
    label: "Node.js",
    detail: `${process.versions.node}${major >= 20 ? "" : " (necesita ≥20)"}`,
  });

  try {
    const nodes = loadRegistry();
    checks.push({
      status: "ok",
      label: "Registro de nodos",
      detail: `${nodes.length} nodos · ${nodes.filter((node) => node.admin).length} root`,
    });
  } catch (error) {
    checks.push({ status: "fail", label: "Registro de nodos", detail: error.message });
  }

  checks.push({
    status: fs.existsSync(path.join(root, "aqua-campanis.code-workspace"))
      ? "ok"
      : "warn",
    label: "Workspace de VS Code",
    detail: "aqua-campanis.code-workspace",
  });

  checks.push({
    status: check("g++", ["--version"]) ? "ok" : "warn",
    label: "g++",
    detail: "compilador de los labs C++",
  });
  checks.push({
    status: check("make", ["--version"]) ? "ok" : "warn",
    label: "make",
    detail: "compilación de Aqua Drift / Wave",
  });

  const raylibLocal = path.join(process.env.HOME ?? "", ".local", "opt", "raylib");
  const raylib = check("pkg-config", ["--exists", "raylib"]) || fs.existsSync(raylibLocal);
  checks.push({
    status: raylib ? "ok" : "warn",
    label: "raylib",
    detail: raylib ? "disponible" : "no detectada (Aqua Drift no compilará)",
  });

  const game = path.join(root, "labs", "aqua-drift", "bin", "aqua-drift");
  checks.push({
    status: fs.existsSync(game) ? "ok" : "warn",
    label: "Aqua Drift",
    detail: fs.existsSync(game) ? "binario listo" : "sin compilar (aqua play lo intenta)",
  });

  const web = path.join(root, "web", "index.html");
  checks.push({
    status: fs.existsSync(web) ? "ok" : "warn",
    label: "Web",
    detail: fs.existsSync(web) ? "web/index.html" : "no encontrada",
  });

  try {
    const dir = stateDir(env);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.accessSync(dir, fs.constants.W_OK);
    checks.push({ status: "ok", label: "Auditoría", detail: dir });
  } catch (error) {
    checks.push({
      status: "warn",
      label: "Auditoría",
      detail: `sin escritura: ${error.message}`,
    });
  }

  const id = identity(env);
  const sudo = sudoState({ env });
  const adminDetail = id.isRoot
    ? "root · operaciones protegidas disponibles"
    : sudo === "blocked"
      ? "usuario · sudo bloqueado por el entorno"
      : sudo === "missing"
        ? "usuario · sudo no disponible"
        : "usuario · usa sudo -E para sentinel";
  checks.push({
    status: id.isRoot ? "ok" : "warn",
    label: "Modo admin",
    detail: adminDetail,
  });

  out.write(banner(p));
  out.write("\n");
  for (const item of checks) {
    const mark =
      item.status === "ok"
        ? p.green("✓")
        : item.status === "warn"
          ? p.yellow("·")
          : p.red("✖");
    out.write(`  ${mark} ${p.bold(pad(item.label, 22))} ${p.muted(item.detail)}\n`);
  }

  const fails = checks.filter((item) => item.status === "fail");
  out.write(
    `\n  ${p.muted(`${checks.length} comprobaciones · ${fails.length} fallos`)}\n`,
  );
  out.write(`${p.muted(NODE_WATERMARK)}\n`);
  return fails.length ? EXIT.FAIL : EXIT.OK;
}

async function interactiveMenu({ out, err, stdin, env, p }) {
  const nodes = visibleNodes(loadRegistry());
  const rl = readline.createInterface({ input: stdin, output: out });

  try {
    for (;;) {
      out.write(`\n${banner(p)}\n`);
      nodes.forEach((node, index) => {
        const lock = node.admin ? p.coral("[root]") : p.green("[usuario]");
        out.write(
          `  ${p.bold(String(index + 1).padStart(2))}. ${p.ice(node.name)} ` +
            `${lock} ${p.muted(node.summary)}\n`,
        );
      });
      out.write(`   0. ${p.muted("Salir")}\n`);

      const answer = (await rl.question(`\n${p.cyan("▸")} Elige un nodo: `)).trim();
      if (answer === "0" || answer === "") return EXIT.OK;

      const index = Number(answer) - 1;
      if (!Number.isInteger(index) || index < 0 || index >= nodes.length) {
        out.write(`${p.yellow("Opción inválida.")}\n`);
        continue;
      }

      const node = nodes[index];
      let code;
      try {
        code = await runCommand(node.id, [], { out, err, env, p });
      } catch (error) {
        err.write(`✖ ${error.message}\n`);
        code = error.code === "ADMIN_REQUIRED" ? EXIT.ADMIN_REQUIRED : EXIT.FAIL;
      }
      await rl.question(`\n${p.muted(`[${node.id}] terminó con ${code}. Enter para volver...`)}`);
    }
  } catch (error) {
    if (error.code === "ABORT_ERR" || error.name === "AbortError") return EXIT.OK;
    throw error;
  } finally {
    rl.close();
  }
}

function usageError(err, p) {
  err.write(`${p.coral("✖")} Faltan argumentos. Prueba: aqua help\n`);
  return EXIT.USAGE;
}

export async function main(argv = [], io = {}) {
  const out = io.stdout ?? process.stdout;
  const err = io.stderr ?? process.stderr;
  const stdin = io.stdin ?? process.stdin;
  const env = io.env ?? process.env;
  const color = colorsEnabled({ stream: out, env });
  const p = palette(color);

  const [command = "menu", ...rest] = argv;

  try {
    switch (command) {
      case "help":
      case "-h":
      case "--help":
        out.write(HELP);
        return EXIT.OK;

      case "version":
      case "-v":
      case "--version":
        out.write(`aqua ${VERSION}\n`);
        return EXIT.OK;

      case "list":
      case "ls":
        return printTable(loadRegistry(), { all: rest.includes("--all") }, out, p);

      case "info": {
        if (!rest[0]) return usageError(err, p);
        return printInfo(findNode(loadRegistry(), rest[0]), out, p);
      }

      case "run": {
        const { id, args, dryRun } = parseRunArgs(rest);
        if (!id) return usageError(err, p);
        return await runCommand(id, args, { out, err, env, p, dryRun });
      }

      case "play":
        return await runCommand("arcade", rest, { out, err, env, p });

      case "graph":
        return await runCommand("atlas", rest, { out, err, env, p });

      case "serve":
        return await runCommand("beacon", rest, { out, err, env, p });

      case "forge":
        return await runCommand("forge", rest, { out, err, env, p });

      case "sentinel":
        return await runCommand("sentinel", rest, {
          out,
          err,
          env,
          p,
          admin: true,
        });

      case "admin":
        return showAdmin({ out, err, env, p });

      case "audit":
        return showAudit(rest, { out, err, env, p });

      case "doctor":
        return doctor({ out, env, p });

      case "menu":
        if (!stdin.isTTY || !out.isTTY) {
          return printTable(loadRegistry(), {}, out, p);
        }
        return await interactiveMenu({ out, err, stdin, env, p });

      default:
        err.write(`${p.coral("✖")} Comando desconocido: ${command}\n\n`);
        err.write(HELP);
        return EXIT.USAGE;
    }
  } catch (error) {
    if (error.code === "ADMIN_REQUIRED") {
      err.write(`${p.coral("✖")} ${error.message}\n`);
      return EXIT.ADMIN_REQUIRED;
    }
    if (error.code === "ADMIN_LOCKED") {
      err.write(`${p.coral("✖")} ${error.message}\n`);
      return EXIT.LOCKED;
    }
    err.write(`${p.coral("✖")} ${error.message}\n`);
    if (env.AQUA_DEBUG) err.write(`${error.stack}\n`);
    return EXIT.FAIL;
  }
}
