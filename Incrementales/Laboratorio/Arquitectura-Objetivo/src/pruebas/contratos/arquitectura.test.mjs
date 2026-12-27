import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Module from 'node:module';
import { crearCatalogo } from '../../datos/dominios/produccion/familias.mjs';
import { crearEstadoFamilia, avanzarFamilia } from '../../sistemas/produccion/unidades/estado-unidades.mjs';
import { proyectarFamilia } from '../../interfaz/proyecciones/familia.mjs';
import { comprar, comprarMaximo } from '../../sistemas/economia/compras/compra.mjs';

const base = {tasa:2n,costoBase:10n,factorCosto:2n};
const get = (familias,generales=base)=>crearCatalogo({generales,familias}).familias;
test('cardinalidad 1,4,8,12 se propaga a estado, producción y proyección', () => {
  for (const cantidad of [1,4,8,12]) {
    const [f]=get([{id:'familia_local',cantidad}]);
    const inicial=crearEstadoFamilia(f);
    const siguiente=avanzarFamilia(f,inicial,1000);
    assert.equal(f.entidades.length,cantidad);
    assert.equal(inicial.length,cantidad);
    assert.equal(proyectarFamilia(f,siguiente).length,cantidad);
    assert(siguiente.every(x=>x.producido===2n));
  }
});
test('global -> familia -> entidad: precedencia y trazabilidad', () => {
  const defs=[{id:'a',cantidad:3,parametros:{tasa:8n},excepciones:[{nivel:2,parametros:{tasa:9n}}]},{id:'b',cantidad:2}];
  const [a,b]=get(defs);const [a2,b2]=get(defs,{...base,tasa:3n});
  assert.deepEqual(a.entidades.map(e=>e.parametros.tasa),[8n,9n,8n]);
  assert.deepEqual(a.entidades.map(e=>e.fuentes.tasa),['familia:a','entidad:a:2','familia:a']);
  assert.deepEqual(a2,a);assert.deepEqual(b.entidades.map(e=>e.parametros.tasa),[2n,2n]);
  assert.deepEqual(b2.entidades.map(e=>e.parametros.tasa),[3n,3n]);
  assert.equal(b2.entidades[0].fuentes.tasa,'general');
});
test('cambio particular no altera otras entidades y familias', () => {
  const defs=[{id:'a',cantidad:3},{id:'b',cantidad:3}];
  const [a,b]=get(defs);
  const [a2,b2]=get([{...defs[0],excepciones:[{nivel:2,parametros:{costoBase:99n}}]},defs[1]]);
  assert.deepEqual(a2.entidades[0],a.entidades[0]);
  assert.deepEqual(a2.entidades[2],a.entidades[2]);
  assert.equal(a2.entidades[1].parametros.costoBase,99n);
  assert.deepEqual(b2,b);
});
test('catálogo rechaza conflicto, desconocidos y cantidades inválidas', () => {
  for(const bad of [
    [{id:'a',cantidad:0}], [{id:'a',cantidad:1.5}], [{id:'a',cantidad:1},{id:'a',cantidad:2}],
    [{id:'a',cantidad:1,excepciones:[{nivel:2,parametros:{tasa:3n}}]}],
    [{id:'a',cantidad:1,excepciones:[{nivel:1,parametros:{tasa:3n}},{nivel:1,parametros:{tasa:4n}}]}],
    [{id:'a',cantidad:1,parametros:{inexistente:1n}}], [{id:'a',cantidad:1,parametros:{factorCosto:0n}}],
  ])assert.throws(()=>get(bad));
  assert.throws(()=>get([{id:'a',cantidad:1}],{tasa:2n}));
});
test('catálogo no muta entradas; descriptor y valores están congelados', () => {
  const defaults={...base};const f={id:'a',cantidad:1,parametros:{tasa:3n}};
  const [res]=get([f],defaults);
  f.parametros.tasa=99n;defaults.tasa=98n;
  assert.equal(res.entidades[0].parametros.tasa,3n);
  assert.throws(()=>{res.entidades[0].parametros.tasa=1n;});
  assert.throws(()=>res.entidades.push({}));
});
test('estado de producción y proyección inmutables; simulación preserva restos', () => {
  const [f]=get([{id:'a',cantidad:2}],{...base,tasa:7n});
  const inicio=crearEstadoFamilia(f);
  const a=avanzarFamilia(f,inicio,333);
  const b=avanzarFamilia(f,a,667);
  const c=avanzarFamilia(f,inicio,1000);
  assert.deepEqual(b,c);
  assert.equal(inicio[0].producido,0n);
  assert.equal(proyectarFamilia(f,b)[0].producido,'7');
  assert.throws(()=>avanzarFamilia(f,[],1000));
  assert.throws(()=>proyectarFamilia(f,[{...inicio[0],id:'other'},inicio[1]]));
});
test('compra manual y máxima usan la misma transición con fondos exactos', () => {
  const s=Object.freeze({saldo:70n,compradas:0});
  const manual=comprar(s,base,3);
  const auto=comprarMaximo(s,base,8);
  assert.deepEqual(manual,auto);
  assert.equal(manual.estado.saldo,0n);assert.equal(manual.estado.compradas,3);
  assert.equal(s.saldo,70n);
});
test('compra rechazada no muta saldo, ni conteo; valida límites', () => {
  const s={saldo:9n,compradas:0};
  assert.deepEqual(comprar(s,base,1).estado,s);
  assert.equal(comprar(s,base,1).motivo,'fondos-insuficientes');
  assert.equal(comprar(s,base,0).motivo,'cantidad-cero');
  assert.deepEqual(s,{saldo:9n,compradas:0});
  assert.throws(()=>comprar(s,base,-1));
});
test('grafo sin ciclos, dependencias hacia capas inferiores y un dueño por exportación', () => {
  const root=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
  const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='pruebas'?[]:walk(path.join(p,d.name))):d.name.endsWith('.mjs')?[path.join(p,d.name)]:[]);
  // Acorn integrado: misma versión de Node fijada por AUD-ARQ-02.
  const native=process.binding('natives');
  const key=Object.keys(native).find(k=>k.endsWith('/acorn/dist/acorn'));
  assert(key,'Usar Node v24.24.0 con Acorn integrado');
  const mod=new Module(key);mod._compile(native[key],key+'.js');const acorn=mod.exports;
  const files=walk(root),graph=new Map(),seenExports=new Map();
  const levels={datos:0,formulas:1,sistemas:2,motor:3,interfaz:4,adaptadores:4};
  const layer=f=>path.relative(root,f).split(path.sep)[0];
  for(const f of files){
    const source=readFileSync(f,'utf8');const dependencias=[];
    const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module'});
    for (const n of ast.body) {
      if (['ImportDeclaration','ExportNamedDeclaration','ExportAllDeclaration'].includes(n.type) && n.source) {
        assert(n.source.value.startsWith('.'),'Dependencia externa no declarada: '+n.source.value);
        const target=path.resolve(path.dirname(f),n.source.value);assert(existsSync(target));assert(files.includes(target));
        assert(levels[layer(target)]<=levels[layer(f)],f+' -> '+target);dependencias.push(target);
      }
      if(n.type==='ExportNamedDeclaration'){
        const d=n.declaration;
        const nombres=d?.type==='VariableDeclaration'?d.declarations.map(v=>v.id.name):d?.id?[d.id.name]:n.specifiers.map(v=>v.exported.name);
        for(const nombre of nombres){assert(nombre,'Exportación no identificada');assert(!seenExports.has(nombre),'Símbolo duplicado: '+nombre);seenExports.set(nombre,f);}
      }
    }
    function inspect(n){
      if(!n||typeof n!=='object')return;
      assert(n.type!=='ImportExpression','Importación dinámica sin contrato: '+f);
      if(n.type==='CallExpression'&&n.callee?.type==='Identifier')assert(n.callee.name!=='require','require sin contrato: '+f);
      if(['datos','formulas'].includes(layer(f)) && n.type==='MemberExpression' && n.object?.type==='Identifier'){
        assert(!['window','document','player','GameUI'].includes(n.object.name),'Global de plataforma: '+f);
        assert(!(n.object.name==='Math'&&n.property?.name==='random'),'RNG implícito: '+f);
        assert(!(n.object.name==='Date'&&n.property?.name==='now'),'Reloj implícito: '+f);
      }
      for(const v of Object.values(n)){if(Array.isArray(v))v.forEach(inspect);else if(v?.type)inspect(v);}
    }
    inspect(ast);
    graph.set(f,dependencias);
  }
  const visiting=new Set(),done=new Set();
  function visit(f){if(done.has(f))return;assert(!visiting.has(f),'Ciclo: '+f);visiting.add(f);for(const d of graph.get(f))visit(d);visiting.delete(f);done.add(f);}
  for(const f of files)visit(f);
  assert.equal(done.size,files.length);
  assert(files.length>=9);
});
