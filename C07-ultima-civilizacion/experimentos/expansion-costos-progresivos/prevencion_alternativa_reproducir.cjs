'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const recorded=JSON.parse(fs.readFileSync(path.join(__dirname,'prevencion_alternativa_resultados.json'),'utf8'));
const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../../pruebas/motor.cjs'))).digest('hex');assert.equal(hash,recorded.engineHash);
for(const b of recorded.batches){
 const actual=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'prevencion_alternativa.cjs'),b.variant,String(b.start),String(b.n),b.ids.join(','),b.strategies.join(','),String(b.budget)],{encoding:'utf8',maxBuffer:8*1024*1024,timeout:120000}));
 const {variant,...expected}=b;assert.deepEqual(actual,expected,variant+' reproduction');
}
console.log(JSON.stringify({phase:'LIV',reproduced:recorded.totals.partidas,engineHash:hash,checks:recorded.totals.checks,cycles:recorded.totals.cycles}));
