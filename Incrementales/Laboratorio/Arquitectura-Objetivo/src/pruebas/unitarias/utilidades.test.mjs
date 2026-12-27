import test from 'node:test';
import assert from 'node:assert/strict';
import { rango, LIMITE_SECUENCIA } from '../../datos/generales/secuencias.mjs';
import { xorshift32Update, siguienteAleatorio } from '../../formulas/dominios/probabilidades/xorshift32.mjs';
import { costoLote, costoUnidad, maxComprable, LIMITE_COMPRAS } from '../../formulas/dominios/economia/costo-geometrico.mjs';
import { produccionPorTiempo } from '../../formulas/dominios/produccion/tasa.mjs';

test('rango: longitud, inicio y caso vacío', () => {
  assert.deepEqual(rango(3, 4), [3,4,5,6]); assert.deepEqual(rango(0,0), []);
});
test('rango: rechaza cardinalidad inválida o desbordamiento', () => {
  for (const args of [[0,-1],[0,1.5],[0,LIMITE_SECUENCIA+1],[-1,2],[Number.MAX_SAFE_INTEGER,2]]) assert.throws(() => rango(...args));
});
test('RNG: la semilla de referencia reproduce cinco estados', () => {
  let s=123456; assert.deepEqual(Array.from({length:5},()=>s=xorshift32Update(s)),[-1250529052,372467569,561134079,-1343180295,-2143916322]);
});
test('RNG: estado y valor son explícitos, normalización y validación', () => {
  assert.equal(xorshift32Update(0xffffffff),xorshift32Update(-1));
  let s=7;
  for(let i=0;i<1000;i++){const r=siguienteAleatorio(s);assert(r.valor>=0 && r.valor<1);assert.equal(r.estado,xorshift32Update(s));s=r.estado;}
  for(const x of [0,1.5,NaN,Infinity,4294967296,-2147483649])assert.throws(()=>xorshift32Update(x));
});
test('costos: unitario, lote, factor 1 y casos cero', () => {
  assert.equal(costoUnidad(10n,3n,2),90n);
  assert.equal(costoLote(10n,3n,2,3),1170n);
  assert.equal(costoLote(7n,1n,90,3),21n);
  assert.equal(costoLote(7n,2n,90,0),0n);
  assert.equal(costoLote(0n,2n,90,3),0n);
});
test('costos: cierre geométrico coincide con suma independiente en 108 casos', () => {
  for(const base of [0n,1n,7n])for(const factor of [1n,2n,5n])for(const bought of [0,2,5])for(const count of [0,1,3,7]){
    let suma=0n;for(let i=0;i<count;i++)suma+=base*factor**BigInt(bought+i);
    assert.equal(costoLote(base,factor,bought,count),suma);
  }
});
test('costos: precisión exacta más allá de Number', () => {
  assert.equal(costoUnidad(7n,10n,1000),7n*10n**1000n);
  assert.equal(costoLote(10n**200n,2n,0,3),7n*10n**200n);
});
test('compra máxima: umbrales exactos, fondos insuficientes y caso gratis', () => {
  assert.equal(maxComprable(9n,10n,2n,0,8),0);
  assert.equal(maxComprable(70n,10n,2n,0,8),3);
  assert.equal(maxComprable(69n,10n,2n,0,8),2);
  assert.equal(maxComprable(0n,0n,2n,0,8),8);
  assert.equal(maxComprable(1000n,10n,2n,0,2),2);
});
test('costos: rechazo de factor, precio, tipo y límite inválidos', () => {
  for(const a of [[1n,0n,0,1],[-1n,2n,0,1],[1,2n,0,1],[1n,2n,-1,1],[1n,2n,LIMITE_COMPRAS,1]]) assert.throws(()=>costoLote(...a));
});
test('producción: tiempo cero y acumulación exacta', () => {
  assert.deepEqual(produccionPorTiempo(7n,0,17n),{cantidad:0n,resto:17n});
  assert.deepEqual(produccionPorTiempo(7n,1500),{cantidad:10n,resto:500n});
});
test('producción: invariancia a particiones temporales en 12 casos', () => {
  for(const tasa of [0n,1n,7n,10001n])for(const total of [1,999,4601]){
    const unica=produccionPorTiempo(tasa,total); let cantidad=0n,resto=0n;
    for(const ms of [Math.floor(total/2),total-Math.floor(total/2)]){
      const p=produccionPorTiempo(tasa,ms,resto);cantidad+=p.cantidad;resto=p.resto;
    }
    assert.deepEqual({cantidad,resto},unica);
  }
});
test('producción: rechazo de entradas inválidas', () => {
  for(const a of [[-1n,1],[1n,-1],[1n,0.5],[1n,1,1000n],[1n,1,-1n]])assert.throws(()=>produccionPorTiempo(...a));
});
