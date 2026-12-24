import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pagesBaseHref, preparePages, readRoutePaths, validateVersionTag } from '../tools/pages.mjs';

test('Pages accepts only the exact stable package version tag', () => {
  assert.equal(validateVersionTag('v4.0.1', '4.0.1'), 'v4.0.1');
  for (const tag of ['master', 'v4.0.2', 'v4.0.1-beta.1', 'v04.0.1', 'v4.0.1;echo bad']) {
    assert.throws(() => validateVersionTag(tag, '4.0.1'));
  }
});

test('Pages normalizes root and repository paths before invoking Angular', () => {
  assert.equal(pagesBaseHref(), '/');
  assert.equal(pagesBaseHref('/'), '/');
  assert.equal(pagesBaseHref('/aurora-web-design-system'), '/aurora-web-design-system/');
  assert.equal(pagesBaseHref('/test/docs.v2/'), '/test/docs.v2/');
  for (const path of ['docs', '/../escape', '/a/./b', '/a//b', '//host', '/a?query', '/%2e%2e']) {
    assert.throws(() => pagesBaseHref(path));
  }
});

test('Pages rejects unsafe and unsupported routes instead of publishing broken links', async () => {
  for (const route of [
    "{path:'../escape'}", "{path:'/absolute'}", "{path:'a/:id'}", '{path:slug}',
    "{path:'a',children:[]}", '...otherRoutes',
  ]) {
    await assert.rejects(readRoutePaths(`export const routes = [{path:''}, ${route}];`));
  }
});

test('Pages creates static entries for the Angular routes without changing assets', async t => {
  const root = mkdtempSync(join(tmpdir(), 'aurora-pages-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const index = '<base href="/repo/"><script src="main.js"></script>';
  const script = 'const route = "/components/button";';
  writeFileSync(join(root, 'index.html'), index);
  writeFileSync(join(root, 'main.js'), script);
  await assert.rejects(preparePages(root, '/wrong/'), /base href/);
  const count = await preparePages(root, '/repo/');
  for (const path of ['components', 'components/button', 'angular/setup', 'foundations/charts', 'documents/release']) {
    assert.equal(readFileSync(join(root, path, 'index.html'), 'utf8'), index, path);
  }
  assert.equal(readFileSync(join(root, '404.html'), 'utf8'), index);
  assert.equal(existsSync(join(root, '**')), false);
  assert.equal(readFileSync(join(root, '.nojekyll'), 'utf8'), '');
  assert.equal(await preparePages(root, '/repo/'), count);
  assert.equal(readFileSync(join(root, 'main.js'), 'utf8'), script);
});
