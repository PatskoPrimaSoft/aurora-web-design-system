import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join,resolve,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
export async function buildAngular({root=fileURLToPath(new URL('../../',import.meta.url)),clean=true}={}) {
  const output=resolve(root,'dist/angular');
  if(relative(resolve(root),output).startsWith('..'))throw Error('Unsafe Angular output');
  if(clean)rmSync(output,{recursive:true,force:true});
  const compiler=fileURLToPath(new URL('../../node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js',import.meta.url));
  const result=spawnSync(process.execPath,[compiler,'-p',join(root,'ng-ui-kit/tsconfig.lib.json')],{cwd:root,encoding:'utf8'});
  if(result.error||result.status!==0)throw Error(`Angular compilation failed: ${result.error?.message??result.stderr+result.stdout}`);
  mkdirSync(output,{recursive:true});
  const entries = ['core', 'echarts', 'datepicker'];
  // Общий модуль сохраняет один экземпляр токена локализации для разных входов.
  await build({
    entryPoints: entries.map(name => join(output, 'esm', name + '.js')),
    outdir: output, outExtension: { '.js': '.mjs' }, splitting: true,
    bundle: true, format: 'esm', platform: 'neutral', packages: 'external', target: 'es2022',
    // Angular 19 linker требует StringLiteral в partial metadata styles.
    supported: { 'template-literal': false }, charset: 'utf8',
  });
  for(const name of entries) {
    writeFileSync(join(output,name+'.d.mts'),`export * from './esm/${name}.js';\n`);
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url)){await buildAngular({clean:!process.argv.includes('--no-clean')});console.log('Angular: core, datepicker and echarts partial entrypoints built');}
