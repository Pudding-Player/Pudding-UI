import { readFileSync } from "node:fs";
import type { FrameConfig } from "loom-frame";
import { readDesign } from "./design.ts";

export default {
  name: "Pudding UI",
  outDir: "target/frame",
  storage: { namespace: "pudding-ui-standalone" },
  libraries: [
    {
      key: "pudding",
      name: "Pudding UI",
      catalog: "./preview/catalog.ts",
      renderer: "./preview/renderer.tsx",
      packages: ["@pudding/ui"],
      sourceRoots: ["src"],
      styles: ["@pudding/ui/styles.css", "@pudding/ui/motion.css"],
      defaults: readDesign(
        readFileSync(new URL("../src/styles.css", import.meta.url), "utf8"),
      ),
      preview: { scene: true, states: true, highlight: true, language: "tsx" },
    },
  ],
  plugins: [],
} satisfies FrameConfig;
