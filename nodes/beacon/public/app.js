const KIND_LABEL = {
  library: "biblioteca",
  tool: "herramienta",
  service: "servicio",
  admin: "admin",
  runner: "runner",
};

const SUDO_LABEL = {
  root: "root",
  nopasswd: "sin contraseña",
  password: "con contraseña",
  blocked: "bloqueado",
  missing: "no disponible",
};

const STATUS_LABEL = {
  ok: "ok",
  start: "inicio",
  denied: "denegado",
  error: "error",
  warning: "aviso",
};

const $ = (id) => document.getElementById(id);

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function formatUptime(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

function formatTime(iso) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleTimeString("es-ES", { hour12: false });
}

function setLive(state, label) {
  const live = $("live");
  if (!live) return;
  live.dataset.state = state;
  setText("live-label", label);
}

function renderIdentity(status) {
  const id = status.identity ?? {};
  setText("user", id.user ?? "—");
  setText("uid", `${id.uid ?? "?"} / ${id.euid ?? "?"}`);

  const mode = $("mode");
  if (mode) {
    mode.dataset.root = id.isRoot ? "true" : "false";
    mode.textContent = id.isRoot ? "root real" : "usuario";
  }

  setText("sudo", SUDO_LABEL[id.sudo] ?? id.sudo ?? "—");

  const hint = $("admin-hint");
  if (hint) {
    hint.textContent = id.isRoot
      ? "EUID 0: los nodos root están disponibles. El resto sigue bloqueado durante una operación admin."
      : "Los nodos root requieren sudo -E. Cada intento denegado queda en la auditoría.";
  }
}

function renderCounts(status) {
  const counts = status.counts ?? {};
  setText("count-nodes", counts.nodes ?? status.nodes?.length ?? 0);
  setText("count-admin", counts.admin ?? 0);
  setText("count-services", counts.services ?? 0);
  setText("uptime", formatUptime(status.uptimeSeconds));
  setText("version", `v${status.version ?? "0.1.0"}`);
}

function renderNodes(status) {
  const body = $("nodes");
  if (!body) return;

  const nodes = [...(status.nodes ?? [])].sort((a, b) =>
    a.id.localeCompare(b.id),
  );

  body.replaceChildren();
  if (!nodes.length) {
    const row = el("tr");
    const cell = el("td", "empty", "No hay nodos visibles.");
    cell.colSpan = 6;
    row.append(cell);
    body.append(row);
    return;
  }

  for (const node of nodes) {
    const row = el("tr");

    const idCell = el("td");
    idCell.append(el("code", null, node.id));

    const nameCell = el("td", null, node.name);
    const kindCell = el("td");
    kindCell.append(
      el(
        "span",
        `kind-${node.kind}`,
        KIND_LABEL[node.kind] ?? node.kind,
      ),
    );

    const accessCell = el("td");
    accessCell.append(
      el(
        "span",
        `tag ${node.admin ? "root" : "user"}`,
        node.admin ? "root" : "usuario",
      ),
    );

    const depsCell = el(
      "td",
      null,
      node.deps?.length ? node.deps.join(", ") : "—",
    );
    const summaryCell = el("td", null, node.summary);
    if (node.hidden) summaryCell.append(el("small", "empty", " · interno"));
    if (node.runnable === false) summaryCell.append(el("small", "empty", " · no ejecutable"));

    row.append(idCell, nameCell, kindCell, accessCell, depsCell, summaryCell);
    body.append(row);
  }
}

function renderAudit(status) {
  const list = $("audit");
  if (!list) return;

  if (status.auditPath) setText("audit-path", status.auditPath);

  const entries = status.audit ?? [];
  list.replaceChildren();

  if (!entries.length) {
    list.append(el("li", "empty", status.auditError ?? "Sin actividad registrada todavía."));
    return;
  }

  for (const entry of [...entries].reverse()) {
    const item = el("li");

    const time = el("time", null, formatTime(entry.ts));
    time.dateTime = entry.ts ?? "";

    const who = el("span", "who", entry.user ?? "—");

    const what = el("span", "what", `${entry.action ?? "?"} `);
    what.append(el("small", null, entry.detail ?? ""));

    const status = String(entry.status ?? "?");
    const badge = el(
      "span",
      `status status-${status}`,
      STATUS_LABEL[status] ?? status,
    );

    item.append(time, who, what, badge);
    list.append(item);
  }
}

function render(status) {
  renderIdentity(status);
  renderCounts(status);
  renderNodes(status);
  renderAudit(status);
  setLive("open", "en vivo");
}

async function refresh() {
  try {
    const response = await fetch("/api/status", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch (error) {
    setLive("closed", "sin conexión");
    const list = $("audit");
    if (list && !list.children.length) {
      list.replaceChildren(el("li", "empty", `No se pudo consultar Beacon: ${error.message}`));
    }
  }
}

function subscribe() {
  if (typeof EventSource === "undefined") return;

  const source = new EventSource("/events");

  source.addEventListener("open", () => setLive("open", "en vivo"));
  source.addEventListener("status", (event) => {
    try {
      render(JSON.parse(event.data));
    } catch {
      // Un evento corrupto no debe romper el panel.
    }
  });
  source.addEventListener("error", () => {
    setLive("closed", "reconectando…");
  });
}

refresh();
subscribe();
