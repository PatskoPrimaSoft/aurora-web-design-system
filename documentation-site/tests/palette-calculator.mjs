import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { palettes } from './fixtures/palettes.mjs';

export function checkPaletteCalculator(root) {
  const compiled = ts.transpileModule(
    readFileSync(
      join(root, 'documentation-site/src/app/pages/foundations/theme-colors/palette-calculator.ts'),
      'utf8',
    ),
    {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    },
  ).outputText;
  const module = { exports: {} };
  runInNewContext(compiled, { exports: module.exports, module });
  for (const { brand, accent, rows, css, summary } of palettes) {
    const key = brand + ' / ' + accent;
    const actual = module.exports.calculatePalette(brand, accent, 'CUSTOM');
    assert.deepEqual(Object.keys(actual.rows), Object.keys(rows), key + ': palette roles');
    for (const [id, [color, ...checks]] of Object.entries(rows)) {
      const row = actual.rows[id];
      assert.equal(row.color, color, key + ': ' + id + ' colour');
      assert.equal(row.label, color, key + ': ' + id + ' label');
      assert.deepEqual(structuredClone(row.checks), checks, key + ': ' + id + ' contrast');
    }
    assert.equal(actual.css, css, key + ': CSS');
    assert.equal(actual.summary, summary, key + ': summary');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  checkPaletteCalculator(fileURLToPath(new URL('../../', import.meta.url)));
  console.log('Palette calculator: ' + palettes.length + ' colour pairs passed');
}
