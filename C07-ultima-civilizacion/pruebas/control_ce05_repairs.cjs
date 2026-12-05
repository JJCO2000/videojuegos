'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8'),e=vm.runInNewContext(core+'\n({finishTick,diagnose})',{module:{exports:{}}});
const seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],rows=[];
let accepted=0,rejected=0,diagnostics=0;
const clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)));
function reject(s,fn){const before=JSON.stringify(s);assert.throws(fn);assert.equal(JSON.stringify(s),before);rejected++;}
for(const seed of seeds){
 const s=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),own=s.controlledOwnerId,a=s.civilizations[own],other=Object.keys(s.civilizations).find(x=>x!==own);
 for(const x of Object.values(s.civilizations))x.funds=1000;
 const mine=s.edges.find(x=>s.cells[x.a].ownerId===own&&s.cells[x.b].ownerId===own),foreign=s.edges.find(x=>s.cells[x.a].ownerId===other&&s.cells[x.b].ownerId===other),border=s.edges.find(x=>s.cells[x.a].ownerId!==s.cells[x.b].ownerId);
 assert(mine&&foreign&&border);for(const x of [mine,foreign,border])x.active=false;
 const funds=a.funds,q=m.project(s,'road',mine.id),rival=s.civilizations[other].funds;
 m.action(s,'road',mine.id);accepted++;near(a.funds,funds-q.cost);assert.equal(s.civilizations[other].funds,rival);assert.equal(s.queue.at(-1).id,mine.id);assert.equal(s.queue.at(-1).ownerId,own);assert(!mine.active);
 reject(s,()=>m.action(s,'road',mine.id));reject(s,()=>m.action(s,'road',foreign.id));const closed=clone(s);closed.closedBorders.push(other);reject(closed,()=>m.action(closed,'road',border.id));
 const opened=clone(s),bq=m.project(opened,'road',border.id);m.action(opened,'road',border.id);accepted++;near(opened.civilizations[own].funds,a.funds-bq.cost);assert.equal(opened.queue.at(-1).id,border.id);
 for(let i=0;i<q.time;i++){s.turn++;e.finishTick(s,clone(s.cells),[],[],0,0,{decayed:0,exported:0},{emitted:0,removed:0,incomeByOwner:{}});}
 assert(mine.active);assert(!s.queue.some(x=>x.id===mine.id));near(a.funds,funds-q.cost);
 const c=s.cells[a.capital];Object.assign(c,{food:0,pop:240,initialPop:240,diagnostic:null});const before=JSON.stringify(s),text=m.view(s).cells[c.id].explanation.options;
 assert.equal(JSON.stringify(s),before,'diagnostic must be read-only');assert(text.some(x=>x.includes('Advertencia: construir industria')&&x.includes('fondos')&&x.includes('alimento')));assert(text.some(x=>x.includes('viable para ordenar')));
 const poor=clone(s);poor.civilizations[own].funds=0;const old=JSON.stringify(poor),blocked=m.view(poor).cells[c.id].explanation.options;assert.equal(JSON.stringify(poor),old);assert(blocked.some(x=>x.includes('no disponible')&&x.includes('Fondos')));assert(!blocked.some(x=>x.includes('Advertencia: construir industria')));reject(poor,()=>m.action(poor,'industry',c.id));m.action(s,'industry',c.id);accepted++;diagnostics+=2;
 rows.push({seed,road:mine.id,border:border.id,roadCost:q.cost,roadTime:q.time,warning:text.find(x=>x.includes('Advertencia:')),blocked});
}
const result={seeds,cases:rows.length,accepted,rejected,diagnostics,rows,scope:'road authorization, actual completion and viable/blocked diagnostic projection; no balance adjustment or browser acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_repairs_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Repairs:result}));
