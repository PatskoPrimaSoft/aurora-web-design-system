import assert from "node:assert/strict";
import {
  mkdirSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { buildAll } from "../tools/build.js";
import { fixtureRoot } from "../design-system/tests/helpers/build-root.js";
const root = fixtureRoot();
const digest = () => {
  const files = {};
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const p = dir + "/" + e.name;
      if (e.isDirectory()) walk(p);
      else
        files[p] = createHash("sha256")
          .update(readFileSync(join(root, p)))
          .digest("hex");
    }
  };
  walk("dist");
  walk(".tmp/package");
  return files;
};
try {
  await buildAll({ root });
  const first = digest();
  const removed = join(root, "dist/react");
  mkdirSync(removed);
  writeFileSync(join(removed, "index.mjs"), "old React build");
  const stale = join(root, ".tmp/package/removed-source.js");
  writeFileSync(stale, "stale");
  await buildAll({ root });
  assert.equal(existsSync(stale), false, "stale package files must be removed");
  assert.equal(existsSync(join(root, ".tmp/package/dist/react")), false);
  rmSync(removed, { recursive: true });
  assert.deepEqual(digest(), first);
  const source = join(root, 'design-system/styles/motion.css');
  writeFileSync(source, readFileSync(source, 'utf8') + '\n/* changed source */\n');
  await buildAll({root});
  const updated = digest();
  assert.notEqual(updated['dist/styles.css'],first['dist/styles.css']);
  assert.notEqual(updated['.tmp/package/dist/styles.css'],first['.tmp/package/dist/styles.css']);
  writeFileSync(join(root, 'design-system/tokens/source.json'), '{');
  await assert.rejects(buildAll({root}));
  assert.deepEqual(digest(),updated,'invalid tokens must leave the previous package intact');
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(
  "deterministic-build: equal bytes, fresh source changes and atomic failure passed",
);
