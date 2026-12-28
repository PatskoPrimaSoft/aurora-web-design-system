import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  verificationSteps,
  verificationGroups,
  stepsForGroup,
} from "../tools/verify.mjs";
import browserConfig from "../playwright.config.mjs";
import { planSiteChecks } from "../documentation-site/tests/plan.mjs";
import { articles } from "../documentation-site/tests/fixtures/articles.mjs";

const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
);
const required = [
  ...pkg.scripts["test:ui"].matchAll(
    /\bnode\s+((?:(?:design-system|ng-ui-kit)\/)?tests\/[^\s]+\.test\.m?js)/g,
  ),
].map((match) => match[1]);
assert.ok(
  required.length > 0,
  "test:ui must contain recognizable test commands",
);
const included = new Set(verificationSteps.flatMap(([, args]) => args));
for (const path of required)
  assert.ok(included.has(path), `verify omits npm test:ui check: ${path}`);
assert.deepEqual(
  stepsForGroup("build").map(([name]) => name),
  ["build-package"],
);
assert.equal(pkg.scripts.build, "node tools/build.js");
assert.ok(!pkg.scripts["build:catalog"]);
const workflow = readFileSync(
  new URL("../.github/workflows/ci.yml", import.meta.url),
  "utf8",
);
assert.match(
  workflow,
  /name: Install isolated browser\s+if: matrix.group == 'components' \|\| matrix.group == 'angular'/,
);
assert.equal(
  new Set(verificationSteps.map(([name]) => name)).size,
  verificationSteps.length,
  "verification step names must be unique",
);
assert.deepEqual(
  stepsForGroup("catalogue")
    .filter(([name]) => name.startsWith("documentation-site-"))
    .map(([name]) => name),
  [
    "documentation-site-format",
    "documentation-site-build",
    "documentation-site-unit",
    "documentation-site-browser",
    "documentation-site-compat",
  ],
  "catalogue CI must format-check, build and exercise the Angular documentation site",
);
const [, siteBuild] = stepsForGroup("catalogue").find(
  ([name]) => name === "documentation-site-build",
);
assert.equal(
  "node " + siteBuild.slice(0, -2).join(" "),
  pkg.scripts["build:pages"],
  "CI must exercise the same static build as the Pages workflow",
);
assert.deepEqual(siteBuild.slice(-2), ["/site-check/", "--from-build"]);
assert.ok(!pkg.scripts["build:pages"].includes("--from-build"));
const [, smoke] = stepsForGroup("catalogue").find(
  ([name]) => name === "documentation-site-browser",
);
const { tasks, workers } = planSiteChecks(smoke.slice(1));
const names = tasks.map(({ name }) => name);
assert.equal(workers, 2);
assert.equal(new Set(names).size, names.length);
assert.deepEqual(
  names.filter((name) => name.startsWith("articles/")),
  Object.keys(articles).map((slug) => "articles/" + slug),
);
const focused = planSiteChecks([
  "components",
  "checkbox",
  "spinner",
  "--workers=1",
]);
assert.equal(focused.workers, 1);
assert.deepEqual(
  focused.tasks.map(({ name }) => name),
  [
    "icon",
    "button",
    "fab",
    "checkbox",
    "spinner",
    "form-field",
    "tabs",
    "labels",
  ],
);
for (const { name } of focused.tasks) assert.ok(names.includes(name), name);
assert.deepEqual(
  planSiteChecks(["--pages=colors"]).tasks.map(({ name }) => name),
  names.filter(
    (name) => !name.startsWith("articles/") || name === "articles/colors",
  ),
  "An article filter without explicit groups keeps the other default checks",
);
assert.deepEqual(
  planSiteChecks([
    "articles",
    "--pages=colors,colors,shape",
    "articles/shape",
  ]).tasks.map(({ name }) => name),
  ["articles/colors", "articles/shape"],
);
assert.throws(
  () => planSiteChecks(["articles", "--pages=unknown"]),
  /Unknown article/,
);
assert.throws(
  () => planSiteChecks(["tree", "--pages=colors"]),
  /articles group/,
);
assert.throws(() => planSiteChecks(["--workers=0"]), /workers/);
assert.throws(() => planSiteChecks(["unknown"]), /Unknown site test/);
const pages = readFileSync(
  new URL("../.github/workflows/pages.yml", import.meta.url),
  "utf8",
);
assert.match(pages, /npm run build:pages -- "\$BASE_PATH"/);
assert.match(pages, /path=\.tmp\/pages\/browser/);
assert.match(
  pages,
  /upload-pages-artifact@\S+\s+with:\s+path: \$\{\{ steps\.site\.outputs\.path \}\}/,
);
assert.deepEqual(verificationGroups, [
  "build",
  "components",
  "catalogue",
  "angular",
]);
assert.match(workflow, /group: \[components, catalogue, angular\]/);
assert.match(
  workflow,
  /matrix.group == 'catalogue'\s+run: npx playwright install --with-deps chromium firefox webkit/,
);
for (const [group, project] of [
  ["components", "design-system"],
  ["angular", "angular"],
]) {
  assert.ok(
    stepsForGroup(group).some(([, args]) =>
      args.includes("--project=" + project),
    ),
  );
  assert.ok(browserConfig.projects.some((p) => p.name === project));
}
assert.throws(() => stepsForGroup("unknown"), /Unknown verify group/);
assert.throws(() => stepsForGroup(""), /Unknown verify group/);
assert.equal(
  browserConfig.projects.find((project) => project.name === "angular").workers,
  1,
);
for (const dir of ["tests", "design-system/tests", "ng-ui-kit/tests"]) {
  for (const file of readdirSync(
    new URL("../" + dir + "/", import.meta.url),
  ).filter(
    (file) =>
      file.endsWith(".test.js") &&
      !["dist-cascade.test.js", "guard-bash.test.js"].includes(file),
  )) {
    assert.ok(
      included.has(dir + "/" + file),
      "missing verification: " + dir + "/" + file,
    );
  }
}
console.log("verification-plan: verify includes every test:ui check");
