import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const browser = (project) => [
  "node_modules/@playwright/test/cli.js",
  "test",
  "--project=" + project,
];
const checks = (dir, names) =>
  names.map((name) => [name, [dir + "/" + name + ".test.js"]]);

const groups = {
  build: [["build-package", ["tools/build.js"]]],
  components: [
    ["lint", ["design-system/lint/test/run.js"]],
    ...checks("design-system/tests", [
      "docs-links",
      "fonts",
      "token-model",
      "build",
    ]),
    ...checks("tests", [
      "verification-plan",
      "guard-command",
      "guard-hook",
      "ci-toolchain",
      "ci-artifact",
      "release-check",
      "package",
      "changelog-section",
      "pages",
      "clean-build",
      "deterministic-build",
    ]),
    ["css-browser", browser("design-system")],
    ["pack", ["tools/check-pack.js"]],
  ],
  catalogue: [
    [
      "documentation-site-format",
      ["documentation-site/tools/format.mjs", "--check"],
    ],
    [
      "documentation-site-build",
      [
        "documentation-site/tools/run.mjs",
        "pages",
        "/site-check/",
        "--from-build",
      ],
    ],
    ["documentation-site-unit", ["ng-ui-kit/tools/test-unit.mjs", "site"]],
    [
      "documentation-site-browser",
      ["documentation-site/tests/smoke.mjs", "--workers=2"],
    ],
    ["documentation-site-compat", ["documentation-site/tests/compat.mjs"]],
  ],
  angular: [
    ...checks("ng-ui-kit/tests", [
      "angular-package",
      "angular-theme",
      "angular-consumer-inputs",
      "angular-doc-examples",
    ]),
    ["angular-unit", ["ng-ui-kit/tools/test-unit.mjs", "library"]],
    ["angular-browser", browser("angular")],
  ],
};
export const verificationGroups = Object.keys(groups);
export const verificationSteps = Object.values(groups).flat();
export function stepsForGroup(group) {
  if (group === undefined) return verificationSteps;
  if (!Object.hasOwn(groups, group))
    throw Error("Unknown verify group: " + group);
  return groups[group];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const list = args.includes("--list");
  const requested = args.filter((arg) => arg !== "--list");
  if (requested.length > 1) throw Error("Specify a single verification group");
  const steps = stepsForGroup(requested[0]);
  const start = performance.now();
  const elapsed = (since) =>
    ((performance.now() - since) / 1000).toFixed(1) + "s";
  for (const [index, [name, command]] of steps.entries()) {
    const label = `verify: [${index + 1}/${steps.length}] ${name}`;
    if (list) {
      console.log(label, "node", ...command);
      continue;
    }
    console.log("\n" + label);
    const stepStart = performance.now();
    const run = spawnSync(process.execPath, command, {
      cwd: root,
      stdio: "inherit",
    });
    if (run.error || run.signal || run.status !== 0) {
      console.error(
        `${label} failed after ${elapsed(stepStart)} (${run.error?.message ?? run.signal ?? run.status})`,
      );
      process.exit(run.status || 1);
    }
    console.log(`${label} passed in ${elapsed(stepStart)}`);
  }
  if (!list)
    console.log(`\nverify: ${steps.length} checks passed in ${elapsed(start)}`);
}
