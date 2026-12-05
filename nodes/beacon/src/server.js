import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  AuditLog,
  VERSION,
  WATERMARK,
  identity,
  sudoState,
} from "@aqua/core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(HERE, "..", "public");

const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self'",
  "script-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

function headers(type) {
  return {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": CSP,
  };
}

function send(res, status, type, body) {
  res.writeHead(status, headers(type));
  res.end(body);
}

function sendJson(res, status, value) {
  send(res, status, "application/json; charset=utf-8", JSON.stringify(value));
}

function safeTail(audit, limit) {
  try {
    return { entries: audit.tail(limit), error: null };
  } catch (error) {
    return { entries: [], error: error.message };
  }
}

export function statusPayload({
  registry,
  audit,
  env = process.env,
  startedAt = Date.now(),
  sudo,
}) {
  const id = identity(env);
  const { entries, error } = safeTail(audit, 10);

  return {
    brand: "Aqua Campanis",
    watermark: WATERMARK,
    version: VERSION,
    now: new Date().toISOString(),
    uptimeSeconds: Math.max(
      0,
      Math.round((Date.now() - startedAt) / 1000),
    ),
    identity: {
      user: id.user,
      uid: id.uid,
      euid: id.euid,
      isRoot: id.isRoot,
      sudoUser: id.sudoUser,
      sudo: sudo ?? sudoState({ env }),
    },
    nodes: registry.map((node) => ({
      id: node.id,
      name: node.name,
      version: node.version ?? "0.1.0",
      summary: node.summary,
      kind: node.kind,
      admin: Boolean(node.admin),
      hidden: Boolean(node.hidden),
      runnable: node.runnable !== false,
      deps: [...node.deps],
      tags: [...node.tags],
    })),
    counts: {
      nodes: registry.length,
      admin: registry.filter((node) => node.admin).length,
      services: registry.filter((node) => node.kind === "service").length,
    },
    audit: entries,
    auditPath: audit.path ?? null,
    auditError: error,
  };
}

function servePublic(res, file, type) {
  const target = path.join(PUBLIC_DIR, file);
  try {
    const body = fs.readFileSync(target);
    send(res, 200, type, body);
  } catch {
    send(res, 500, "text/plain; charset=utf-8", "No se pudo cargar la interfaz.\n");
  }
}

/**
 * Servidor HTTP de solo lectura. No ejecuta nodos ni acepta acciones:
 * expone estado, registro y un stream SSE.
 */
export function createBeacon({
  registry = [],
  audit = new AuditLog(),
  env = process.env,
  startedAt = Date.now(),
} = {}) {
  const sudo = sudoState({ env });
  const clients = new Set();

  const payload = () =>
    statusPayload({ registry, audit, env, startedAt, sudo });

  const server = http.createServer((req, res) => {
    let url;
    try {
      url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    } catch {
      sendJson(res, 400, { error: "petición inválida" });
      return;
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      sendJson(res, 405, { error: "método no permitido" });
      return;
    }

    switch (url.pathname) {
      case "/":
        servePublic(res, "index.html", "text/html; charset=utf-8");
        return;
      case "/assets/styles.css":
        servePublic(res, "styles.css", "text/css; charset=utf-8");
        return;
      case "/assets/app.js":
        servePublic(res, "app.js", "text/javascript; charset=utf-8");
        return;
      case "/api/health":
        sendJson(res, 200, { ok: true, uptimeSeconds: payload().uptimeSeconds });
        return;
      case "/api/status":
        sendJson(res, 200, payload());
        return;
      case "/api/nodes":
        sendJson(res, 200, {
          nodes: payload().nodes,
          counts: payload().counts,
          watermark: WATERMARK,
        });
        return;
      case "/api/audit": {
        const limit = Math.min(
          100,
          Math.max(1, Number(url.searchParams.get("limit") ?? 20) || 20),
        );
        sendJson(res, 200, safeTail(audit, limit));
        return;
      }
      case "/events": {
        res.writeHead(200, {
          ...headers("text/event-stream; charset=utf-8"),
          Connection: "keep-alive",
        });
        res.write(`event: status\ndata: ${JSON.stringify(payload())}\n\n`);
        clients.add(res);
        req.on("close", () => {
          clients.delete(res);
        });
        return;
      }
      default:
        sendJson(res, 404, { error: "no encontrado" });
    }
  });

  const timer = setInterval(() => {
    if (!clients.size) return;
    const data = `event: status\ndata: ${JSON.stringify(payload())}\n\n`;
    for (const client of clients) client.write(data);
  }, 3000);
  timer.unref?.();

  server.on("close", () => {
    clearInterval(timer);
    for (const client of clients) client.end();
    clients.clear();
  });

  return server;
}
