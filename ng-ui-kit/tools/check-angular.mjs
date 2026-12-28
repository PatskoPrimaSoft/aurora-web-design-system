import { spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  readdirSync,
  rmSync,
  existsSync,
  realpathSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { serveRoot } from '../../tools/serve-root.mjs';
import { chromium, expect } from '@playwright/test';
import { assertAngularButton } from './check-angular-button.mjs';
const toolRoot = fileURLToPath(new URL('../../', import.meta.url));
const supportedConsumers = ['base', 'charts'];
export function validateConsumerInputs(root = toolRoot) {
  const { devDependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  for (const name of supportedConsumers) {
    const folder = join(root, 'ng-ui-kit/tests/consumers/angular-' + name),
      pkg = JSON.parse(readFileSync(join(folder, 'package.json'))),
      lock = JSON.parse(readFileSync(join(folder, 'package-lock.json')));
    const tsconfig = JSON.parse(readFileSync(join(folder, 'tsconfig.json'), 'utf8'));
    for (const [dep, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
      if (!dep.startsWith('@angular/') && dep !== 'zone.js' && dep !== 'typescript') continue;
      assert.equal(version, devDependencies[dep], name + ': align ' + dep + ' with the UI kit');
      assert.equal(lock.packages['node_modules/' + dep]?.version, version, name + ': locked ' + dep);
    }
    assert.equal(
      tsconfig.compilerOptions.paths,
      undefined,
      name + ': use public package entries without aliases',
    );
    assert.equal(
      pkg.dependencies['@primasoftllc/design-system'],
      undefined,
      `${name}: design system must be installed from tarball after fixture lock`,
    );
    assert.ok(
      !lock.packages['node_modules/@primasoftllc/design-system'],
      `${name}: fixture lock contains design system`,
    );
    assert.ok(
      Object.entries(lock.packages).every(
        ([path, value]) => (path === '' || path.startsWith('node_modules/')) && !value.link,
      ),
      `${name}: fixture lock must not link to workspace sources`,
    );
    if (name === 'base')
      assert.ok(!lock.packages['node_modules/echarts'], 'base lock must not contain ECharts');
  }
}

function npmCli() {
  const base = dirname(process.execPath);
  const candidates = [
    process.env.npm_execpath,
    join(base, 'node_modules/npm/bin/npm-cli.js'),
    join(base, '../lib/node_modules/npm/bin/npm-cli.js'),
  ].filter(Boolean);
  const path = candidates.find(existsSync);
  if (!path) throw Error('Cannot locate npm CLI; run through npm run check:angular');
  return path;
}
function npm(args, cwd, log) {
  const result = spawnSync(process.execPath, [npmCli(), ...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
  });
  if (log) writeFileSync(log, (result.stdout ?? '') + (result.stderr ?? ''));
  if (result.error || result.status !== 0)
    throw Error(
      `${cwd}: npm ${args.join(' ')} failed (${result.status}): ${result.error?.message ?? result.stdout + result.stderr}`,
    );
  return result.stdout;
}
function copy(from, to) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.angular'].includes(entry.name)) continue;
    const source = join(from, entry.name),
      target = join(to, entry.name);
    if (entry.isDirectory()) copy(source, target);
    else copyFileSync(source, target);
  }
}
export async function checkAngular({
  root = toolRoot,
  tarball,
  workRoot,
  consumerNames = supportedConsumers,
} = {}) {
  assert.ok(
    consumerNames.length && consumerNames.every((name) => supportedConsumers.includes(name)),
    'Unknown Angular consumer',
  );
  validateConsumerInputs(root);
  const parent = resolve(workRoot ?? tmpdir());
  mkdirSync(parent, { recursive: true });
  const work = mkdtempSync(join(parent, 'aurora-angular-'));
  const servers = [];
  const close = async () => {
    for (const served of servers) {
      served.server.closeAllConnections();
      await new Promise((r) => served.server.close(r));
    }
    const rel = relative(parent, resolve(work));
    if (rel === '..' || rel.startsWith('..') || isAbsolute(rel) || !rel.startsWith('aurora-angular-'))
      throw Error('Unsafe Angular consumer cleanup');
    rmSync(work, { recursive: true, force: true });
  };
  try {
    const logRoot = join(root, '.tmp/migration/angular');
    mkdirSync(logRoot, { recursive: true });
    if (!tarball) {
      const packed = JSON.parse(
        npm(
          ['pack', '--json', '--ignore-scripts', '--pack-destination', work],
          join(root, '.tmp/package'),
        ),
      )[0];
      tarball = join(work, packed.filename);
    }
    const result = { close, work };
    for (const name of consumerNames) {
      const consumer = join(work, name);
      copy(join(root, 'ng-ui-kit/tests/consumers/angular-' + name), consumer);
      // Resolve registry dependencies from the lock first. Install the package itself offline.
      const started = performance.now();
      console.log(`angular-consumer: ${name} installing locked dependencies`);
      npm(
        ['ci', '--prefer-offline', '--no-audit', '--no-fund'],
        consumer,
        join(logRoot, name + '-install.log'),
      );
      npm(
        ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', resolve(tarball)],
        consumer,
        join(logRoot, name + '-package.log'),
      );
      assert.equal(
        realpathSync(join(consumer, 'node_modules/@primasoftllc/design-system')),
        join(realpathSync(consumer), 'node_modules/@primasoftllc/design-system'),
        'installed package must be a real tarball directory, not a source link',
      );
      if (name === 'base') {
        const req = createRequire(join(consumer, 'package.json'));
        assert.throws(() => req.resolve('echarts'), { code: 'MODULE_NOT_FOUND' });
      }
      const installed = performance.now();
      console.log(
        `angular-consumer: ${name} installed in ${((installed - started) / 1000).toFixed(1)}s, building AOT`,
      );
      npm(['run', 'build'], consumer, join(logRoot, name + '-build.log'));
      const served = await serveRoot(join(consumer, 'dist/browser'));
      servers.push(served);
      result[name + 'Url'] = served.url;
      result[name + 'Root'] = consumer;
      console.log(
        `angular-consumer: ${name} offline tarball install and optimized AOT build passed (build ${((performance.now() - installed) / 1000).toFixed(1)}s)`,
      );
    }
    return result;
  } catch (error) {
    await close();
    throw error;
  }
}

export async function assertConsumers(page, consumers) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const consumerUrls = supportedConsumers.map((name) => consumers[name + 'Url']);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (consumerUrls.some((origin) => url.startsWith(origin + '/')) || /^(data:|blob:)/.test(url))
      return route.continue();
    errors.push('external request: ' + url);
    return route.abort();
  });
  const url = consumers.baseUrl;
  await page.goto(url + '/index.html');
  await expect(page.locator('app-root')).toHaveAttribute('data-zone', 'true');
  assert.equal(await page.locator('body').getAttribute('data-ds-theme'), 'RED2');
  assert.equal(
    await page.locator('#theme-toggle').locator('..').getAttribute('data-ds-density'),
    'compact',
  );
  await page.locator('#theme-toggle').click();
  await page.waitForFunction(() => document.body.getAttribute('data-ds-appearance') === 'dark');
  await page.evaluate(() => {
    localStorage.setItem('ds-appearance', 'dark');
    localStorage.setItem('ds-density', 'compact');
  });
  await page.reload();
  await expect(page.locator('app-root')).toHaveAttribute('data-zone', 'true');
  assert.equal(await page.locator('body').getAttribute('data-ds-appearance'), 'dark');
  assert.equal(await page.locator('body').getAttribute('data-ds-density'), 'compact');
  await assertAngularButton(page, url);
  await assertAngularIcon(page, url);
  await assertAngularFab(page, url);
  await assertAngularCheckbox(page, url);
  await assertAngularRadioGroup(page, url);
  await assertAngularMenu(page, url);
  await assertAngularTabs(page, url);
  await assertAngularLabels(page, url);
  await assertAngularBanner(page, url);
  await assertAngularToast(page, url);
  await assertAngularSwitch(page, url);
  await assertAngularSpinner(page, url);
  await assertAngularFormField(page, url);
  await assertAngularAccordion(page, url);
  await assertAngularStepper(page, url);
  await assertAngularCard(page, url);
  await assertAngularSkeleton(page, url);
  await assertAngularCalendar(page, url);
  await assertAngularTimepicker(page, url);
  await assertAngularFilePicker(page, url);
  await assertAngularTree(page, url);
  await assertAngularCharts(page, consumers.chartsUrl);
  assert.deepEqual(errors, []);
}

export async function assertAngularCharts(page, url) {
  await page.goto(url + '/index.html');
  await expect(page.locator('app-root')).toHaveAttribute('data-zone', 'true');
  await page.waitForFunction(() => window.auroraCheck);
  assert.equal(await page.evaluate(() => window.auroraCheck.sameTheme), true);
  const panel = page.locator('#panel');
  for (const theme of ['DEFAULT', 'RED2']) {
    for (const [appearance, density] of [['light', 'cozy'], ['dark', 'compact']]) {
      const before = await panel.evaluate((element, scope) => {
        const { callbacks, read } = window.auroraCheck;
        Object.assign(element.dataset, scope);
        return { callbacks, fg: read.fg };
      }, { dsTheme: theme, dsAppearance: appearance, dsDensity: density });
      await page.waitForFunction(({ callbacks, fg }) =>
        window.auroraCheck.callbacks > callbacks && window.auroraCheck.read.fg !== fg, before);
      for (const zoom of [false, true]) {
        const options = await page.evaluate(zoom => window.auroraCheck.options(zoom), zoom);
        assert.deepEqual(options.angular, options.standalone, [theme, appearance, density, zoom].join('/'));
      }
    }
  }
  assert.equal(await page.locator('canvas').count(), 1);
  const stopped = await panel.evaluate(element => {
    window.auroraCheck.stop();
    element.dataset.dsAppearance = 'light';
    return window.auroraCheck.callbacks;
  });
  assert.equal(await page.evaluate(() => window.auroraCheck.callbacks), stopped);
  await page.goto(url + '/global.html');
  await page.waitForFunction(() => window.globalCheck);
  assert.equal(await page.evaluate(() => window.globalCheck.registered), true);
  assert.ok(await page.evaluate(() => window.globalCheck.option.color.length > 0 && window.globalCheck.read.fg));
}
export async function assertAngularTree(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('tree-demo');
  const branch = demo.getByRole('treeitem', { name: 'Документы' });
  await branch.press('ArrowRight');
  await branch.press('ArrowDown');
  const leaf = demo.getByRole('treeitem', { name: 'Договор' });
  await expect(leaf).toBeFocused();
  await expect(leaf).toContainText('Договор · 1');
  await leaf.press('Enter');
  await expect(demo.locator('output')).toHaveText('Договор · 1');
  await demo.getByRole('button', { name: 'Свернуть Документы' }).click();
  await expect(leaf).toHaveCount(0);
  await expect(demo.locator('output')).toHaveText('Договор · 0');
}

export async function assertAngularFilePicker(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('file-picker-demo');
  const [dialog] = await Promise.all([
    page.waitForEvent('filechooser'),
    demo.getByRole('button', { name: 'Выбрать файл', exact: true }).press('Enter'),
  ]);
  await dialog.setFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('ok') });
  await expect(demo.locator('output')).toHaveText('report.csv');
  await demo.locator('ds-file-dropzone').evaluate((zone) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['bad'], 'invalid.txt'));
    zone.dispatchEvent(new DragEvent('drop', { dataTransfer }));
  });
  await expect(demo.locator('output')).toHaveText('report.csv invalidType');
}
export async function assertAngularTimepicker(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('timepicker-demo');
  await demo.getByRole('textbox', { name: 'Часы' }).fill('08');
  await expect(demo.getByRole('textbox', { name: 'Минуты' })).toBeFocused();
  const clock = demo.getByRole('button', { name: 'Выбрать время' });
  await clock.click();
  const seconds = demo.getByRole('listbox', { name: 'Секунды' });
  await seconds.getByRole('option', { name: '05' }).click();
  await expect(demo.locator('output')).toHaveText('28805');
  await page.keyboard.press('Escape');
  await expect(clock).toBeFocused();
}

export async function assertAngularCalendar(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('calendar-demo');
  // The installed datepicker entry must share the application's locale provider with core.
  await expect(demo.getByRole('columnheader').first()).toHaveAccessibleName(/понедельник/i);
  const leap = demo.locator('[data-date="2024-02-29"]');
  await expect(leap).toHaveAccessibleName(/29 февраля 2024/);
  await leap.press('ArrowRight');
  const march = demo.locator('[data-date="2024-03-01"]');
  await expect(march).toBeFocused();
  await march.press('Enter');
  await expect(demo.locator('td[aria-selected="true"] button')).toHaveText('1');
  const picker = demo.locator('ds-datepicker');
  await expect(picker.locator('tbody tr')).toHaveCount(6);
  await picker.locator('[data-date="2021-02-28"]').click();
  await expect(demo.locator('output')).toHaveCount(0);
  await picker.getByRole('button', { name: 'Следующий месяц' }).click();
  await picker.locator('[data-date="2021-03-02"]').press('Enter');
  await expect(demo.locator('output')).toHaveText('2021-02-28 — 2021-03-02');
}

export async function assertAngularSkeleton(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('skeleton-demo');
  const block = demo.locator('ds-skeleton-block');
  const text = demo.locator('ds-skeleton-text');
  await expect(block).toHaveCSS('border-radius', '50%');
  await expect(block).toHaveCSS('animation-name', /(?:^|_)ds-pulse$/);
  await expect(text).toHaveCSS('animation-name', 'none');
  await demo.evaluate(el => { el.style.width = '280px'; });
  await expect(text).toHaveCSS('height', '160px');
}

export async function assertAngularCard(page, url) {
  await page.goto(url + '/index.html');
  const card = page.locator('card-demo ds-card');
  const toggle = card.getByRole('button', { name: 'Изменить отступ' });
  await expect(card).toHaveCSS('padding', '16px');
  await toggle.press('Enter');
  await expect(card).toHaveCSS('padding', '8px');
  await expect(toggle).toBeFocused();
}

export async function assertAngularStepper(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('stepper-demo');
  const first = demo.getByRole('button', { name: 'Файл' });
  const second = demo.getByRole('button', { name: 'Поля' });
  await expect(second).toHaveAttribute('aria-current', 'step');
  await expect(demo.getByRole('button', { name: 'Итог' })).toBeDisabled();
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-current', 'step');
  await expect(demo.locator('output')).toHaveText('Файл');
  await expect(second).toBeDisabled();
  await expect(first).toBeFocused();
}

async function assertAngularAccordion(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('accordion-demo');
  await expect(demo.locator('input')).toHaveCount(0);
  const note = demo.getByRole('button', { name: 'Заметка к рейсу' });
  await note.press('Enter');
  await expect(demo.locator('output')).toHaveText('Маршрут скрыт');
  await demo.getByRole('textbox').fill('Погрузка');
  await note.press('Space');
  await expect(demo.locator('input')).toBeHidden();
  await note.press('Enter');
  await expect(demo.getByRole('textbox')).toHaveValue('Погрузка');
}

export async function assertAngularToast(page, url) {
  await page.goto(url + '/index.html');
  const trigger = page.getByRole('button', { name: 'Отправить уведомление' });
  await trigger.press('Enter');
  const card = page.locator('body > [data-ds-toast-stack] [data-ds-toast]');
  await expect(card.locator('[data-ds-toast-body]')).toHaveText('Отчёт готов.');
  await expect(trigger).toBeFocused();
  await card.getByRole('button', { name: 'Закрыть уведомление' }).press('Enter');
  await expect(card).toHaveCount(0);
  await expect(trigger).toBeFocused();
}

export async function assertAngularBanner(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('banner-demo');
  await expect(demo.getByRole('status')).toContainText('Обновление запланировано на вечер.');
  await expect(demo.getByRole('link', { name: 'Подробнее об обновлении' })).toBeVisible();
  await demo.getByRole('button', { name: 'Закрыть сообщение' }).press('Enter');
  await expect(demo.locator('ds-banner')).toHaveCount(0);
}

export async function assertAngularLabels(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('labels-demo');
  await expect(demo.locator('ds-badge')).toHaveText('Получателей: 1');
  await demo.getByRole('button', { name: 'Удалить Диспетчеры' }).press('Enter');
  await expect(demo.locator('ds-badge')).toHaveText('Получателей: 0');
  await expect(demo.getByRole('listitem')).toHaveCount(0);
}

export async function assertAngularTabs(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('tabs-demo');
  const first = demo.getByRole('tab', { name: 'План 2' });
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await first.press('ArrowRight');
  await expect(demo.getByRole('tab', { name: 'Архив 3' })).toBeFocused();
  await expect(demo.getByRole('tabpanel', { name: 'Архив 3' })).toHaveText('Завершённые рейсы');
  await expect(demo.locator('output')).toHaveText('done');
}

export async function assertAngularIcon(page, url) {
  await page.goto(url + '/index.html');
  await page.locator('#icon-consumer').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const sizes = page.locator('#icon-sizes ds-icon');
  const readSizes = () =>
    sizes.evaluateAll((icons) =>
      icons.map((icon) => ({
        width: getComputedStyle(icon).width,
        height: getComputedStyle(icon).height,
        font: getComputedStyle(icon.querySelector('span')).fontSize,
      })),
    );
  assert.deepEqual(
    await readSizes(),
    [14, 16, 20, 24].map((n) => ({ width: n + 'px', height: n + 'px', font: n + 'px' })),
  );
  const icon = page.locator('#icon-dynamic');
  assert.equal(await icon.getAttribute('aria-hidden'), 'true');
  assert.equal(await icon.getAttribute('role'), null);
  assert.equal(await icon.getAttribute('tabindex'), null);
  await page.locator('#icon-focus-before').focus();
  await page.keyboard.press('Tab');
  assert.equal(
    await page.locator('#icon-focus-after').evaluate((el) => el === document.activeElement),
    true,
  );
  assert.equal(
    await icon.evaluate((el) => getComputedStyle(el).color),
    await page.locator('#icon-ink').evaluate((el) => getComputedStyle(el).color),
  );
  const glyph = icon.locator('span');
  assert.match(
    await glyph.evaluate((el) => getComputedStyle(el).fontFamily),
    /Material Symbols Outlined/,
  );
  assert.match(
    await glyph.evaluate((el) => getComputedStyle(el).fontVariationSettings),
    /["']wght["']\s+400/,
    'icon weight is fixed by the design system',
  );
  assert.equal(
    await page.evaluate(() =>
      Array.from(document.fonts).some(
        (face) => face.family.includes('Material Symbols Outlined') && face.status === 'loaded',
      ),
    ),
    true,
    'icon font must be shipped and loaded locally',
  );
  assert.equal(await glyph.getAttribute('aria-hidden'), 'true');
  await page.locator('#icon-update').click();
  await page.waitForFunction(
    () =>
      document.getElementById('icon-dynamic').getAttribute('aria-label') === 'Направление: восток',
  );
  assert.equal(await icon.getAttribute('role'), 'img');
  assert.equal(await icon.getAttribute('aria-hidden'), null);
  assert.equal(await glyph.textContent(), 'navigation');
  assert.equal(await icon.evaluate((el) => getComputedStyle(el).width), '24px');
  assert.equal(
    await icon.evaluate((el) => getComputedStyle(el).transform),
    'matrix(0, 1, -1, 0, 0, 0)',
  );
  await page.locator('#icon-blank-label').click();
  await page.waitForFunction(
    () => document.getElementById('icon-dynamic').getAttribute('aria-hidden') === 'true',
  );
  assert.equal(await icon.getAttribute('aria-label'), null);
  assert.equal(await icon.getAttribute('role'), null);
  await page.locator('#icon-update').click();
  await page.waitForFunction(
    () => document.getElementById('icon-dynamic').getAttribute('role') === 'img',
  );
  await page.locator('#icon-clear-label').click();
  await page.waitForFunction(
    () => document.getElementById('icon-dynamic').getAttribute('aria-hidden') === 'true',
  );
  await page.locator('#icon-compact').click();
  await page.waitForFunction(
    () => document.getElementById('icon-consumer').getAttribute('data-ds-density') === 'compact',
  );
  assert.deepEqual(
    await readSizes(),
    [12, 14, 18, 20].map((n) => ({ width: n + 'px', height: n + 'px', font: n + 'px' })),
  );
  await page.locator('#icon-red-light').click();
  await page.waitForFunction(
    () => document.getElementById('icon-consumer').getAttribute('data-ds-density') === 'cozy',
  );
  assert.deepEqual(
    await readSizes(),
    [14, 16, 20, 24].map((n) => ({ width: n + 'px', height: n + 'px', font: n + 'px' })),
  );
  const before = await icon.evaluate((el) => getComputedStyle(el).color);
  await page.locator('#icon-dark').click();
  await page.waitForFunction(
    (before) => getComputedStyle(document.getElementById('icon-dynamic')).color !== before,
    before,
  );
  assert.equal(
    await icon.evaluate((el) => getComputedStyle(el).color),
    await page.locator('#icon-ink').evaluate((el) => getComputedStyle(el).color),
  );
  assert.deepEqual(
    await readSizes(),
    [12, 14, 18, 20].map((n) => ({ width: n + 'px', height: n + 'px', font: n + 'px' })),
  );
  await page.locator('#icon-unknown').click();
  await page.waitForFunction(
    () => document.querySelector('#icon-dynamic span').textContent === '__aurora_missing_symbol__',
  );
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const consumers=await checkAngular({tarball:process.argv[2]});let browser;
 try{browser=await chromium.launch();const context=await browser.newContext();const page=await context.newPage();await assertConsumers(page,consumers);console.log('angular-consumer: bootstrap, scopes, persisted settings, chart updates, unsubscribe and global bridge passed');}finally{if(browser)await browser.close();await consumers.close();}
}

export async function assertAngularFab(page, url) {
  await page.goto(url + '/index.html');
  const fab = page.locator('#fab-action');
  await expect(fab).toHaveAccessibleName('Добавить объект');
  assert.equal(await fab.evaluate(el => el.getBoundingClientRect().width), 48);
  assert.equal(await fab.evaluate(el => el.getBoundingClientRect().height), 48);
  await fab.focus();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  const tipId = await tip.getAttribute('id');
  assert.ok(tipId);
  await expect(fab).toHaveAttribute('aria-describedby', 'fab-description ' + tipId);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(fab).toHaveAttribute('aria-describedby', 'fab-description');
  await page.keyboard.press('Space');
  await expect(page.locator('#fab-count')).toHaveText('1');
  await page.locator('#fab-size').focus();
  await expect(page.locator('#fab-size')).toHaveAccessibleDescription('Изменить размер кнопки');
  await expect(tip).toHaveText('Изменить размер кнопки');
  await page.locator('#fab-size').click();
  await expect(tip).toBeHidden();
  assert.equal(await fab.evaluate(el => el.getBoundingClientRect().width), 40);
  await page.locator('#fab-size').click();
  assert.equal(await fab.evaluate(el => el.getBoundingClientRect().width), 56);
  await page.locator('#fab-extended').click();
  await expect(fab.locator('[data-ds-fab-label]')).toHaveText('Добавить объект');
  await fab.focus();
  await expect(tip).toBeHidden();
  await page.locator('#fab-loading').click();
  await expect(fab).toHaveAttribute('aria-busy', 'true');
  await expect(fab.locator('ds-spinner [data-ds-spinner-ring]')).toBeVisible();
  await expect(fab.locator('[data-ds-fab-spinner]')).toHaveAttribute('aria-hidden', 'true');
  assert.equal(await fab.evaluate(el => el.disabled), false);
  const spinner = fab.locator('ds-spinner');
  assert.equal(await spinner.evaluate(el => getComputedStyle(el).color),
    await fab.evaluate(el => getComputedStyle(el).color));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(spinner.locator('[data-ds-spinner-ring]')).toHaveCSS('animation-name', /(?:^|_)ds-spin$/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await fab.evaluate(el => el.click());
  await expect(page.locator('#fab-count')).toHaveText('1');
  await page.locator('#fab-loading').click();
  await page.locator('#fab-disabled').click();
  await expect(fab).toBeDisabled();
  await fab.evaluate(el => el.click());
  await expect(page.locator('#fab-count')).toHaveText('1');
}

export async function assertAngularSwitch(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('switch-demo');
  const tracks = demo.getByRole('switch', { name: 'Треки' });
  const notifications = demo.getByRole('switch', { name: 'Уведомления' });
  await expect(tracks).not.toBeChecked();
  await tracks.focus();
  await tracks.press('Enter');
  await expect(tracks.locator('..')).toHaveCSS('outline-style', 'none');
  await expect(tracks.locator('..').locator('[data-ds-switch-track]')).toHaveCSS('outline-style', 'solid');
  await expect(tracks).not.toBeChecked();
  await tracks.press('Space');
  await expect(tracks).toBeChecked();
  await expect(demo.locator('#switch-tracks')).toHaveText('true');
  await expect(notifications).toBeChecked();
  await demo.locator('#switch-disable').click();
  await expect(notifications).toBeDisabled();
  await expect(notifications).toBeChecked();
}

export async function assertAngularCheckbox(page, url) {
  await page.goto(url + '/index.html');
  const direct = page.locator('#checkbox-direct input');
  await expect(direct).toHaveAccessibleName('Отправка команд');
  await expect(direct).toHaveAccessibleDescription('Разрешить команды выбранным объектам');
  await expect(direct).toHaveAttribute('aria-checked', 'mixed');
  await page.locator('#checkbox-direct .description').click();
  await expect(direct).toBeChecked();
  await expect(direct).not.toHaveAttribute('aria-checked', 'mixed');
  await expect(page.locator('#checkbox-events')).toHaveText('1');
  await direct.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#checkbox-direct .hit')).toHaveCSS('outline-style', 'none');
  await expect(page.locator('#checkbox-direct .mark')).toHaveCSS('outline-style', 'solid');
  await expect(page.locator('#checkbox-events')).toHaveText('1');
  await page.keyboard.press('Space');
  await expect(direct).not.toBeChecked();
  await page.locator('#checkbox-mixed').click();
  await expect(direct).toHaveAttribute('aria-checked', 'mixed');
  await page.keyboard.press('Tab');
  const control = page.locator('#checkbox-form input');
  await page.locator('#checkbox-set').click();
  await expect(control).toBeChecked();
  await expect(page.locator('#checkbox-form-events')).toHaveText('0');
  await control.uncheck();
  await control.check();
  await expect(page.locator('#checkbox-form-events')).toHaveText('2');
  await expect(page.locator('#checkbox-events')).toHaveText('2');
  await control.focus();
  await page.locator('#checkbox-set').focus();
  await expect(page.locator('#checkbox-form-value')).toHaveText('true / true');
  await page.locator('#checkbox-disable').click();
  await expect(control).toBeDisabled();
  await page.locator('#checkbox-reset').click();
  await expect(control).not.toBeChecked();
  await expect(control).toBeEnabled();
  await expect(page.locator('#checkbox-form-value')).toHaveText('false / false');
  await expect(page.locator('#checkbox-form-events')).toHaveText('2');
  // Cover the other mixed combination: checked=true must still become selected, not unchecked.
  await direct.click();
  await expect(direct).toBeChecked();
  await page.locator('#checkbox-mixed').click();
  await expect(direct).toBeChecked();
  await expect(direct).toHaveAttribute('aria-checked', 'mixed');
  await direct.click();
  await expect(direct).toBeChecked();
  await expect(direct).not.toHaveAttribute('aria-checked', 'mixed');
  await expect(page.locator('#checkbox-events')).toHaveText('4');
  const mark = page.locator('#checkbox-direct .mark');
  assert.equal(await mark.evaluate(el => el.getBoundingClientRect().width), 18);
  assert.equal(await page.locator('#checkbox-compact .hit').evaluate(el => el.getBoundingClientRect().height), 24);
  await expect(page.locator('#checkbox-disabled input')).toBeDisabled();
}

export async function assertAngularRadioGroup(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('radio-group-demo');
  const notify = demo.locator('ds-radio-group').first();
  const allRadio = notify.locator('input').first();
  const importantRadio = notify.locator('input').nth(1);
  const noneRadio = notify.locator('input').nth(2);
  const value = demo.locator('#radio-value');

  await expect(allRadio).toHaveAccessibleName('Все события');
  await expect(importantRadio).toBeChecked();
  // The option description and the group hint are both linked via aria-describedby.
  await expect(importantRadio)
    .toHaveAccessibleDescription('Тревоги и потеря связи Настройка применяется сразу');
  await expect(importantRadio).toHaveAttribute('aria-describedby', /-help/);
  await expect(value).toHaveText('important');

  // The whole option text selects the option; hidden space right of the row must not.
  await notify.locator('.label').first().click();
  await expect(allRadio).toBeChecked();
  await expect(value).toHaveText('all');
  const optionsBox = await notify.locator('.options').boundingBox();
  const firstBox = await notify.locator('.option').first().boundingBox();
  await page.mouse.click(optionsBox.x + optionsBox.width - 6, firstBox.y + firstBox.height / 2);
  await expect(allRadio).toBeChecked();
  await expect(value).toHaveText('all');

  // Native keyboard: arrows move the selection and skip the disabled option.
  await allRadio.focus();
  await page.keyboard.press('ArrowDown');
  await expect(importantRadio).toBeChecked();
  await expect(notify.locator('.hit').nth(1)).toHaveCSS('outline-style', 'none');
  await expect(notify.locator('.mark').nth(1)).toHaveCSS('outline-style', 'solid');
  await expect(value).toHaveText('important');
  await page.keyboard.press('ArrowDown');
  // The disabled option is skipped: wrapping past it lands back on the first option.
  await expect(allRadio).toBeChecked();
  await expect(value).toHaveText('all');

  await expect(noneRadio).toBeDisabled();
  // A real click on a disabled row reaches the native input, so Playwright skips
  // its enabled-only click actionability and clicks the row by coordinates.
  const noneBox = await notify.locator('.option').nth(2).boundingBox();
  await page.mouse.click(noneBox.x + noneBox.width / 2, noneBox.y + noneBox.height / 2);
  await expect(allRadio).toBeChecked();
  const mark = notify.locator('.mark').first();
  assert.equal(await mark.evaluate((el) => el.getBoundingClientRect().width), 18);

  // Forms own the value: programmatic set, disable and reset.
  const form = demo.locator('ds-radio-group').nth(1);
  const formValue = demo.locator('#radio-form-value');
  await expect(form.locator('input').first()).toBeChecked();
  await expect(formValue).toHaveText('csv');
  await demo.locator('#radio-set').click();
  await expect(form.locator('input').nth(1)).toBeChecked();
  await expect(formValue).toHaveText('xlsx');
  await demo.locator('#radio-reset').click();
  await expect(form.locator('input').first()).toBeChecked();
  await expect(formValue).toHaveText('csv');
  await demo.locator('#radio-disable').click();
  await expect(form.locator('input').first()).toBeDisabled();
}

export async function assertAngularSpinner(page, url) {
  await page.goto(url + '/index.html');
  const spinner = page.locator('#spinner-main');
  await expect(spinner).toHaveRole('status');
  await expect(spinner).toHaveAccessibleName('Загрузка отчёта');
  const size = () =>
    spinner.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return [rect.width, rect.height];
    });
  assert.deepEqual(await size(), [20, 20]);
  await expect(spinner.locator('[data-ds-spinner-label]')).toHaveText('Загрузка отчёта');
  await page.locator('#spinner-focus-before').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#spinner-focus-after')).toBeFocused();
  await page.locator('#spinner-size').click();
  assert.deepEqual(await size(), [48, 48]);
  assert.equal(
    await spinner
      .locator('[data-ds-spinner-ring]')
      .evaluate((el) => getComputedStyle(el).borderRightWidth),
    '5px',
  );
  await page.locator('#spinner-invalid-size').click();
  assert.deepEqual(await size(), [20, 20]);
  await page.locator('#spinner-tone').click();
  assert.equal(
    await spinner.evaluate((el) => getComputedStyle(el).color),
    await spinner.evaluate((el) => {
      const probe = el.ownerDocument.createElement('span');
      probe.style.color = 'var(--ds-fg-muted)';
      el.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    }),
  );
  assert.equal(
    await page.locator('#spinner-inverse').evaluate((el) => getComputedStyle(el).color),
    await page.locator('#spinner-inverse-parent').evaluate((el) => getComputedStyle(el).color),
  );
  await page.locator('#spinner-label').click();
  await expect(spinner).toHaveAccessibleName('Обновление отчёта');
  await page.locator('#spinner-show').click();
  const delayed = page.locator('#spinner-delayed');
  await expect(delayed).not.toHaveAttribute('role', 'status');
  await expect(delayed.locator('[data-ds-spinner-ring]')).toHaveCount(0);
  const before = await delayed.boundingBox();
  assert.equal(before.width, 48);
  assert.equal(before.height, 48);
  await expect(delayed).toHaveRole('status');
  const after = await delayed.boundingBox();
  assert.equal(after.width, before.width);
  assert.equal(after.height, before.height);
  await page.locator('#spinner-delay-restart').click();
  await expect(delayed.locator('[data-ds-spinner-ring]')).toHaveCount(0);
  await page.locator('#spinner-delay-zero').click();
  await expect(delayed).toHaveRole('status');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(
    await spinner
      .locator('[data-ds-spinner-intro]')
      .evaluate((el) => getComputedStyle(el).animationName),
    'none',
  );
  await expect(spinner.locator('[data-ds-spinner-ring]')).toHaveCSS('animation-name', /(?:^|_)ds-spin$/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#spinner-delay-restart').click();
  await page.locator('#spinner-show').click();
  await expect(delayed).toHaveCount(0);
}

// Native Forms accessors and projected slots must survive packaging and both Angular linkers.
export async function assertAngularFormField(page, url) {
  await page.goto(url + '/index.html');
  const scope = page.locator('#form-field-consumer');
  await expect(scope).toBeVisible();
  await scope.evaluate((el) => {
    el.setAttribute('data-ds-theme', 'DEFAULT');
    el.setAttribute('data-ds-appearance', 'light');
    el.setAttribute('data-ds-density', 'cozy');
  });
  const plain = scope.locator('#field-plain-input');
  await expect(plain).toHaveAccessibleName('Название объекта');
  await scope.locator('#field-plain label').click();
  await expect(plain).toBeFocused();
  await plain.fill('Новый объект');
  await expect(scope.locator('#field-plain-value')).toHaveText('Новый объект');

  const field = scope.locator('#field-reactive');
  const input = field.locator('input');
  const value = scope.locator('#field-number-value');
  const events = scope.locator('#field-input-events');
  await expect(input).toHaveValue('42');
  await expect(input).toHaveAttribute('aria-required', 'true');
  await expect(field.locator('.ds-field-required')).toHaveCount(1);
  await expect(field.locator('[dsPrefix]')).toHaveText('до');
  await expect(field.locator('[dsSuffix]')).toHaveText('км/ч');
  const messageId = await field.locator('.ds-field-messages > div').getAttribute('id');
  assert.ok(messageId);
  const descriptionIds = () => input.getAttribute('aria-describedby');
  assert.deepEqual(
    (await descriptionIds()).split(/\s+/).sort(),
    ['field-external-help', 'field-unit', messageId].sort(),
  );

  await scope.locator('#field-set').click();
  await expect(input).toHaveValue('90');
  await expect(events).toHaveText('0');
  await input.fill('73.5');
  await expect(value).toHaveText('73.5 / false');
  await expect(events).toHaveText('1');
  await input.press('Tab');
  await expect(value).toHaveText('73.5 / true');
  await input.fill('');
  await expect(value).toHaveText('null / true');
  await expect(events).toHaveText('2');
  await expect(field.locator('[dsError]')).toHaveText('Обязательное поле.');
  await expect(field.locator('[dsHint]')).toHaveCount(0);
  await expect(field.locator('.ds-field-shell')).toHaveAttribute('data-ds-field', 'error');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  assert.deepEqual(
    (await descriptionIds()).split(/\s+/).sort(),
    ['field-external-help', 'field-unit', messageId].sort(),
  );
  await input.fill('55');
  await expect(value).toHaveText('55 / true');
  await expect(field.locator('[dsError]')).toHaveCount(0);
  await expect(field.locator('[dsHint]')).toBeVisible();
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');

  await scope.locator('#field-disable').click();
  await expect(input).toBeDisabled();
  await expect(field.locator('.ds-field-shell')).toHaveAttribute('data-ds-field-disabled', '');
  await scope.locator('#field-reset').click();
  await expect(input).toBeEnabled();
  await expect(value).toHaveText('42 / false');
  await expect(field.locator('.ds-field-shell')).not.toHaveAttribute('data-ds-field-disabled');
  await scope.locator('#field-readonly').click();
  await expect(input).toHaveJSProperty('readOnly', true);
  await expect(input).toBeEnabled();
  await field.locator('label').click();
  await expect(input).toBeFocused();
  await expect(field.locator('.ds-field-shell')).toHaveAttribute('data-ds-field-readonly', '');
  await scope.locator('#field-reset').click();
  await expect(input).toHaveJSProperty('readOnly', false);
  await expect(value).toHaveText('42 / false');

  const model = scope.locator('#field-model');
  const textarea = model.locator('textarea');
  await expect(textarea).toHaveAccessibleName('Примечание');
  const generatedId = await textarea.getAttribute('id');
  assert.ok(generatedId);
  await expect(model.locator('label')).toHaveAttribute('for', generatedId);
  await expect(textarea).toHaveAttribute('aria-required', 'true');
  await textarea.fill('');
  await expect(model.locator('[dsError]')).toHaveCount(0);
  await textarea.press('Tab');
  await expect(model.locator('[dsError]')).toHaveText('Обязательное поле.');
  await expect(textarea).toHaveAttribute('aria-invalid', 'true');
  await textarea.fill('Новая заметка');
  await expect(scope.locator('#field-notes-value')).toHaveText('Новая заметка');
  await expect(model.locator('[dsError]')).toHaveCount(0);
  await expect(model.locator('[dsHint]')).toBeVisible();
  await expect(textarea).not.toHaveAttribute('aria-invalid', 'true');
  await expect(textarea).toHaveCSS('resize', 'vertical');
  await textarea.evaluate((el) => {
    el.style.height = '1000px';
  });
  const dimensions = await textarea.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    lineHeight: parseFloat(getComputedStyle(el).lineHeight),
  }));
  assert.ok(Math.abs(dimensions.height - dimensions.lineHeight * 4) < 1);

  const modes = [
    ['DEFAULT', 'light', 'cozy'],
    ['DEFAULT', 'dark', 'compact'],
    ['RED2', 'light', 'cozy'],
    ['RED2', 'dark', 'compact'],
  ];
  const heights = new Map();
  for (const [theme, appearance, density] of modes) {
    await scope.evaluate(
      (el, [theme, appearance, density]) => {
        el.setAttribute('data-ds-theme', theme);
        el.setAttribute('data-ds-appearance', appearance);
        el.setAttribute('data-ds-density', density);
      },
      [theme, appearance, density],
    );
    const shell = field.locator('.ds-field-shell');
    const expectedHeight = await shell.evaluate((el) =>
      getComputedStyle(el).getPropertyValue('--ds-field-h').trim(),
    );
    assert.ok(expectedHeight, 'The installed styles must provide the field-height token');
    await expect(shell).toHaveCSS('min-height', expectedHeight);
    heights.set(density, parseFloat(expectedHeight));
    const expectedColor = await scope.evaluate((el) => {
      const probe = document.createElement('span');
      probe.style.backgroundColor = 'var(--ds-surface)';
      el.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    // Background changes use the DS transition; compare the settled colour, not an intermediate frame.
    await expect(shell).toHaveCSS('background-color', expectedColor);
  }
  assert.ok(heights.get('cozy') > heights.get('compact'), 'Compact fields must be shorter');
}

// Exercise the public menu contract in both independently compiled Angular consumers.
export async function assertAngularMenu(page, url) {
  await page.goto(url + '/index.html');
  const demo = page.locator('menu-demo');
  const standalone = demo.getByRole('combobox', { name: 'Формат выгрузки', exact: true });
  await expect(standalone).toHaveAttribute('id', 'export-format');
  await expect(demo.locator('#export-format')).toHaveCount(1);
  const trigger = demo.getByRole('button', { name: 'Период', exact: true });
  const panel = demo.getByRole('menu', { name: 'Период', exact: true });
  const value = demo.locator('#menu-value');

  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(demo.getByRole('menuitemradio', { name: 'Сегодня', exact: true })).toBeFocused();
  // Enter chooses the focused option.
  await page.keyboard.press('ArrowDown');
  await expect(demo.getByRole('menuitemradio', { name: 'За неделю', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(value).toHaveText('За неделю');

  // Escape closes without choosing and keeps the previous value.
  await trigger.press('ArrowDown');
  await expect(demo.getByRole('menuitemradio', { name: 'Сегодня', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(value).toHaveText('За неделю');

  // The panel uses the Popover API top layer.
  await trigger.press('ArrowDown');
  await expect(demo.getByRole('menuitemradio', { name: 'Сегодня', exact: true })).toBeFocused();
  await expect(demo.locator('ds-panel:popover-open').filter({
    has: page.getByRole('menu', { name: 'Период', exact: true }),
  })).toHaveCount(1);
  // Outside click light-dismisses and keeps the value.
  await page.getByRole('heading', { name: 'Angular core', exact: true }).click();
  await expect(panel).toHaveCount(0);
  await expect(value).toHaveText('За неделю');

  // After moving focus directly, ArrowDown wraps past the disabled option.
  await trigger.focus();
  await trigger.press('ArrowDown');
  const today = demo.getByRole('menuitemradio', { name: 'Сегодня', exact: true });
  await expect(today).toBeFocused();
  const week = demo.getByRole('menuitemradio', { name: 'За неделю', exact: true });
  await week.focus();
  await week.press('ArrowDown');
  await expect(today).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);

  // A real Space press activates the focused option through the native keyup path.
  await trigger.focus();
  await trigger.press('ArrowDown');
  await page.keyboard.press('Space');
  await expect(panel).toHaveCount(0);
  await expect(value).toHaveText('Сегодня');
  await expect(trigger).toBeFocused();

  // A menu inside a dialog consumes the first Escape; the dialog closes on the second.
  await demo.locator('#menu-dialog-open').click();
  const dialog = demo.locator('dialog');
  await expect(dialog).toBeVisible();
  const dialogTrigger = dialog.getByRole('button', { name: 'Период в диалоге', exact: true });
  await dialogTrigger.click();
  const dialogMenu = page.getByRole('menu', { name: 'Период в диалоге', exact: true });
  await expect(dialogMenu.getByRole('menuitemradio', { name: 'Сегодня', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialogMenu).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(dialogTrigger).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();

  // Exercise the public Panel and Select exports with a projected option.
  const filter = demo.getByRole('button', { name: 'Фильтр', exact: true });
  await filter.click();
  const select = demo.getByRole('combobox', { name: 'Формат', exact: true });
  await select.click();
  await page.getByRole('option', { name: 'CSV', exact: true }).click();
  await expect(demo.locator('#popup-format')).toHaveText('csv');
  await expect(select).toContainText('CSV');
  await expect(select).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(select).toBeHidden();
  await expect(filter).toBeFocused();
}
