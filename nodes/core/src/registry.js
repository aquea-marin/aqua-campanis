import fs from "node:fs";
import path from "node:path";
import { nodesRoot } from "./paths.js";

export class RegistryError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "RegistryError";
    this.code = "REGISTRY_ERROR";
  }
}

const ID_RE = /^[a-z][a-z0-9-]*$/;
const KINDS = new Set(["library", "tool", "service", "admin", "runner"]);
const RUNTIMES = new Set(["node", "exec"]);

function isInside(parent, child) {
  const rel = path.relative(parent, child);
  return Boolean(rel) && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function fail(message, manifestPath) {
  throw new RegistryError(`${message} (${manifestPath})`);
}

function validateManifest(manifest, manifestPath) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    fail("El manifiesto debe ser un objeto JSON", manifestPath);
  }

  if (!ID_RE.test(manifest.id ?? "")) {
    fail(`id inválido: "${manifest.id}"`, manifestPath);
  }
  if (!manifest.name || typeof manifest.name !== "string") {
    fail("falta name", manifestPath);
  }
  if (!manifest.summary || typeof manifest.summary !== "string") {
    fail("falta summary", manifestPath);
  }
  if (!KINDS.has(manifest.kind)) {
    fail(`kind inválido: "${manifest.kind}"`, manifestPath);
  }
  if (manifest.admin !== undefined && typeof manifest.admin !== "boolean") {
    fail("admin debe ser booleano", manifestPath);
  }
  if (manifest.hidden !== undefined && typeof manifest.hidden !== "boolean") {
    fail("hidden debe ser booleano", manifestPath);
  }
  if (
    manifest.runnable !== undefined &&
    typeof manifest.runnable !== "boolean"
  ) {
    fail("runnable debe ser booleano", manifestPath);
  }
  if (manifest.runtime !== undefined && !RUNTIMES.has(manifest.runtime)) {
    fail(`runtime inválido: "${manifest.runtime}"`, manifestPath);
  }
  if (manifest.deps !== undefined) {
    if (
      !Array.isArray(manifest.deps) ||
      manifest.deps.some((dep) => typeof dep !== "string")
    ) {
      fail("deps debe ser un array de ids", manifestPath);
    }
  }
  if (manifest.tags !== undefined) {
    if (
      !Array.isArray(manifest.tags) ||
      manifest.tags.some((tag) => typeof tag !== "string")
    ) {
      fail("tags debe ser un array de strings", manifestPath);
    }
  }

  const kind = manifest.kind;
  if (kind === "library") {
    if (manifest.admin === true) fail("una library no puede ser admin", manifestPath);
  } else if (!manifest.entry || typeof manifest.entry !== "string") {
    fail(`el nodo ${kind} necesita entry`, manifestPath);
  }

  if (kind === "admin" && manifest.admin !== true) {
    fail("un nodo admin debe declarar admin: true", manifestPath);
  }
  if (manifest.admin === true && kind !== "admin") {
    fail("admin: true solo se permite con kind: admin", manifestPath);
  }

  if (manifest.runtime === "exec") {
    if (
      !Array.isArray(manifest.exec) ||
      !manifest.exec.length ||
      manifest.exec.some((part) => typeof part !== "string")
    ) {
      fail("runtime exec necesita un array exec no vacío", manifestPath);
    }
  }
}

/**
 * Descubre y valida todos los nodos con node.json.
 * No hay orden implícito: se ordena por id.
 */
export function loadRegistry({ root = nodesRoot() } = {}) {
  let entries;
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch (error) {
    throw new RegistryError(
      `No se pudo leer la carpeta de nodos (${root}): ${error.message}`,
      { cause: error },
    );
  }

  const nodes = [];
  const seen = new Set();

  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue;

    const dir = path.join(root, entry.name);
    const manifestPath = path.join(dir, "node.json");
    if (!fs.existsSync(manifestPath)) continue;

    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    } catch (error) {
      fail(`JSON inválido: ${error.message}`, manifestPath);
    }

    validateManifest(manifest, manifestPath);

    if (seen.has(manifest.id)) {
      fail(`id duplicado: "${manifest.id}"`, manifestPath);
    }
    seen.add(manifest.id);

    const node = {
      admin: false,
      runtime: "node",
      deps: [],
      tags: [],
      hidden: false,
      runnable: true,
      ...manifest,
      dir,
      manifestPath,
      entryPath: manifest.entry ? path.resolve(dir, manifest.entry) : null,
    };

    if (node.entryPath) {
      if (!isInside(dir, node.entryPath)) {
        fail(`entry sale de la carpeta del nodo: ${manifest.entry}`, manifestPath);
      }
      let stat;
      try {
        stat = fs.statSync(node.entryPath);
      } catch {
        fail(`entry no existe: ${manifest.entry}`, manifestPath);
      }
      if (!stat.isFile()) {
        fail(`entry no es un archivo: ${manifest.entry}`, manifestPath);
      }
    }

    node.deps = [...new Set(node.deps)];
    nodes.push(Object.freeze({ ...node, deps: Object.freeze(node.deps) }));
  }

  if (!nodes.length) {
    throw new RegistryError(`No hay nodos en ${root}`);
  }

  const ids = new Set(nodes.map((node) => node.id));
  for (const node of nodes) {
    for (const dep of node.deps) {
      if (!ids.has(dep)) {
        throw new RegistryError(
          `El nodo "${node.id}" depende de "${dep}", que no existe`,
        );
      }
    }
  }

  return nodes.sort((a, b) => a.id.localeCompare(b.id));
}

export function findNode(nodes, id) {
  return nodes.find((node) => node.id === id) ?? null;
}

export function visibleNodes(nodes, { all = false } = {}) {
  return all ? nodes : nodes.filter((node) => !node.hidden);
}
