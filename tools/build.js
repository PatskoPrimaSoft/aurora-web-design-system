import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTokens, writeTokenOutputs } from '../design-system/tools/tokens/build.mjs';
import { buildAngular } from '../ng-ui-kit/tools/build-angular.mjs';
import { buildPackage } from './build-package.mjs';

const repository = fileURLToPath(new URL('..', import.meta.url));

export function buildDist({ root = repository } = {}) {
  const { styles, tokens } = buildTokens({ root });
  return { styles, tokens };
}

export async function buildAll({ root = repository } = {}) {
  writeTokenOutputs({ root });
  if (existsSync(join(root, 'ng-ui-kit/tsconfig.lib.json'))) await buildAngular({ root });
  return { packageRoot: buildPackage({ root }) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await buildAll();
  console.log('Package: .tmp/package');
}
