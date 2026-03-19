import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = dirname(__dirname);

const spawnNodeProcess = (label, args, color) => {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: process.env,
    stdio: ["inherit", "pipe", "pipe"]
  });

  const prefix = (chunk, stream) => {
    const text = chunk.toString();
    const lines = text.split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      stream.write(`${color}[${label}]\x1b[0m ${line}\n`);
    }
  };

  child.stdout.on("data", (chunk) => prefix(chunk, process.stdout));
  child.stderr.on("data", (chunk) => prefix(chunk, process.stderr));
  return child;
};

const backend = spawnNodeProcess("backend", [join(root, "backend", "server.mjs")], "\x1b[32m");
const frontend = spawnNodeProcess("frontend", [join(root, "node_modules", "vite", "bin", "vite.js")], "\x1b[36m");

const shutdown = (code = 0) => {
  if (!backend.killed) backend.kill();
  if (!frontend.killed) frontend.kill();
  process.exit(code);
};

backend.on("exit", (code) => {
  if (code && code !== 0) {
    shutdown(code);
  }
});

frontend.on("exit", (code) => {
  shutdown(code ?? 0);
});

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
