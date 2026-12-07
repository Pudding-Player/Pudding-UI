import { copyFile, mkdir, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, dirname, extname } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
async function copyAssets(directory, relative = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const next = join(relative, entry.name);
    const source = join(directory, entry.name);
    if (entry.isDirectory()) await copyAssets(source, next);
    else if ([".css", ".png", ".svg"].includes(extname(entry.name))) {
      const destination = join(root, "dist", next);
      await mkdir(dirname(destination), { recursive: true });
      await copyFile(source, destination);
    }
  }
}
await copyAssets(join(root, "src"));
