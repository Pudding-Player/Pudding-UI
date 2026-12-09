import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const command = process.argv[2] ?? "dev";
if (!["dev", "build", "serve"].includes(command))
  throw new Error("Unknown preview command");
const scratch = resolve(root, "target/tmp");
await mkdir(scratch, { recursive: true });
process.env.TEMP = process.env.TMP = process.env.TMPDIR = scratch;
const { loadConfig, standaloneConfig } = await import("loom-frame/vite");
const { createServer, preview, build } = await import("vite");
const frame = await loadConfig(root);
const config = await standaloneConfig(frame, root);
const { light, dark } = frame.libraries[0].defaults;
config.plugins = [
  ...(config.plugins ?? []),
  {
    name: "pudding-preview-background",
    transformIndexHtml(html, { filename }) {
      if (!filename.endsWith("preview.html")) return html;
      return [
        {
          tag: "script",
          injectTo: "head-prepend",
          children: `
            const canvas = document.documentElement;
            if (parent === window) {
              const mode = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";
              canvas.dataset.puddingPreview = mode;
              canvas.dataset.theme = mode;
            } else {
              addEventListener("message", (event) => {
                if (event.source !== parent || event.origin !== location.origin || event.data?.type !== "frame:render") return;
                if (canvas.hasAttribute("data-pudding-preview-ready")) return;
                canvas.dataset.theme = event.data.theme?.mode === "dark" ? "dark" : "light";
              });
            }
          `,
        },
        {
          tag: "style",
          injectTo: "head-prepend",
          children: `
            html:not([data-pudding-preview-ready]) { background: var(--pudding-preview-initial, transparent) !important; }
            html:not([data-pudding-preview-ready]) body { background: transparent !important; }
            html[data-pudding-preview="light"] { --pudding-preview-initial: ${light.surface}; color-scheme: light; }
            html[data-pudding-preview="dark"] { --pudding-preview-initial: ${dark.surface}; color-scheme: dark; }
            html[data-pudding-preview][data-pudding-preview-ready] { background: var(--surface) !important; }
            html[data-pudding-preview] body { background: var(--surface); color: var(--text, CanvasText); }
          `,
        },
      ];
    },
  },
];
config.cacheDir = resolve(root, "target/frame-cache");
if (command === "build") await build(config);
else {
  const server =
    command === "dev" ? await createServer(config) : await preview(config);
  if ("listen" in server) await server.listen();
  server.printUrls();
  const stop = async () => {
    if ("close" in server) await server.close();
    else await new Promise((done) => server.httpServer.close(done));
    process.exit(0);
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
