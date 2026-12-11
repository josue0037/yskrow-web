import { createRequire as topLevelCreateRequire } from 'module';
const require = topLevelCreateRequire(import.meta.url);

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/log.js
function log(level, message, prefix = "[server]") {
  const line = `${prefix} ${message}
`;
  if (level === "error") {
    process.stderr.write(line);
  } else {
    process.stdout.write(line);
  }
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/parse-timeout.js
function parseTimeout(envValue, defaultMs, prefix) {
  if (envValue === void 0 || envValue === "") {
    return defaultMs;
  }
  const parsed = Number(envValue);
  if (!Number.isInteger(parsed) || parsed < 1) {
    log("warn", `Invalid timeout value "${envValue}", using default ${defaultMs}ms`, prefix);
    return defaultMs;
  }
  return parsed;
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/health-check.js
import http from "node:http";
function waitForReady(host, port, startupTimeoutMs, path = "/") {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + startupTimeoutMs;
    let settled = false;
    function settle(fn) {
      if (!settled) {
        settled = true;
        fn();
      }
    }
    function poll() {
      if (Date.now() >= deadline) {
        settle(() => reject(new Error(`Server did not become ready within ${startupTimeoutMs}ms`)));
        return;
      }
      const req = http.get({ host, port, path, timeout: 2e3 }, (res) => {
        res.resume();
        settle(() => resolve());
      });
      req.on("error", () => {
        if (settled)
          return;
        if (Date.now() < deadline) {
          setTimeout(poll, 100);
        } else {
          settle(() => reject(new Error(`Server did not become ready within ${startupTimeoutMs}ms`)));
        }
      });
      req.on("timeout", () => {
        req.destroy();
      });
    }
    poll();
  });
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/shutdown.js
var registeredServers = /* @__PURE__ */ new Set();
var shuttingDown = false;
function gracefulShutdown(gracePeriodMs, prefix) {
  if (shuttingDown)
    return;
  shuttingDown = true;
  const servers = Array.from(registeredServers);
  registeredServers.clear();
  let exited = false;
  const exit = (reason) => {
    if (exited)
      return;
    exited = true;
    const message = reason === "drained" ? `Shutdown complete after draining in-flight requests (grace ${gracePeriodMs}ms)` : reason === "error" ? `Shutdown complete after server close error (grace ${gracePeriodMs}ms)` : `Shutdown complete after ${gracePeriodMs}ms grace period`;
    log("info", message, prefix);
    process.exit(0);
  };
  const timer = setTimeout(() => exit("timeout"), gracePeriodMs);
  if (servers.length === 0) {
    return;
  }
  if (typeof timer.unref === "function")
    timer.unref();
  let remaining = servers.length;
  let hadError = false;
  for (const server of servers) {
    try {
      server.close((err) => {
        if (err) {
          hadError = true;
          log("warn", `Error closing server: ${err.message}`, prefix);
        }
        remaining -= 1;
        if (remaining === 0) {
          clearTimeout(timer);
          exit(hadError ? "error" : "drained");
        }
      });
    } catch (err) {
      hadError = true;
      log("warn", `close() threw: ${err instanceof Error ? err.message : String(err)}`, prefix);
      remaining -= 1;
      if (remaining === 0) {
        clearTimeout(timer);
        exit("error");
      }
    }
  }
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/lifecycle.js
var DEFAULT_SHUTDOWN_GRACE_PERIOD_MS = 500;
async function runPostListenLifecycle(config, host, port, earlySigtermHandler) {
  const prefix = config.logPrefix ?? "[server]";
  const startupTimeoutMs = parseTimeout(process.env.STARTUP_TIMEOUT_MS, config.healthCheck?.timeoutMs ?? 3e4, prefix);
  const gracePeriodMs = parseTimeout(process.env.SHUTDOWN_GRACE_PERIOD_MS, config.gracePeriodMs ?? DEFAULT_SHUTDOWN_GRACE_PERIOD_MS, prefix);
  process.once("uncaughtException", (err) => {
    log("error", `Uncaught exception: ${err instanceof Error ? err.stack : err}`, prefix);
    process.exit(1);
  });
  process.once("unhandledRejection", (reason) => {
    log("error", `Unhandled rejection: ${reason instanceof Error ? reason.stack : reason}`, prefix);
    process.exit(1);
  });
  process.on("SIGTERM", () => gracefulShutdown(gracePeriodMs, prefix));
  if (earlySigtermHandler) {
    process.removeListener("SIGTERM", earlySigtermHandler);
  }
  const healthPath = config.healthCheck?.path ?? "/";
  log("info", `Starting server on ${host}:${port} (startupTimeout=${startupTimeoutMs}ms, gracePeriod=${gracePeriodMs}ms)`, prefix);
  await waitForReady(host, port, startupTimeoutMs, healthPath);
}
export {
  runPostListenLifecycle
};
