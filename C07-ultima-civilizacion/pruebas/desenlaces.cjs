'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs'),{outcomeDistribution}=require('../experimentos/expansion-costos-progresivos/distribucion_desenlaces.cjs');
const s=m.newWorld(1,'settlement','balanced','standard','normal');
const original=structuredClone(s);assert.deepEqual(m.endingStatus(s),{id:null,ended:false,outcome:'playing'});assert.deepEqual(s,original);
assert.equal(m.view(s).ended,m.view(s).outcome.ended);
for(const d of Object.values(m.ENDING_DEFINITIONS)){if(d.status==='pending'){assert.equal(d.terminal,false);assert(d.requires.length>0);}}
const empty=m.newWorld(1,'settlement','balanced','standard','normal');for(const c of empty.cells)c.pop=0;assert.equal(m.populationTotal(empty),0);assert.deepEqual(m.endingStatus(empty),{id:'extinction',ended:true,outcome:'lost'});
assert.equal(m.view(empty).ended,true);
const end=m.newWorld(1,'settlement','balanced','standard','normal');end.turn=1000000;assert.deepEqual(m.endingStatus(end),{id:'horizon',ended:true,outcome:'timeout'});
assert.equal(m.registrySnapshot().endings.extinction.status,'runtime');
const d=outcomeDistribution([{outcome:'won',ticks:10},{outcome:'lost',ticks:20},{outcome:'timeout',ticks:30},{crashed:true}]);assert.deepEqual(d.counts,{won:1,lost:1,timeout:1});assert.equal(d.crashes,1);assert.equal(d.avgTicks,20);assert.equal(outcomeDistribution([]).winRatePct,null);assert.throws(()=>outcomeDistribution([{outcome:'pending',ticks:1}]));
console.log('LV: ending state, pending routes, crash-aware distribution OK');
