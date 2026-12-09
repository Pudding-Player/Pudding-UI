import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { SemVer } from "semver";

/** Validate the canonical SemVer used by BGI's Semver 3 SDK. */
export function validateVersion(version) {
  if (
    typeof version !== "string" ||
    !/^[0-9]/.test(version) ||
    version.trim() !== version
  ) {
    throw new Error("版本号必须符合 SemVer，例如 0.1.2 或 0.2.0-alpha.1");
  }
  return new SemVer(version, { loose: false });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const manifest = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  const parsed = validateVersion(manifest.version);
  const tag = process.env.RELEASE_TAG;
  if (tag && tag !== "v" + manifest.version)
    throw new Error("标签与组件包版本不一致");
  console.log(
    JSON.stringify({
      version: manifest.version,
      prerelease: parsed.prerelease.length > 0,
    }),
  );
}
