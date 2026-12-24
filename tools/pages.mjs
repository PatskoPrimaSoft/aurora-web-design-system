import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function validateVersionTag(tag, version) {
  if (!/^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(tag) || tag !== `v${version}`) {
    throw Error(`Expected stable version tag v${version}, received ${tag}`);
  }
  return tag;
}

export function pagesBaseHref(basePath = '') {
  if (!basePath || basePath === '/') return '/';
  if (!/^\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\/?$/.test(basePath)) {
    throw Error(`Invalid Pages base path: ${basePath}`);
  }
  return basePath.endsWith('/') ? basePath : basePath + '/';
}

// The tag check runs before npm ci. Only the site build needs TypeScript.
export async function readRoutePaths(source) {
  const { default: ts } = await import('typescript');
  const file = ts.createSourceFile('app.routes.ts', source, ts.ScriptTarget.Latest);
  const routes = file.statements.filter(ts.isVariableStatement)
    .flatMap(statement => [...statement.declarationList.declarations])
    .find(declaration => declaration.name.getText(file) === 'routes')?.initializer;
  if (!routes || !ts.isArrayLiteralExpression(routes)) throw Error('Expected a routes array');

  const paths = new Set();
  for (const route of routes.elements) {
    if (!ts.isObjectLiteralExpression(route)) throw Error('Expected a static Angular route');
    const path = route.properties.find(property => property.name?.text === 'path')?.initializer;
    if (!path || !ts.isStringLiteral(path) || route.properties.some(p => p.name?.text === 'children')) {
      throw Error('Pages requires flat routes with literal paths');
    }
    if (path.text === '**') continue;
    if (path.text && !/^[\w-]+(?:\/[\w-]+)*$/.test(path.text)) {
      throw Error(`Unsupported Pages route: ${path.text}`);
    }
    paths.add(path.text);
  }
  if (!paths.has('')) throw Error('Missing root route');
  return paths;
}

export async function preparePages(directory, baseHref) {
  const index = join(directory, 'index.html');
  if (!readFileSync(index, 'utf8').includes(`<base href="${baseHref}">`)) {
    throw Error(`Expected Angular base href ${baseHref}`);
  }
  // Pages serves directory indexes. Give every known URL a real 200 response.
  const routes = new URL('../documentation-site/src/app/app.routes.ts', import.meta.url);
  const paths = await readRoutePaths(readFileSync(routes, 'utf8'));
  for (const path of paths) {
    if (!path) continue;
    const target = join(directory, path);
    mkdirSync(target, { recursive: true });
    copyFileSync(index, join(target, 'index.html'));
  }
  copyFileSync(index, join(directory, '404.html'));
  writeFileSync(join(directory, '.nojekyll'), '');
  return paths.size;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, tag] = process.argv.slice(2);
  if (command !== 'validate-tag') throw Error('Usage: node tools/pages.mjs validate-tag <vX.Y.Z>');
  validateVersionTag(tag, JSON.parse(readFileSync('package.json', 'utf8')).version);
}
