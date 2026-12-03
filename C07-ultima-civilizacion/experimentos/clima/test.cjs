'use strict';
const assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const {climateField}=require('./modelo.cjs'),m=require('../../pruebas/motor.cjs');
let checks=0,counts={},time=[],maxResidual=0;function ck(c,msg){assert(c,msg);checks++}
for(let seed=1001;seed<=1100;seed++){
 const s=m.newWorld(seed),before=JSON.stringify(s),t=performance.now(),field=climateField(s.cells,seed);time.push(performance.now()-t);
 assert.deepEqual(field,climateField([...s.cells].reverse(),seed));checks++;
 ck(JSON.stringify(s)===before,'state unchanged');
 ck(field.length===s.cells.length,'one climate record per region');
 for(const c of field){ck(Math.abs(c.latitude)<=90,'latitude');ck([c.temperature,c.humidity,c.rain,c.outgoing].every(v=>Number.isFinite(v)&&v>=0&&v<=1),'indices');const residual=Math.abs(c.humidity-c.rain-c.outgoing);maxResidual=Math.max(maxResidual,residual);ck(residual<1e-12,'moisture balance');counts[c.climateClass]=(counts[c.climateClass]||0)+1;}
 const renamed=s.cells.map(c=>({...c,settlementRole:'capital',ownerId:'test'}));assert.deepEqual(field,climateField(renamed,seed));checks++;
}
const flat=Array.from({length:4},(_,y)=>({id:y,x:0,y,h:0}));const ridge=flat.map(c=>({...c,h:c.y===2?600:0}));
const f=climateField(flat,1,0),r=climateField(ridge,1,0),polar=climateField(flat,1,75);
ck(r[2].rain>f[2].rain,'windward ridge increases rainfall');ck(r[1].rain<f[1].rain,'downwind shadow');ck(r[2].temperature<f[2].temperature,'altitude cools');ck(polar.every((c,i)=>c.temperature<f[i].temperature),'polar cooler');
time.sort((a,b)=>a-b);const result={maps:100,regions:1600,checks,counts,maxResidual,p95Ms:time[Math.ceil(time.length*.95)-1],scope:'isolated climate-field generation Node.js, no game balance or Android'};console.log(JSON.stringify(result,null,2));
