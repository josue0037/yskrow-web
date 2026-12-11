import { createRequire as topLevelCreateRequire } from 'module';
const require = topLevelCreateRequire(import.meta.url);

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/parse-endpoint.js
function parseEndpoint(envValue) {
  if (envValue === void 0 || envValue === "") {
    return { host: "localhost", port: 3e3 };
  }
  const lastColon = envValue.lastIndexOf(":");
  if (lastColon < 0) {
    throw new Error(`Invalid endpoint format: "${envValue}". Expected "host:port".`);
  }
  const host = envValue.slice(0, lastColon);
  const portStr = envValue.slice(lastColon + 1);
  if (host.length === 0) {
    throw new Error(`Invalid endpoint format: "${envValue}". Host cannot be empty.`);
  }
  const port = Number(portStr);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid endpoint format: "${envValue}". Port must be an integer between 1 and 65535.`);
  }
  return { host, port };
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/loader.js
import { createRequire } from "node:module";
async function loadServerEntry(serverEntry, moduleSystem) {
  try {
    if (moduleSystem === "cjs") {
      const require2 = createRequire(import.meta.url);
      require2(serverEntry);
    } else {
      await import(serverEntry);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to load server entry "${serverEntry}" (${moduleSystem}): ${message}`);
  }
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/node_modules/@aws-amplifygen3/nodejs-server-runtime/dist/esm/proxy.js
async function startProxy(config) {
  const earlySigtermExit = () => {
    process.exit(0);
  };
  process.on("SIGTERM", earlySigtermExit);
  const { host, port } = parseEndpoint(process.env.AWS_LAMBDA_HTTP_ENDPOINT);
  process.env[config.envMapping.host] = host;
  process.env[config.envMapping.port] = String(port);
  if (config.extraEnv) {
    for (const [key, value] of Object.entries(config.extraEnv)) {
      process.env[key] = value;
    }
  }
  await loadServerEntry(config.serverEntry, config.moduleSystem);
  const { runPostListenLifecycle } = await import("./lifecycle-3V2LOD4W.js");
  await runPostListenLifecycle(config, host, port, earlySigtermExit);
}

// node_modules/.pnpm/@aws-amplifygen3+adapter-as_74c6a3d3efc4ee98e0199b4f10195fd7/node_modules/@aws-amplifygen3/adapter-astro/dist/bundle/runtime/proxy-entrypoint.ts
try {
  await startProxy({
    serverEntry: "./server/entry.mjs",
    moduleSystem: "esm",
    envMapping: { host: "HOST", port: "PORT" },
    logPrefix: "[astro]"
  });
} catch (err) {
  process.stderr.write(
    `[astro] Fatal: ${err instanceof Error ? err.stack ?? err.message : String(err)}
`
  );
  process.exit(1);
}
