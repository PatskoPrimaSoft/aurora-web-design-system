import { buildLegacyCatalogue } from "../design-system/tools/catalog/build.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { buildAll } from "../tools/build.js";
import { fixtureRoot } from "../design-system/tests/helpers/build-root.js";
const root = fixtureRoot();
try {
  assert.equal(
    existsSync(join(root, "design-system/components/bundle.js")),
    false,
  );
  assert.equal(existsSync(join(root, "tokens.json")), false);
  await buildAll({ root });
  for (const file of [
    "dist/styles.css",
    "dist/tokens.css",
    ".tmp/package/package.json",
    ".tmp/package/tokens.json",
    ".tmp/package/fonts/MaterialSymbolsOutlined.woff2",
    ".tmp/package/assets/fonts/inter-tight/InterTight-Regular.woff2",
  ])
    assert.ok(existsSync(join(root, file)), file);
  for (const file of [
    "tokens.json",
    "tokens.css",
    "fonts",
    "assets",
    "components",
    "templates",
    "lint",
    "docs/usage.md",
  ])
    assert.equal(
      existsSync(join(root, file)),
      false,
      `generated copy in source root: ${file}`,
    );
  for (const file of [
    "dist/react",
    "site",
    ".tmp/runtime",
    "design-system/components/bundle.js",
    ".tmp/package/dist/react",
    ".tmp/package/components/src/index.js",
    ".tmp/package/components/DsButton",
  ]) {
    assert.equal(existsSync(join(root, file)), false, file);
  }
  await buildLegacyCatalogue({ root });
  for (const file of [
    "site/index.html",
    "site/cards.json",
    "site/runtime.js",
    ".tmp/runtime/components.js",
    "design-system/components/bundle.js",
  ]) {
    assert.ok(existsSync(join(root, file)), file);
  }
  assert.equal(
    JSON.parse(readFileSync(join(root, "site/cards.json"))).length,
    2,
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(
  "clean-build: sources in a spaced/Cyrillic path produce package and catalogue without saved bundles",
);
