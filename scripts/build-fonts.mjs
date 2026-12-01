import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = fileURLToPath(new URL("../", import.meta.url));
const sourceDirectory = join(root, "assets/fonts");
const outputDirectory = join(root, "dist/fonts");
const extensions = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".json",
  ".css",
  ".html",
  ".md",
]);
const excluded = new Set(["node_modules", ".git", "dist", "target"]);
const directories = [join(root, "src"), join(root, "preview")];
for (let index = 2; index < process.argv.length; index += 2) {
  if (process.argv[index] !== "--text-dir" || !process.argv[index + 1]) {
    throw new Error("字体构建参数应为 --text-dir <界面源码目录>");
  }
  directories.push(resolve(root, process.argv[index + 1]));
}

// 文案与转义字符一同收集；用户输入中的额外字符仍由系统字体补齐。
const characters = new Set();
function addText(text) {
  for (const character of text) characters.add(character);
  for (const match of text.matchAll(
    /\\u(?:\{([0-9a-f]{1,6})\}|([0-9a-f]{4}))/gi,
  )) {
    const codepoint = parseInt(match[1] ?? match[2], 16);
    if (codepoint <= 0x10ffff) characters.add(String.fromCodePoint(codepoint));
  }
}
async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((left, right) =>
    left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
  );
  for (const entry of entries) {
    if (excluded.has(entry.name) || entry.isSymbolicLink()) continue;
    const source = join(directory, entry.name);
    if (entry.isDirectory()) await collect(source);
    else if (extensions.has(extname(entry.name)))
      addText(await readFile(source, "utf8"));
  }
}

// 保留输入中常用的拉丁字母、组合音标、标点与全角符号。
for (const [start, end] of [
  [0x20, 0x24f],
  [0x300, 0x36f],
  [0x2000, 0x206f],
  [0x3000, 0x303f],
  [0xff00, 0xffef],
]) {
  for (let codepoint = start; codepoint <= end; codepoint++) {
    characters.add(String.fromCodePoint(codepoint));
  }
}
for (const directory of new Set(directories)) await collect(directory);
const text = [...characters]
  .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
  .join("");
const source = await readFile(join(sourceDirectory, "NotoSansSC.ttf"));
const metadata = JSON.parse(
  (await readFile(join(sourceDirectory, "source.json"), "utf8")).replace(
    /^\uFEFF/,
    "",
  ),
);
const license = await readFile(join(sourceDirectory, "OFL.txt"), "utf8");
if (createHash("sha256").update(source).digest("hex") !== metadata.sha256) {
  throw new Error("Noto Sans SC 源字体校验失败");
}
const subset = await subsetFont(source, text, {
  targetFormat: "woff2",
  variationAxes: { wght: { min: 400, max: 700, default: 400 } },
  preserveNameIds: [0, 13, 14],
});
await mkdir(outputDirectory, { recursive: true });
await writeFile(join(outputDirectory, "noto-sans-sc.woff2"), subset);
await copyFile(
  join(sourceDirectory, "OFL.txt"),
  join(outputDirectory, "OFL.txt"),
);
// 授权随 CSS 进入消费方的生产包；完整源字体只作为构建输入，不复制到 dist。
await writeFile(
  join(dirname(outputDirectory), "fonts.css"),
  `/*!\n${license.trim()}\n*/
@font-face {
  font-family: "Noto Sans SC";
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
  src: url("./fonts/noto-sans-sc.woff2") format("woff2");
}
:root {
  --font-license: url("./fonts/OFL.txt");
}
`,
);
console.log(
  `Noto Sans SC: ${(source.length / 1024 / 1024).toFixed(2)} MiB → ${(subset.length / 1024).toFixed(1)} KiB, ${characters.size} 个文案字符，字重 400–700`,
);
