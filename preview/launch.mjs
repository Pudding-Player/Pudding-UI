import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const command = process.argv[2] ?? "dev";
if (!["dev", "build", "serve"].includes(command)) throw new Error("Unknown preview command");
const scratch = resolve(root, "target/tmp");
await mkdir(scratch, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = scratch;
const { loadConfig, standaloneConfig } = await import("loom-frame/vite");
const { createServer, preview, build } = await import("vite");
const config = await standaloneConfig(await loadConfig(root), root);
config.cacheDir = resolve(root, "target/frame-cache");
if (command === "build") await build(config);
else {
  const server = command === "dev" ? await createServer(config) : await preview(config);
  if ("listen" in server) await server.listen();
  server.printUrls();
  const stop = async () => {
    if ("close" in server) await server.close();
    else await new Promise(done => server.httpServer.close(done));
    process.exit(0);
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
