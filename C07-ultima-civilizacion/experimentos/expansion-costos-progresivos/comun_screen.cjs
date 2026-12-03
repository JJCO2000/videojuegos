'use strict';
// LIII screening: paired worlds, same orders/policies, actual canonical engine + LI in-memory adapter.
// All comparisons are experimental; no candidate is activated in src.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const start=24101,n=2,levels=['reference','normal','hard','extreme','hell'],budgets=[20,40,80],strategies=['auto','onceLow40_65','researchOnce40_65','adaptiveEarly40_65'];
const variants={baseline:[.65,false],combined:[.25,true],factor:[.25,false],offer:[.65,true]};
const rows=[],batches=[];let checks=0,cycles=0;
function run(variant,ids,budget){
 const [factor,offer]=variants[variant];
 const raw=execFileSync(process.execPath,[path.join(__dirname,'comun_simular.cjs'),path.join(__dirname,'campana_motor.cjs'),String(start),String(n),ids.join(','),strategies.join(','),String(budget)],{encoding:'utf8',maxBuffer:8*1024*1024,timeout:120000,env:{...process.env,LI_REPAIR_GAIN:'.48',LI_REPAIR_COST:'10',LI_RESILIENCE:String(factor),LI_RESILIENCE_OFFER:offer?'1':'0'}});
 const r=JSON.parse(raw);
 assert.equal(r.rows.length,ids.length*n*strategies.length);assert(r.checks>0&&r.cycles>0);
 for(const row of r.rows){
  assert(ids.includes(row.id)&&strategies.includes(row.strategy)&&row.seed>=start&&row.seed<start+n);
  assert.equal(row.budget,budget);assert(row.cycles<=115);assert.equal(row.extinct,row.gameOver);
  assert(row.delegatedCost>=0&&row.delegatedCost<=40*row.renewals+1e-8);
  assert(row.playerDecisions<=10);assert.equal(row.trajectory.length,row.cycles+1);
  if(row.strategy==='auto'){assert.equal(row.playerDecisions,0);assert.equal(row.delegatedCost,0);}
  if(row.strategy==='onceLow40_65')assert(row.renewals<=1);
  rows.push({...row,variant});
 }
 checks+=r.checks;cycles+=r.cycles;batches.push({variant,ids,budget,checks:r.checks,cycles:r.cycles});
}
for(const budget of budgets){run('baseline',['A',...levels],budget);run('combined',levels,budget);}
for(const variant of ['factor','offer'])run(variant,['normal'],80);
const keys=new Set(rows.map(r=>[r.variant,r.id,r.budget,r.seed,r.strategy].join('/')));
assert.equal(keys.size,rows.length);assert.equal(rows.length,280);
// If the common science changes alter a trajectory with no research, there is a leak.
// Compare actual population trajectory, treasury, deaths, construction, not displayed metadata.
let pairs=0;
for(const b of rows.filter(r=>r.variant==='baseline'&&r.id!=='A'&&['auto','onceLow40_65'].includes(r.strategy))){
 const c=rows.find(r=>r.variant==='combined'&&r.id===b.id&&r.budget===b.budget&&r.seed===b.seed&&r.strategy===b.strategy);
 assert(c);for(const k of ['trajectory','funds','deaths','travelDeaths','auto','completed','delegatedCost','playerDecisions'])assert.deepEqual(c[k],b[k],k+' '+b.id+'/'+b.seed+'/'+b.budget);pairs++;
}
const groups={};for(const r of rows){const key=[r.variant,r.id,r.budget,r.strategy].join('/');(groups[key]??=[]).push(r);}
const summary=Object.entries(groups).map(([key,g])=>({key,n:g.length,extinct:g.filter(x=>x.extinct).length,grow:g.filter(x=>x.p115>=100).length,p115:+(g.reduce((a,b)=>a+b.p115,0)/g.length).toFixed(2),decisions:+(g.reduce((a,b)=>a+b.playerDecisions,0)/g.length).toFixed(2),repairCost:+(g.reduce((a,b)=>a+b.delegatedCost,0)/g.length).toFixed(2)}));
const result={phase:'LIII-screen',start,n,levels,budgets,strategies,variants,partidas:rows.length,cycles,checks,pairs,summary,batches,rows};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,rows:undefined}));
