// P0.1: verify identity of each internal import against the frozen path map.
// Node 24.24.0. Run: node --test src/pruebas/contratos/referencias.test.cjs
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=path.resolve(__dirname,'../../..');
const bench=process.env.BENCHMARK_SOURCE||path.resolve(__dirname,'../../../../../Benchmarking/Antimatter-Dimensions');
const key=Object.keys(process.binding('natives')).find(k=>k.endsWith('/acorn/dist/acorn'));assert(key);
const mod=new Module(key);mod._compile(process.binding('natives')[key],key+'.js');const acorn=mod.exports;
const map=new Map([...fs.readFileSync(path.join(root,'MAPA-DE-INCORPORACION.md'),'utf8').matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)].map(m=>[m[1],m[2]]));
const owners=new Set(['src/datos/dominios/produccion/costos-dimensiones-base.js','src/datos/dominios/progresion/logros-multiplicador-comun.js','src/formulas/dominios/produccion/multiplicador-por-compras.js','src/datos/dominios/produccion/cardinalidad-dimensiones.js']);
const targets=new Set([...map.values(),...owners]);
function resolve(f,s,set){
 if(!s.startsWith('.')&&!s.startsWith('@/'))return null;
 const b=s.startsWith('@/')?'src/'+s.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(f),s));
 return [b,b+'.js',b+'.vue',path.posix.join(b,'index.js'),path.posix.join(b,'index.vue')].find(x=>set.has(x));
}
function refs(f,s){
 if(f.endsWith('.vue'))s=s.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)?.[1]||'';
 const ast=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module'}),result=[];
 function visit(n){if(!n||typeof n!=='object')return;
  let source;
  if(['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration','ImportExpression'].includes(n.type))source=n.source;
  if(n.type==='CallExpression'&&n.callee.name==='require'&&n.arguments.length===1)source=n.arguments[0];
  if(source?.type==='Literal'&&typeof source.value==='string'&&(source.value.startsWith('.')||source.value.startsWith('@/')))result.push({value:source.value,offset:source.start});
  for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(visit);else if(v?.type)visit(v);}
 }visit(ast);return result.sort((a,b)=>a.offset-b.offset).map(r=>r.value);
}
test('P0.1: all original internal references preserve their exact destination; SSOT owners resolve',()=>{
 assert.equal(map.size,739);let files=0,legacy=0,extra=0;
 for(const [o,d] of map){
  if(!o.startsWith('src/')||! /\.(js|vue)$/.test(o))continue;
  files++;
  const old=refs(o,fs.readFileSync(path.join(bench,o),'utf8')).map(s=>{const a=resolve(o,s,map);assert(a,o+' '+s);return map.get(a);});
  const now=refs(d,fs.readFileSync(path.join(root,d),'utf8')).map(s=>{const a=resolve(d,s,targets);assert(a,d+' '+s);assert(fs.existsSync(path.join(root,a)),a);return a;});
  const actual=now.filter(a=>!owners.has(a));assert.deepEqual(actual,old,d);legacy+=old.length;extra+=now.length-actual.length;
 }
 assert.equal(files,679);assert.equal(legacy,1326);assert.equal(extra,27);
 for(const owner of owners)assert(fs.existsSync(path.join(root,owner)));
});
