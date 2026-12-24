import {copyFileSync, globSync, readdirSync, statSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync, mkdtempSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {buildCompatibility} from './build-compatibility.mjs';

export const packageDirectory = root => join(root, '.tmp/package');

// Expand patterns before staging. Keep the original patterns in the npm manifest.
export function packageSourcePaths(root, files) {
  return files.flatMap(path => {
    if (path.startsWith('!')) return [];
    if (!path.includes('*')) return [path];
    return globSync(path, {cwd: root}).map(match => match.replaceAll('\\', '/')).sort();
  });
}

function copy(source, target) {
  if (statSync(source).isDirectory()) {
    mkdirSync(target, {recursive: true});
    for (const name of readdirSync(source)) copy(join(source, name), join(target, name));
  } else { mkdirSync(dirname(target), {recursive: true}); copyFileSync(source, target); }
}

// Build from a fresh directory so removed source files cannot survive in a release.
export function buildPackage({root}) {
  const parent = join(root, '.tmp');
  mkdirSync(parent, {recursive: true});
  const temporary = mkdtempSync(join(parent, 'package-build-'));
  const stage = join(temporary, 'package'), destination = packageDirectory(root);
  mkdirSync(stage);
  try {
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    for (const path of [...packageSourcePaths(root, manifest.files), 'README.md']) {
      const source = join(root, path), target = join(stage, path);
      if (!existsSync(source)) continue;
      // Compatibility copies are made only from their canonical sources below.
      if (/^(?:fonts|assets\/fonts|components|lint)(?:\/|$)/.test(path) || /^docs\/(?:usage|design|tokens|migration)\.md$/.test(path) || path === 'tokens.json') continue;
      mkdirSync(dirname(target), {recursive: true});
      copy(source, target);
    }
    copyFileSync(join(root, 'dist/tokens.json'), join(stage, 'tokens.json'));
    buildCompatibility({root, outDir: stage, repository: manifest.repository.url});
    // Published packages must not run repository build hooks during pack/install.
    delete manifest.scripts;
    delete manifest.devDependencies;
    writeFileSync(join(stage, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
    const previous = join(temporary, 'previous');
    if (existsSync(destination)) renameSync(destination, previous);
    try { renameSync(stage, destination); }
    catch (error) { if (existsSync(previous)) renameSync(previous, destination); throw error; }
    return destination;
  } finally { rmSync(temporary, {recursive: true, force: true}); }
}
