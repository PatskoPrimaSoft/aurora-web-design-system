import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { checkPaletteCalculator } from './palette-calculator.mjs';
import { listenForBrowser } from '../../tools/listen-for-browser.mjs';
import { readRoutePaths } from '../../tools/pages.mjs';

export async function createSiteFixture(engine = chromium) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const output = join(root, '.tmp/pages/browser');
  const base = '/site-check/';
  checkPaletteCalculator(root);
  const navigationSource = readFileSync(
    join(root, 'documentation-site/src/app/navigation.ts'),
    'utf8',
  ).split('export const componentNavigation')[0];
  const routeSource = readFileSync(join(root, 'documentation-site/src/app/app.routes.ts'), 'utf8');
  const implementedPaths = await readRoutePaths(routeSource);
  for (const path of implementedPaths) {
    assert.ok(existsSync(join(output, path, 'index.html')), 'Missing Pages index for /' + path);
  }
  for (const [, path] of navigationSource.matchAll(/path: '([^']+)'/g)) {
    assert.ok(
      implementedPaths.has(path.slice(1)),
      'Guide menu item must have an explicit page route: ' + path,
    );
  }
  assert.ok(
    readFileSync(join(output, 'index.html'), 'utf8').includes(`href="${base}"`),
    'Build the site for /site-check/ before running this check',
  );

  // Serve real directory indexes, including the redirect for a missing trailing slash.
  const server = createServer((request, response) => {
    const requestUrl = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(requestUrl.pathname);
    if (!pathname.startsWith(base)) {
      response.writeHead(404).end();
      return;
    }
    let file = resolve(output, pathname.slice(base.length) || 'index.html');
    const local = relative(output, file);
    if (local.startsWith('..') || isAbsolute(local)) {
      response.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(301, { Location: requestUrl.pathname + '/' + requestUrl.search }).end();
        return;
      }
      file = join(file, 'index.html');
    }
    if (!existsSync(file)) {
      response.writeHead(404, { 'Content-Type': 'text/html' });
      response.end(readFileSync(join(output, '404.html')));
      return;
    }
    const type =
      {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.woff2': 'font/woff2',
      }[extname(file)] ?? 'application/octet-stream';
    response.writeHead(200, { 'Content-Type': type }).end(readFileSync(file));
  });
  await listenForBrowser(server);
  let browser;
  async function close() {
    try {
      if (browser) await browser.close();
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }
  try {
    browser = await engine.launch({
      channel: engine === chromium ? process.env.PLAYWRIGHT_CHANNEL || undefined : undefined,
    });
  } catch (error) {
    await close();
    throw error;
  }
  const url = `http://127.0.0.1:${server.address().port}${base}`;
  const modes = [
    ['DEFAULT', 'light', 'cozy'],
    ['DEFAULT', 'dark', 'compact'],
    ['RED2', 'light', 'cozy'],
    ['RED2', 'dark', 'compact'],
  ];

  // Keep the server and browser warm, but never share storage, clocks or focus between checks.
  async function openSession() {
    const context = await browser.newContext({ viewport: { width: 1472, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => {
      if (response.status() === 404 && response.url() === url + 'missing-page') return;
      if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
    });
    return { root, page, url, modes, browser, errors, close: () => context.close() };
  }
  return { openSession, close };
}
