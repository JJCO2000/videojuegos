'use strict';
const assert=require('node:assert/strict');
const targets={industrial:'industrialTrial',commercial:'foreignTradeTrial',agricultural:'agrarianTrial',war:'imperialTrial',nomadic:'nomadicTrial',mutation:'industrialTrial'};
function run(m,start=43001,count=2,levels=['normal','hard','extreme','hell'],branches=Object.values(m.ORIENTATIONS).flatMap(o=>Object.values(o.suborientations).map(b=>b.id)),modes=['off','on']){
 let checks=0,cycles=0;const rows=[],ck=(x,msg)=>{assert(x,msg);checks++},eq=(x,y,msg)=>ck(JSON.stringify(x)===JSON.stringify(y),msg);
 for(const branch of branches)for(const level of levels)for(let seed=start;seed<start+count;seed++)for(const mode of modes){
 const kind=branch.split('.')[0],target=targets[kind],s=m.newWorld(seed,'settlement',mode==='on'?'balanced':'off','standard',level,false,true,true,true),id=s.controlledOwnerId;
 // Mutation availability fixture only, never stock or territory manipulation; natural unlock separately measured.
 if(kind==='mutation')s.civilizations[id].mutationUnlocked=true;
 m.action(s,'chooseOrientation',branch);if(mode==='on')m.action(s,'expansionBudget',80);
 const rejected={},manual={},trace=[];let failure=null,auto=0,mutationNatural=0;
 function attempt(k,v,tier='small'){const before=JSON.stringify(s);try{m.action(s,k,v,tier);}catch(e){eq(JSON.stringify(s),before,'non-atomic '+k);const msg=k+': '+e.message;rejected[msg]=(rejected[msg]??0)+1;return false;}manual[k]=(manual[k]??0)+1;trace.push({turn:s.turn,k,v,tier});return true;}
 while(!m.endingStatus(s).ended){
  const a=s.civilizations[id],own=s.cells.filter(c=>c.ownerId===id&&c.pop>0),front=own.flatMap(c=>s.cells.filter(d=>d.ownerId!==id&&Math.abs(d.x-c.x)+Math.abs(d.y-c.y)===1&&m.governmentStatus(s,d.ownerId).status==='active').map(d=>({c,d})));
  if(own.length&&s.legacies[id].achieved[target]){ck(attempt('finishGame',null),'finish');break;}
  if(own.length&&s.turn%3===0){
   const opts=[],byPop=[...own].sort((a,b)=>b.pop-a.pop||a.id-b.id),byFood=[...own].sort((a,b)=>(a.food-m.need(a))-(b.food-m.need(b))||a.id-b.id);
   const add=(k,v,t='small')=>opts.push([k,v,t]);
   if(kind==='nomadic'&&!s.migration.groups.some(g=>g.intent==='voluntary'&&g.ownerId===id)){
    for(const c of byPop)for(const d of own.filter(d=>Math.abs(d.x-c.x)+Math.abs(d.y-c.y)===1))if(c.pop>2)add('relocatePopulation',{from:c.id,to:d.id,count:2});
   }
   if(kind==='industrial'||kind==='mutation'){for(const c of byPop.filter(c=>!c.industry&&!s.queue.some(q=>q.id===c.id&&q.type==='industry')))add('industry',c.id);}
   if(kind==='agricultural'){for(const c of byFood.filter(c=>!c.farm&&!s.queue.some(q=>q.id===c.id&&q.type==='farm')))add('farm',c.id);}
   if(kind==='commercial'){for(const {c,d} of front)if(s.edges.some(e=>!e.active&&!s.queue.some(q=>q.id===e.id)&&((e.a===c.id&&e.b===d.id)||(e.b===c.id&&e.a===d.id))))add('road',c.id);}
   if(kind==='war'){
    for(const {c,d} of front.sort((a,b)=>b.c.soldiers-a.c.soldiers||a.d.pop-b.d.pop||a.c.id-b.c.id)){
     if(c.soldiers&&m.atWar(s,id,d.ownerId))add('campaign',{from:c.id,to:d.id});
     else if(c.soldiers)add('declareWar',d.ownerId);
     else{const n=Math.min(20,m.recruitable(c),Math.floor(a.funds/(m.MILITARY_RULES.recruitCost*m.orientationFactor(s,'recruitCost',id))));if(n>0)add('recruit',{regionId:c.id,count:n});}
    }
   }
   for(const c of byPop.filter(c=>c.condition<.65))add('repair',c.id);
   if(!a.research&&a.offers.length&&a.funds>=10)add('research',a.offers.includes('irrigation')?'irrigation':a.offers[0]);
   for(const c of byFood.filter(c=>!c.farm))add('farm',c.id);
   for(const [k,v,t] of opts)if(attempt(k,v,t))break;
  }
  const n=s.orders.length,old=Object.fromEntries(Object.entries(s.civilizations).map(([k,a])=>[k,Object.keys(a.tech)]));
  try{m.cycle(s);}catch(e){failure={turn:s.turn,message:e.message,stack:e.stack?.split('\n').slice(0,5).join('\n')};break;}
  cycles++;
  ck(m.populationTotal(s)===s.initialPop+s.births-s.deaths-s.displaced,'population');
  ck(s.cells.reduce((n,c)=>n+c.deaths,0)===s.deaths,'deaths');
  ck(s.cells.every(c=>Number.isFinite(c.pop)&&c.pop>=0&&c.soldiers>=0&&c.soldiers<=Math.floor(c.pop*m.LABOR.participation)&&c.food>=-1e-8&&Object.hasOwn(s.civilizations,c.ownerId)),'region');
  ck(Object.values(s.civilizations).every(a=>Number.isFinite(a.funds)&&a.funds>=0&&a.expansion.budget>=0),'accounts');
  ck(Object.keys(s.civilizations).every(k=>s.legacies[k]?.lastTurn===s.turn),'history');
  for(const [k,v] of Object.entries(old))ck(v.every(t=>s.civilizations[k].tech[t]),'knowledge');
  const f=s.military.foodBalance;ck(Math.abs(f.before-f.after-f.consumed)<1e-7,'food');
  ck(s.military.wars.every(k=>k.split('|').every(id=>m.governmentStatus(s,id).status!=='lostTerritory')),'war');
  const orders=s.orders.slice(n).filter(o=>o.ownerId===id&&o.origin==='auto');auto+=orders.length;if(mode==='off')ck(!orders.length,'off');
  if(kind!=='mutation'&&s.civilizations[id].mutationUnlocked)mutationNatural=1;
  ck(s.civilizations[id].orientation.suborientationId===branch,'orientation persistence');
 }
 const end=m.endingStatus(s),actual=Object.keys(s.legacies[id].achieved);if(!failure){ck(end.ended,'terminal');const before=JSON.stringify(s);let err=false;try{m.cycle(s)}catch(e){err=true;}ck(err,'closed cycle');eq(JSON.stringify(s),before,'terminal atomic');}
 rows.push({branch,level,seed,mode,target,outcome:failure?'error':end.outcome,turn:s.turn,pop:m.populationTotal(s),achieved:actual,manual,auto,rejected,conquests:s.military.log.filter(x=>x.ownerId===id&&x.conquered).length,foreign:s.legacies[id].current?.economy?.foreignTransferred??0,mutationNatural,mutationFixture:kind==='mutation',failure,trace});
 }
 return {start,count,cycles,checks,rows};
}
module.exports={run};if(require.main===module)console.log(JSON.stringify(run(require('../../pruebas/motor.cjs'),+(process.argv[2]??43001),+(process.argv[3]??2))));
