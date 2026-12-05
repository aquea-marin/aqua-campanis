import { spawn } from "node:child_process";
import { repoRoot } from "./paths.js";

export class RunnerError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "RunnerError";
    this.code = "RUNNER_ERROR";
  }
}

export function buildCommand(node, extraArgs = []) {
  if (!node) throw new RunnerError("Nodo desconocido");
  if (node.runnable === false) {
    throw new RunnerError(`El nodo "${node.id}" no se ejecuta directamente`);
  }

  if (node.runtime === "exec") {
    const [command, ...baseArgs] = node.exec;
    return {
      command,
      args: [...baseArgs, ...extraArgs],
      cwd: node.dir,
      node: node.id,
    };
  }

  if (!node.entryPath) {
    throw new RunnerError(
      `El nodo "${node.id}" es una biblioteca y no tiene entry`,
    );
  }

  return {
    command: process.execPath,
    args: [node.entryPath, ...extraArgs],
    cwd: node.dir,
    node: node.id,
  };
}

/**
 * Ejecuta un nodo. Por defecto hereda stdio para que los juegos y TUI
 * funcionen igual que si se lanzaran a mano.
 */
export async function runNode(
  node,
  extraArgs = [],
  { dryRun = false, stdio = "inherit", env = process.env } = {},
) {
  const command = buildCommand(node, extraArgs);
  if (dryRun) {
    return { ...command, code: 0, signal: null, dryRun: true };
  }

  const childEnv = {
    ...env,
    AQUA_NODE: node.id,
    AQUA_NODE_DIR: node.dir,
    AQUA_REPO_ROOT: repoRoot(),
    AQUA_ADMIN: node.admin ? "1" : "0",
  };

  return await new Promise((resolve, reject) => {
    const child = spawn(command.command, command.args, {
      cwd: command.cwd,
      stdio,
      env: childEnv,
    });

    child.once("error", (error) => {
      reject(
        new RunnerError(
          `No se pudo ejecutar "${node.id}": ${error.message}`,
          { cause: error },
        ),
      );
    });

    child.once("exit", (code, signal) => {
      resolve({
        ...command,
        code: code ?? (signal ? 1 : 0),
        signal,
        dryRun: false,
      });
    });
  });
}
