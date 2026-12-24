import { cpSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../../', import.meta.url));

export async function buildAngular({ root = repository, dev = false } = {}) {
  const { ngPackagr } = await import('ng-packagr');
  const kit = join(root, 'ng-ui-kit');
  const config = dev ? 'ng-package.dev.js' : 'ng-package.json';
  await ngPackagr()
    .forProject(join(kit, 'packaging', config))
    .withTsConfig(join(kit, 'tsconfig.lib.json'))
    .build();

  if (dev) {
    // Сервер продолжает читать последнюю успешную сборку, пока идёт следующая.
    cpSync(join(root, '.tmp/ng-package-dev'), join(root, '.tmp/documentation-site-resources/angular'), {
      recursive: true,
    });
    return;
  }

  // Публичные пути и приватный #ds-locale задаёт единый манифест дизайн-системы.
  // Вложенный package.json ng-packagr изменил бы разрешение этих импортов.
  const output = join(root, 'dist/angular');
  rmSync(output, { recursive: true, force: true });
  for (const dir of ['types', 'fesm2022']) {
    cpSync(join(root, '.tmp/ng-package', dir), join(output, dir), { recursive: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildAngular({ dev: process.argv.includes('--dev') });
}
