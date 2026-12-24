import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  mkdtempSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
export function fixtureRoot() {
  const root = mkdtempSync(join(tmpdir(), "aurora сборка пробел "));
  const source = fileURLToPath(new URL("../../../", import.meta.url));
  function copy(path) {
    const src = join(source, path),
      dest = join(root, path);
    if (statSync(src).isDirectory()) {
      for (const entry of readdirSync(src)) copy(join(path, entry));
    } else {
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(src, dest);
    }
  }
  for (const name of [
    "package.json",
    "design-system/tokens/source.json",
    "design-system/tokens/webfonts-selfhost.css",
    "design-system/styles",
    "design-system/fonts",
    "design-system/assets/fonts",
    "design-system/components/src/components/charts",
  ])
    copy(name);
  return root;
}
