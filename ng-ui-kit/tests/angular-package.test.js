import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const pkg = JSON.parse(read('package.json'));

function exportedNames(path) {
  const source = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest);
  return source.statements
    .filter(ts.isExportDeclaration)
    .flatMap((statement) => statement.exportClause.elements.map((item) => item.name.text))
    .sort();
}

for (const [entry, name] of [
  ['./ui-kit', 'core'],
  ['./ui-kit/datepicker', 'datepicker'],
  ['./ui-kit/echarts', 'echarts'],
]) {
  const { types, default: js } = pkg.exports[entry];
  assert.match(js, /^\.\/dist\/angular\/fesm2022\/[^/]+\.mjs$/);
  assert.match(types, /^\.\/dist\/angular\/types\/[^/]+\.d\.ts$/);
  assert.deepEqual(exportedNames(types), exportedNames('ng-ui-kit/src/' + name + '.ts'), entry);
}
for (const entry of [...Object.values(pkg.exports), pkg.imports['#ds-locale']]) {
  if (!entry.types) continue;
  assert.doesNotMatch(
    read(entry.types),
    /from\s*['"]\.|\.json['"]/,
    'declarations must be self-contained',
  );
}

const core = read(pkg.exports['./ui-kit'].default);
const datesBundle = read(pkg.exports['./ui-kit/datepicker'].default);
assert.doesNotMatch(core, /from\s*['"]echarts/);
assert.match(core, /ɵɵngDeclareInjectable/);
assert.match(core, /ɵɵngDeclareDirective/);
for (const bundle of [core, datesBundle]) {
  assert.match(bundle, /from ['"]#ds-locale['"]/);
  assert.doesNotMatch(bundle, /class DsLocaleService\b/);
}
assert.match(datesBundle, /from ['"]@primasoftllc\/design-system\/ui-kit['"]/);
assert.doesNotMatch(datesBundle, /class DsIconComponent\b/);
await import('@angular/compiler');
const publicApi = await import('@primasoftllc/design-system/ui-kit');
for (const name of ['DsPanelComponent', 'DsTriggerDirective', 'DsMenuComponent', 'DsSelectComponent']) {
  assert.equal(typeof publicApi[name], 'function', name);
}
assert.equal(publicApi.computePanelPlacement, undefined);
assert.ok(!Object.keys(publicApi).some((name) => name.startsWith('DS_PANEL_')));
const publicTypes = read(pkg.exports['./ui-kit'].types);
for (const component of ['DsPanelComponent', 'DsMenuComponent', 'DsSelectComponent']) {
  const declaration = publicTypes.match(
    new RegExp('declare class ' + component + '\\b[\\s\\S]*?\\n}'),
  )?.[0];
  assert.ok(declaration, component);
  assert.match(declaration, /readonly open: .*\bSignal<boolean>/, component);
  assert.doesNotMatch(
    declaration,
    /\b(registerAnchor|setInvoker|isOpenFor|registerTrigger|connect)\(/,
    component,
  );
}
assert.doesNotMatch(core, /@js-joda/);
assert.equal(typeof publicApi.DsTimepickerComponent, 'function');
assert.equal(typeof publicApi.DsTreeComponent, 'function');
assert.equal(typeof publicApi.DsTreeNodeDirective, 'function');
assert.equal(publicApi.TreeController, undefined);
assert.equal(typeof publicApi.DsFilePickerDirective, 'function');
assert.equal(typeof publicApi.DsFileDropzoneComponent, 'function');
assert.equal(publicApi.FilePickerController, undefined);
const dates = await import('@primasoftllc/design-system/ui-kit/datepicker');
assert.equal(typeof dates.DsCalendarComponent, 'function');
assert.equal(typeof dates.DsDatepickerComponent, 'function');
const charts = await import('@primasoftllc/design-system/ui-kit/echarts');
assert.equal(typeof charts.auroraChartChrome, 'function');
assert.equal(typeof charts.auroraWatchScopes, 'function');
assert.equal(globalThis.dsEChartsTheme, undefined, 'Angular charts must not load the global JS bridge');
assert.doesNotMatch(
  read(pkg.exports['./ui-kit/echarts'].default),
  /echarts-theme['"]|components\/src\/components\/charts/,
);
assert.equal(
  typeof publicApi.provideDsLocale,
  'function',
  'Angular entry must export locale configuration',
);
assert.equal(publicApi.DsLocaleService, undefined, 'locale service stays internal');
for (const name of [
  'DsFormFieldComponent',
  'DsInputDirective',
  'DsPrefixDirective',
  'DsSuffixDirective',
  'DsHintDirective',
  'DsErrorDirective',
])
  assert.equal(typeof publicApi[name], 'function', name);
assert.equal(typeof publicApi.DsSpinnerComponent, 'function', 'Angular entry must export Spinner');
assert.equal(typeof publicApi.DsSwitchComponent, 'function', 'Angular entry must export Switch');
assert.equal(typeof publicApi.DsCheckboxComponent, 'function', 'Angular entry must export Checkbox');
assert.equal(typeof publicApi.DsFabComponent, 'function', 'Angular entry must export FAB');
assert.equal(
  typeof publicApi.DsButtonComponent,
  'function',
  'Angular entry must export the button component',
);
assert.equal(
  typeof publicApi.DsIconComponent,
  'function',
  'Angular entry must export the icon component',
);
for (const name of ['provideAurora', 'AuroraThemeService', 'AuroraScopeDirective']) {
  assert.equal(typeof publicApi[name], 'function', 'Angular entry must export ' + name);
}
for (const name of ['AURORA_CONFIG', 'AURORA_ATTR', 'AURORA_DEFAULTS', 'AURORA_STORAGE']) {
  assert.ok(publicApi[name], 'Angular entry must export ' + name);
}
assert.equal(pkg.sideEffects, undefined);
console.log('angular-package: partial compilation, public entries and declarations passed');
