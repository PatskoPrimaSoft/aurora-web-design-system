import {copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, posix} from 'node:path';

const publicPath = path => path === 'dist/tokens.json' ? 'tokens.json' : path.replace(/^design-system\//, '');

// Keep links local when possible. Developer guides and examples live only in Git.
// Use the release branch because CI can promote a build before the version tag exists.
function fixDocumentationLinks(root, outDir, repository) {
  const release = repository.replace(/^git\+/, '').replace(/\.git$/, '') + '/blob/master/';
  for (const entry of readdirSync(outDir, {recursive: true})) {
    if (!entry.endsWith('.md') || entry === 'CHANGELOG.md') continue;
    const file = join(outDir, entry);
    const dir = posix.dirname(entry.replaceAll('\\', '/'));
    const source = readFileSync(file, 'utf8');
    const result = source.replace(/\]\((?!\/|[a-z]+:)([^\s)#?]+)(#[^\s)]*)?\)/gi, (link, path, anchor = '') => {
      const target = posix.join(dir, path);
      if (target.startsWith('../') || existsSync(join(outDir, target))) return link;
      const published = publicPath(target);
      if (existsSync(join(outDir, published))) return '](' + posix.relative(dir, published) + anchor + ')';
      // A dangling source link must still fail validation, not become an unchecked URL.
      if (!existsSync(join(root, target))) return link;
      return '](' + release + target + anchor + ')';
    });
    if (source !== result) writeFileSync(file, result);
  }
}

// Published source and asset paths predate the repository directory layout.
// These copies are generated; the editable originals live in design-system/.
export function buildCompatibility({root, outDir, repository}) {
  const entries = ['fonts', 'assets/fonts',
    'components/src/components/charts/echartsTheme.js',
    'components/src/components/charts/echartsTheme.mjs',
    'components/src/components/charts/echartsTheme.d.mts',
    'docs/usage.md', 'docs/design.md', 'docs/tokens.md', 'docs/migration.md',
    'lint/config.js', 'lint/index.js', 'lint/lib', 'lint/rules', 'lint/scripts', 'lint/naming.config.json',
    'lint/README.md', 'lint/tokens.allowed.json'];
  const copy = (source, destination) => {
    const from = join(root, source), to = join(outDir, destination);
    mkdirSync(dirname(to), {recursive: true});
    const copyFiles = (sourcePath, targetPath) => {
      if (statSync(sourcePath).isDirectory()) {
        mkdirSync(targetPath, {recursive: true});
        for (const entry of readdirSync(sourcePath)) copyFiles(join(sourcePath, entry), join(targetPath, entry));
      } else copyFileSync(sourcePath, targetPath);
    };
    copyFiles(from, to);
    const rewrite = (src, dst) => {
      for (const entry of readdirSync(join(root, src), {withFileTypes: true})) {
        if (entry.isDirectory()) rewrite(posix.join(src, entry.name), posix.join(dst, entry.name));
        else fix(posix.join(src, entry.name), posix.join(dst, entry.name));
      }
    };
    const fix = (src, dst) => {
      if (!/\.(?:ts|js|mjs|md|json)$/.test(src)) return;
      let text = readFileSync(join(root, src), 'utf8');
      const relative = target => {
        const resolved = posix.normalize(posix.join(posix.dirname(src), target));
        let result = posix.relative(posix.dirname(dst), publicPath(resolved));
        if (!result.startsWith('.')) result = './' + result;
        return result;
      };
      text = text.replace(/((?:from\s*|import\s*\()\s*['"])(\.[^'"]+)(['"])/g,
        (_, before, target, after) => before + relative(target) + after);
      text = text.replace(/(new URL\(\s*['"])(\.[^'"]+)(['"]\s*,\s*import\.meta\.url)/g,
        (_, before, target, after) => before + relative(target) + after);
      text = text.replace(/(\]\()(\.[^\s)#]+)([^)]*\))/g,
        (_, before, target, after) => before + relative(target) + after);
      writeFileSync(join(outDir, dst), text);
    };
    if (/\.[^/]+$/.test(source)) fix(source, destination);
    else rewrite(source, destination);
  };
  for (const entry of entries) {
    if (existsSync(join(root, 'design-system', entry))) copy('design-system/' + entry, entry);
  }
  fixDocumentationLinks(root, outDir, repository);
}
