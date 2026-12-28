# Contributing

Start with the relevant [design rules](design-system/docs/design.md) and component card.
Consumer setup belongs in [the usage guide](design-system/docs/usage.md); this file describes
changes to the design system itself.

Angular UI kit development follows [its component rules](ng-ui-kit/docs/development.md).
The library and site use Angular 21.2.27, CLI 21.2.33, TypeScript 5.9.3 and Zone.js.
Both Angular 21.2.27 applications install the tarball and run with Zone.js.
The base application tests components and dates without ECharts. The charts
application tests the ECharts integration. When changing the supported Angular
range (`^21.2.27`), update the fixtures and verify AOT builds and browser behavior.

## Development

Use Node 22 from `mise.toml`. Run the following in the repository root.

```sh
mise exec -- npm ci
mise exec -- npm run dev
```

Open http://127.0.0.1:4200/. The [documentation site](documentation-site/README.md)
watches changes to the site, UI kit, styles and tokens.
Edit tokens in `design-system/tokens/source.json`, shared CSS in `design-system/styles/`
and Angular components in `ng-ui-kit/src/components/`. Keep the public inputs,
examples, tests and usage instructions in sync.

## Checks

```sh
mise exec -- npm test
mise exec -- npm run test:angular
mise exec -- npm run test:site-angular
mise exec -- npm run format:site:check
mise exec -- npm run check:pack
mise exec -- npm run check:angular
```

`npm test` builds the package before checking lint, design tokens, documentation,
Angular contracts and release rules. The two Karma commands run library and site
unit tests. Each [consumer app](ng-ui-kit/tests/README.md) installs its locked
dependencies once in a temporary directory. Missing dependencies can be fetched
from the registry. The UI kit tarball itself is installed offline.

Install the browsers with `mise exec -- npx playwright install chromium firefox webkit`.
Use `mise exec -- npm run verify -- --list` to print the plan without executing it.
For a full run use `mise exec -- npm run verify`. Each step reports its duration.
The full run includes the build and the checks above.

### Independent CI groups

CI runs `node tools/verify.mjs build` once. The following jobs use that build.
To reproduce one job locally, run `mise exec -- npm run build` first, then
`mise exec -- node tools/verify.mjs <group>`.
The catalogue group uses the existing `dist/` files. Rebuild after changing
tokens, styles or library sources. The standalone `build:pages` command always
builds these dependencies from source. For individual browser checks see
[site checks](documentation-site/README.md#проверка-сайта).

| Group | Coverage |
| --- | --- |
| `components` | Lint, token model, CSS cascade and focus, fonts, documentation links, package, reproducibility, CI and release guards |
| `catalogue` | Angular site formatting, static Pages build, Karma, navigation, examples and browser compatibility |
| `angular` | Angular library tests, API examples and two Angular 21 applications using the installed package |

### Package and catalogue

`npm run pack` builds and packs `.tmp/package/`. For static Pages use
`npm run build:pages -- /site-check/` and `node documentation-site/tests/smoke.mjs`.
When packaging Markdown, keep references to installed files relative. Links to files
that only exist in the repository point to the release branch on GitHub.
The site and library have separate outputs. See [the copy rules](design-system/docs/design.md#язык-и-тексты).

## Dependency security

Audit the root and both Angular consumer locks separately, including their
development toolchains. Keep the fixtures on the same Angular and CLI versions
as the library. The charts fixture also includes ECharts 6.1.0.

One upstream issue currently has no patched release: nested untrusted glob patterns
can exhaust the stack in `braces` 3.0.3, used by Stylelint through `fast-glob` and
`micromatch` ([advisory](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm)).
Only use repository-controlled lint patterns; do not expose lint as a service that
accepts external glob input. This affects the development lint process, not the
browser bundle. Recheck the advisory when upgrading tooling; do not downgrade
Stylelint or apply unrelated dependency overrides to silence the audit.

## Browser support

The target is current stable desktop Chrome/Edge (Chromium), Firefox and Safari
(WebKit). Older releases, Internet Explorer, embedded WebViews and mobile browsers
are outside the tested contract. A 390 px viewport checks responsive layout, not
mobile-device certification.

`documentation-site/tests/compat.mjs` checks keyboard control, Escape and focus return in Menu,
selection at 390 px and four brand, appearance and density combinations in Chromium, Firefox and WebKit. The Playwright version in the
lockfile pins the actual engine builds. Update Playwright and reinstall all three
engines when checking a new browser generation.

Playwright WebKit is an engine-level check, not a test of the shipping Safari app
or its macOS integration. Changes to browser-sensitive features need a manual
check in current Safari on macOS before claiming Safari certification. Likewise,
the bundled Chromium check does not certify every Chrome/Edge integration.

Run the short cross-engine suite independently after building:

```bash
mise exec -- npm run build:pages -- /site-check/
mise exec -- node documentation-site/tests/compat.mjs
```

`npm run verify` includes this suite. CI installs all engines with their Linux
dependencies (`playwright install --with-deps chromium firefox webkit`). Other
browser checks run in Chromium.

## Pull requests

- Branch from `develop`; keep one concern per PR. Commit messages are in English.
- Add a consumer-facing line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).
- Label the PR `major` / `minor` / `patch` using the [version policy](docs/release.md#versioning).
- Colour only through tokens, dimensions in px, external spacing owned by the parent.

## Generated files

Keep `dist/`, `.tmp/`, `documentation-site/dist/`, generated scoped tokens and the lint
allowlist out of Git. Change the source and rebuild.

## Releasing

Follow [versions and publishing](docs/release.md). Agent restrictions are in
[AGENTS.md](AGENTS.md).

## Documentation

New and reworked component pages follow the [component page standard](design-system/docs/component-pages.md),
using the Angular Checkbox page as the reference. Keep runnable examples, usage,
parameters and tokens on the same page.

README is the entry point; each guide owns one subject. Link to an existing rule
instead of repeating it. Component READMEs hold usage and design decisions;
site API tables describe public Angular types. Keep guide links and package documentation
in sync when moving files.

Completed plans live in `docs/plans/` and `docs/superpowers/`; migration notes are
in `design-system/assets/notes/`. The historical presentation is in `design-system/templates/leadership-deck/`.
These record past decisions; current instructions are the guides linked above.
