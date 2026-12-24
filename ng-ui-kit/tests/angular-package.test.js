import assert from 'node:assert/strict';
import{readFileSync,existsSync,readdirSync}from'node:fs';import{join,dirname,resolve}from'node:path';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=path=>readFileSync(join(root,path),'utf8'),pkg=JSON.parse(read('package.json'));
for (const [entry, name] of [
  ['./ui-kit', 'core'],
  ['./ui-kit/datepicker', 'datepicker'],
  ['./ui-kit/echarts', 'echarts'],
]) {
  assert.deepEqual(pkg.exports[entry], {
    types: `./dist/angular/${name}.d.mts`,
    default: `./dist/angular/${name}.mjs`,
  });
}
const core=read('dist/angular/core.mjs');assert.doesNotMatch(core,/from\s*['"]echarts/);assert.match(core,/ɵɵngDeclareInjectable/);assert.match(core,/ɵɵngDeclareDirective/);
await import('@angular/compiler');
const publicApi = await import('@primasoftllc/design-system/ui-kit');
for (const name of ['DsPanelComponent', 'DsTriggerDirective', 'DsMenuComponent', 'DsSelectComponent']) {
  assert.equal(typeof publicApi[name], 'function', name);
}
assert.equal(publicApi.computePanelPlacement, undefined);
assert.ok(!Object.keys(publicApi).some(name => name.startsWith('DS_PANEL_')));
for (const component of ['panel', 'menu', 'select']) {
  const declaration = read(`dist/angular/esm/components/${component}/${component}.component.d.ts`);
  assert.match(declaration, /readonly open: .*\bSignal<boolean>/, component);
  assert.doesNotMatch(declaration, /\b(registerAnchor|setInvoker|isOpenFor|registerTrigger|connect)\(/, component);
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
assert.doesNotMatch(read('dist/angular/echarts.mjs'), /echarts-theme['"]|components\/src\/components\/charts/);
assert.equal(typeof publicApi.provideDsLocale,'function','Angular entry must export locale configuration');
assert.equal(publicApi.DsLocaleService,undefined,'locale service stays internal');
assert.doesNotMatch(read('dist/angular/esm/locale/locale.service.d.ts'),/\.json['"]/,'consumers need no JSON imports');
for (const name of ['DsFormFieldComponent','DsInputDirective','DsPrefixDirective','DsSuffixDirective','DsHintDirective','DsErrorDirective']) assert.equal(typeof publicApi[name],'function',name);
assert.equal(typeof publicApi.DsSpinnerComponent,'function','Angular entry must export Spinner');
assert.equal(typeof publicApi.DsSwitchComponent,'function','Angular entry must export Switch');
assert.equal(typeof publicApi.DsCheckboxComponent,'function','Angular entry must export Checkbox');
assert.equal(typeof publicApi.DsFabComponent,'function','Angular entry must export FAB');
assert.equal(typeof publicApi.DsButtonComponent,'function','Angular entry must export the button component');
assert.equal(typeof publicApi.DsIconComponent,'function','Angular entry must export the icon component');
for (const name of ['provideAurora', 'AuroraThemeService', 'AuroraScopeDirective']) {
  assert.equal(typeof publicApi[name], 'function', 'Angular entry must export ' + name);
}
for (const name of ['AURORA_CONFIG', 'AURORA_ATTR', 'AURORA_DEFAULTS', 'AURORA_STORAGE']) {
  assert.ok(publicApi[name], 'Angular entry must export ' + name);
}
const declarations=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?declarations(join(dir,e.name)):/\.d\.(?:ts|mts)$/.test(e.name)?[join(dir,e.name)]:[]);
for(const path of declarations(join(root,'dist/angular')))for(const[,spec]of readFileSync(path,'utf8').matchAll(/from\s*['"](\.[^'"]+)['"]/g)){
 const base=resolve(dirname(path),spec);assert.ok([base,base.replace(/\.js$/,'.d.ts'),base.replace(/\.mjs$/,'.d.mts'),base+'.d.ts'].some(existsSync),`${path}: ${spec}`);
}
assert.equal(pkg.sideEffects,undefined);
console.log('angular-package: partial compilation, public entries and declarations passed');
