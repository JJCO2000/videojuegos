'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const e=vm.runInNewContext(core+'\n({science,structureCounts,stepProduction,pollutionTransport,finishTick})',{module:{exports:{}}});
const clone=x=>JSON.parse(JSON.stringify(x)),seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],rows=[];
let checks=0,rejects=0;
const ck=(v,msg)=>{assert(v,msg);checks++;},eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;},json=(a,b,msg)=>eq(JSON.stringify(a),JSON.stringify(b),msg),near=(a,b,msg)=>ck(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' != '+b);
function reject(s,fn,pattern){const before=JSON.stringify(s);assert.throws(fn,pattern);checks++;eq(JSON.stringify(s),before,'atomic rejection');rejects++;}
function full(c){c.structures=['housing','housing','filter','filter'].map((type,i)=>({id:'fixture.'+type+'.'+i,typeId:type,regionId:c.id,sizeTier:'large',status:'operational',condition:1,laborAssigned:0,createdCycle:0,completedCycle:0,retiredCycle:null}));e.structureCounts(c);eq(m.footprintUsed(c),m.STRUCTURE_LIMITS.regionFootprint);}
function production(s,id){const w=clone(s),prev=clone(w.cells),c=w.cells[id],goods=c.goods; e.stepProduction(w,prev,[],e.pollutionTransport(prev));return {goods:c.goods-goods,emission:c.emission,food:c.production,industry:c.industry};}
for(const seed of seeds){
 const group=[42,43,44].includes(seed)?'historical':'random';
 // T20: paid science unlock does not waive physical or financial constraints.
 {const s=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),owner=s.controlledOwnerId,a=s.civilizations[owner],rival=Object.keys(s.civilizations).find(x=>x!==owner),c=s.cells[a.capital];
 a.funds=1000;a.offers=['irrigation'];a.science=m.RULES.tech.irrigation.cost;Object.assign(c,{pop:240,support:1,unrest:0});
 const other=clone(s.civilizations[rival]),before=a.funds;eq(m.techValue(s,'irrigation',1,owner),1);
 m.action(s,'research','irrigation');e.science(m.civilizationScope(s,owner));
 ck(a.tech.irrigation&&a.research===null);near(a.funds,before-m.RULES.scienceCost,'paid science');near(m.techValue(s,'irrigation',1,owner),1.45,'unlocked modifier');json(s.civilizations[rival],other,'rival unaffected');
 const poor=clone(s),space=clone(s);poor.civilizations[owner].funds=0;space.civilizations[owner].funds=1000;full(space.cells[c.id]);
 reject(poor,()=>m.action(poor,'farm',c.id),/Fondos insuficientes/);reject(space,()=>m.action(space,'farm',c.id),/Espacio insuficiente/);
 for(const w of [poor,space]){const v=m.view(w);ck(v.tech.irrigation,'knowledge remains in view');ck(v.cells[c.id].sizeQuotes.farm.small.cost>0,'quote remains available');}
 rows.push({id:'T20',seed,group,scienceCost:m.RULES.scienceCost,modifier:m.techValue(s,'irrigation',1,owner),poorFunds:poor.civilizations[owner].funds,spaceUsed:m.footprintUsed(space.cells[c.id]),rejected:2});}
 // T23: feasible but costly manual industrial decision in food crisis.
 {const s=m.newWorld(seed,'materials'),c=s.cells[s.capital];Object.assign(c,{pop:240,initialPop:240,water:100,discharge:100,food:0,scarcity:1,goods:0,ore:30,oreDeposit:0,condition:1,stress:0,conflict:false,flood:0,poll:0,waste:0});s.funds=1000;
 const control=clone(s),before=JSON.stringify(s),forecast=m.forecast(s,c.id,'industry','small');eq(JSON.stringify(s),before,'forecast read-only');ck(forecast.error||forecast.base&&forecast.alternative,'forecast result available');
 const quote=m.project(s,'industry',c.id),start=s.funds;m.action(s,'industry',c.id);near(s.funds,start-quote.cost,'manual debit');eq(s.queue.length,1);eq(c.industry,0);
 const order=s.orders.at(-1),entityId=order.entityId;eq(order.cost,quote.cost);
 for(let i=0;i<quote.time;i++){s.turn++;e.finishTick(s,clone(s.cells),[],[],0,s.funds,{decayed:0,exported:0},{emitted:0,removed:0});}
 eq(s.queue.length,0);eq(c.structures.find(z=>z.id===entityId).status,'operational');eq(c.industry,1);control.turn=s.turn;
 const no=production(control,c.id),yes=production(s,c.id);ck(yes.goods>no.goods&&yes.emission>no.emission);near(control.funds-s.funds,quote.cost,'fund opportunity cost');
 rows.push({id:'T23',seed,group,cost:quote.cost,duration:quote.time,control:no,industrial:yes,forecastAvailable:!forecast.error,forecastError:forecast.error??null});}
 // T24: a manual command reserves the cycle before automatic candidate selection.
 {const s=m.newWorld(seed,'expansion','agriculture'),a=s.cells[s.capital],edge=s.edges.find(z=>z.a===a.id||z.b===a.id),b=s.cells[edge.a===a.id?edge.b:edge.a];for(const c of s.cells)c.pop=0;
 for(const c of [a,b])Object.assign(c,{pop:250,initialPop:250,water:100,food:0,goods:1000,reserveHousing:1000,support:1,condition:1,conflict:false,ore:20,oreDeposit:0});
 s.funds=1000;s.expansion.budget=80;const bad=clone(s),blocked=clone(s);bad.funds=0;blocked.expansion.budget=0;
 reject(bad,()=>m.action(bad,'industry',a.id),/Fondos insuficientes/);reject(blocked,()=>m.order(blocked,'farm',b.id,'small',{eventId:'fixture'}),/Presupuesto automático insuficiente/);
 ck(m.expansionCandidate(s,b,'farm').p>0,'eligible automatic farm');const funds=s.funds,budget=s.expansion.budget,quote=m.project(s,'industry',a.id);m.action(s,'industry',a.id);s.turn=1;
 ck(m.expansionCandidate(s,b,'farm').p>0,'candidate remains eligible after manual reservation');const snapshot=w=>{const x=clone(w);delete x.expansion.lastDecision;return JSON.stringify(x);},state=snapshot(s);
 m.expansionStep(s);eq(s.expansion.lastDecision.reason,'manualPriority');eq(snapshot(s),state,'no automatic mutation');near(s.funds,funds-quote.cost,'manual only');eq(s.expansion.budget,budget);eq(s.orders.length,1);eq(s.queue.length,1);eq(s.queue[0].entityId,s.orders[0].entityId);
 rows.push({id:'T24',seed,group,cost:quote.cost,queue:s.queue.length,budgetBefore:budget,budgetAfter:s.expansion.budget,reason:s.expansion.lastDecision.reason,rejected:2});}
}
eq(rows.length,45);eq(rejects,60);
const result={seeds,cases:rows.length,rejects,checks,rows,scope:'directed commands and actual phase resolvers; no universal R07 acceptance, no explicit opportunity warning or browser requirement acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_orders_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Orders:result}));
})();
