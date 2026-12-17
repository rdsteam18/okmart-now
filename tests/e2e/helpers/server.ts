import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import net from "node:net";
import path from "node:path";

export type AppName = "storefront" | "admin";
export type ServerMode = "dev" | "start";

const ROOT_DIR = path.resolve(__dirname, "../../..");

function isPortOccupied(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    socket.setTimeout(700);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(false);
    });
  });
}

async function waitForPortFree(port: number, timeoutMs = 6_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!(await isPortOccupied(port))) {
      return;
    }
    await new Promise((r) => setTimeout(r, 200));
  }
}

async function waitForServer(
  port: number,
  proc: ChildProcess,
  getLogs: () => string,
  timeoutMs = 90_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (proc.exitCode !== null) {
      throw new Error(
        `Test-managed Next.js server on port ${port} exited early with code ${proc.exitCode}\n${getLogs()}`,
      );
    }
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`);
      if (res.status === 200) {
        return;
      }
    } catch {
      // Server still starting.
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(
    `Timed out waiting for Next.js server on port ${port}\n${getLogs()}`,
  );
}

export interface ManagedServer {
  baseUrl: string;
  stop: () => Promise<void>;
}

export async function startManagedAppServer(
  app: AppName,
  port: number,
  mode: ServerMode,
  extraEnv?: Record<string, string>,
): Promise<ManagedServer> {
  if (await isPortOccupied(port)) {
    throw new Error(
      `Port ${port} is already occupied by an external process. Refusing to terminate unrelated processes.`,
    );
  }

  const appDir = path.join(ROOT_DIR, "apps", app);
  const nextBin = path.join(
    appDir,
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );
  const args =
    mode === "dev"
      ? [nextBin, "dev", "--turbopack", "-p", String(port), "-H", "127.0.0.1"]
      : [nextBin, "start", "-p", String(port), "-H", "127.0.0.1"];

  const proc = spawn(process.execPath, args, {
    cwd: appDir,
    detached: process.platform !== "win32",
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      NODE_OPTIONS: process.env.NODE_OPTIONS || "--max-old-space-size=1536",
      ...(extraEnv ?? {}),
    },
  });

  const tailLines: string[] = [];
  const capture = (chunk: Buffer) => {
    const lines = chunk.toString("utf8").split(/\r?\n/).filter(Boolean);
    for (const line of lines) {
      tailLines.push(line);
      if (tailLines.length > 25) {
        tailLines.shift();
      }
    }
  };
  proc.stdout?.on("data", capture);
  proc.stderr?.on("data", capture);

  try {
    await waitForServer(port, proc, () => tailLines.join("\n"));
  } catch (err) {
    await stopProcessTree(proc, port);
    throw err;
  }

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    stop: () => stopProcessTree(proc, port),
  };
}

async function stopProcessTree(
  proc: ChildProcess,
  port: number,
): Promise<void> {
  if (proc.pid && proc.exitCode === null) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      try {
        process.kill(-proc.pid, "SIGTERM");
      } catch {
        proc.kill("SIGTERM");
      }
      await waitForPortFree(port, 4_000);
      if (proc.exitCode === null || (await isPortOccupied(port))) {
        try {
          process.kill(-proc.pid, "SIGKILL");
        } catch {
          proc.kill("SIGKILL");
        }
      }
    }
  }
  await waitForPortFree(port, 4_000);
}
