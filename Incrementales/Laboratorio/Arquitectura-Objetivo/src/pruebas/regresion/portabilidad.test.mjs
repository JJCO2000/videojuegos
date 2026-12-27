import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { rango } from '../../datos/generales/secuencias.mjs';
import { xorshift32Update } from '../../formulas/dominios/probabilidades/xorshift32.mjs';
const bench=process.env.BENCHMARK_SOURCE??fileURLToPath(new URL('../../../../../Benchmarking/Antimatter-Dimensions',import.meta.url));
function extract(file,pattern){
  const match=readFileSync(path.join(bench,file),'utf8').match(pattern);
  assert(match,'No se encontró la utilidad original fijada');
  return vm.runInNewContext('('+match[1]+')');
}
test('paridad con Array.range MIT: 60 casos del dominio soportado',()=>{
  const old=extract('src/core/extensions.js',/Array\.range\s*=\s*(function\s*\(start, count\)\s*\{[\s\S]*?\n\})\s*;/);
  for(const start of [0,1,6,100,9001])for(let count=0;count<12;count++)assert.deepEqual(rango(start,count),Array.from(old(start,count)));
});
test('paridad exacta con xorshift32Update MIT: 1600 pasos',()=>{
  const old=extract('src/core/math.js',/window\.xorshift32Update\s*=\s*(function xorshift32Update\(state\)\s*\{[\s\S]*?\n\})\s*;/);
  for(const seed of [1,2,123456,0x7fffffff,0xffffffff,-1,-1000,-2147483648]){
    let a=seed,b=seed;
    for(let i=0;i<200;i++){a=xorshift32Update(a);b=old(b);assert.equal(a,b);}
  }
});
