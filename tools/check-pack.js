/**
 * Проверка глазами потребителя: npm pack → установка tarball в пустой каталог без сети →
 * входы резолвятся, url() шрифтов и иконок ведут к файлам, слой Angular на месте,
 * stylelint-конфиг работает, лишнего (react, lint/test) нет.
 * Запуск: `npm run check:pack` (после `npm run build`), часть `npm run verify`.
 */
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync, readdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import stylelint from 'stylelint';
import { validateLinks } from '../design-system/tools/docs/links.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const sh = (args, cwd) => {
  const r = spawnSync(npm, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' });
  assert.equal(r.status, 0, `npm ${args.join(' ')}:\n${r.stdout}\n${r.stderr}`);
  return r.stdout;
};
const check = async (name, fn) => { await fn(); console.log(`ok   пакет-потребитель: ${name}`); };

const work = mkdtempSync(join(tmpdir(), 'ds-pack-'));
try {
  const packed = JSON.parse(sh(['pack', '--json', '--ignore-scripts', '--pack-destination', work], join(root,'.tmp/package')))[0];
  assert.equal(packed.files.some(f=>f.path!=='design-system/lint/README.md'&&/^(?:design-system\/(?:tests|tools|lint)|site|catalog|tests|tools|\.tmp)\//.test(f.path)),false,'catalogue and build/test tooling must not ship');
  assert.ok(packed.files.some(f=>f.path==='design-system/lint/README.md'),'canonical lint guide linked from usage documentation must ship');
  const files = packed.files.map(file => file.path);
  const components = 'ng-ui-kit/src/components';
  const guides = readdirSync(join(root, components))
    .map(name => `${components}/${name}/README.md`)
    .filter(path => existsSync(join(root, path)));
  assert.deepEqual(files.filter(path => path.startsWith(components + '/')).sort(), guides.sort(),
    'component folders must ship all README files and no sources');
  for (const file of ['dist/styles.css', 'dist/tokens.css', 'tokens.json']) {
    assert.ok(files.includes(file), file);
  }
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  for (const entry of ['./ui-kit', './ui-kit/datepicker', './ui-kit/echarts', '#ds-locale']) {
    const { types, default: js } = manifest.exports[entry] ?? manifest.imports[entry];
    for (const file of [js, types]) {
      assert.ok(files.includes(file.slice(2)), file);
    }
  }
  assert.ok(files.filter(file => file.startsWith('dist/angular/')).every(file =>
    /^dist\/angular\/(?:fesm2022\/[^/]+\.mjs(?:\.map)?|types\/[^/]+\.d\.ts)$/.test(file)),
    'Angular output contains only flat ES modules, maps and bundled types');
  assert.deepEqual(files.filter(file => /^(?:components|design-system\/components)\//.test(file)).sort(), [
    'components/src/components/charts/echartsTheme.d.mts',
    'components/src/components/charts/echartsTheme.js',
    'components/src/components/charts/echartsTheme.mjs',
  ]);
  assert.deepEqual(files.filter(file => /^dist\/react\/|\.[jt]sx$/.test(file)), []);
  const tgz = packed.filename;
  writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
  sh(['install', '--offline', '--no-audit', '--no-fund', join(work, tgz)], work);
  const pkgDir = join(work, 'node_modules/@primasoftllc/design-system');
  const req = createRequire(join(work, 'index.js'));

  await check('ссылки и якоря документации установленного пакета', () => {
    const documents = files.filter(path => path.endsWith('.md') && path !== 'CHANGELOG.md');
    assert.deepEqual(validateLinks({root: pkgDir, documents}), []);
    const readme = readFileSync(join(pkgDir, 'README.md'), 'utf8');
    assert.ok(readme.includes('/blob/master/documentation-site/README.md#быстрый-запуск'));
    assert.ok(readme.includes('](ng-ui-kit/README.md)'));
  });

  // lint/rules/*.js импортируют голый 'stylelint' (стандартный паттерн плагина, как stylelint-scss) —
  // он резолвится у РЕАЛЬНОГО потребителя, потому что stylelint-config нельзя применить без своего
  // stylelint в devDependencies, и npm поднимает его в общий node_modules. В пустом песочнице этого
  // потребителя нет и сети тоже нет, поэтому кладём junction на уже установленный stylelint этого
  // репозитория — без него резолвится с ошибкой ERR_MODULE_NOT_FOUND: 'stylelint' из lint/rules/*.js.
  symlinkSync(join(root, 'node_modules/stylelint'), join(work, 'node_modules/stylelint'), 'junction');

  await check('входы резолвятся', () => {
    for (const entry of ['styles.css', 'tokens.css', 'stylelint-config', 'tokens.json', 'package.json','echarts-theme','ui-kit','ui-kit/echarts','ui-kit/datepicker']) {
      assert.ok(existsSync(req.resolve(`@primasoftllc/design-system/${entry}`)), entry);
    }
  });
  await check('старые входы Angular не экспортируются', () => {
    for (const entry of ['angular', 'angular/datepicker', 'angular/echarts']) {
      assert.throws(() => req.resolve(`@primasoftllc/design-system/${entry}`), {
        code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
      });
    }
  });
  await check('url() из dist/styles.css ведут к файлам', () => {
    const css = readFileSync(join(pkgDir, 'dist/styles.css'), 'utf8');
    const urls = [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map((m) => m[1]);
    assert.ok(urls.length >= 7);
    for (const url of urls) assert.ok(existsSync(join(pkgDir, 'dist', url)), `битый url(${url})`);
  });
  await check('в архиве нет прежних адаптеров Angular и SCSS-миксинов', () => {
    const retired = packed.files.map(file => file.path).filter(path =>
      /^(?:design-system\/)?(?:components\/src\/)?templates\/angular\//.test(path));
    assert.deepEqual(retired, []);
  });
  await check('stylelint-конфиг ловит литерал и пропускает токен', async () => {
    const configFile = req.resolve('@primasoftllc/design-system/stylelint-config');
    const lint = (code) => stylelint.lint({ code, config: { extends: [pathToFileURL(configFile).href] } })
      .then((r) => r.results[0].warnings.filter((w) => w.severity === 'error').length);
    assert.equal(await lint('.a { color: #ffffff; }'), 1);
    assert.equal(await lint('.a { color: var(--ds-fg); }'), 0);
  });
  await check('без react, echarts, @angular и фикстур линтера', () => {
    const installed = readdirSync(join(work, 'node_modules'));
    for (const dep of ['react', 'react-dom', 'echarts', '@angular']) assert.ok(!installed.includes(dep), dep);
    assert.ok(!existsSync(join(pkgDir, 'lint/test')));
  });
  await check('корневой импорт закрыт, React отсутствует в манифесте', () => {
    const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
    assert.throws(() => req.resolve(pkg.name), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    for (const key of ['main', 'types', 'module', 'devDependencies']) {
      assert.equal(pkg[key], undefined, key);
    }
    for (const key of ['dependencies', 'peerDependencies', 'peerDependenciesMeta']) {
      for (const name of ['react', 'react-dom']) assert.ok(!(name in (pkg[key] ?? {})), name);
    }
  });
  await check('JS-тема ECharts работает без React и Angular', async () => {
    const path = req.resolve('@primasoftllc/design-system/echarts-theme');
    const theme = await import(pathToFileURL(path).href);
    assert.equal(typeof theme.dsEChartsTheme, 'function');
    assert.equal(theme.default, theme.dsEChartsTheme);
    assert.equal(typeof theme.default.read, 'function');
  });
} finally {
  rmSync(work, { recursive: true, force: true });
}
