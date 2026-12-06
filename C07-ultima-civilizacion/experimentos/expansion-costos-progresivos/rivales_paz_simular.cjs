'use strict';
const assert=require('node:assert/strict');
function run(m,start=35101,count=3){
 const rows=[];let checks=0,cycles=0;const ck=(v,msg)=>{assert(v,msg);checks++};
 for(const level of ['normal','hard','extreme','hell'])for(let seed=start;seed<start+count;seed++)for(const agent of ['idle','military'])for(const mode of ['off','on']){
 const s=m.newWorld(seed,'settlement',mode==='on'?'balanced':'off','standard',level,false,true,true),[a,b]=Object.keys(s.civilizations);if(mode==='on')m.action(s,'expansionBudget',80);let manual=0;
 for(let t=0;t<115&&m.populationTotal(s)>0;t++){
 if(agent==='military'&&t%6===0&&m.governmentStatus(s,a).status==='active'){
 const own=s.cells.filter(c=>c.ownerId===a&&c.pop),front=own.flatMap(c=>s.cells.filter(d=>d.ownerId!==a&&Math.abs(c.x-d.x)+Math.abs(c.y-d.y)===1).map(d=>({c,d}))).filter(x=>m.governmentStatus(s,x.d.ownerId).status==='active');
 const opts=[];for(const {c,d} of front){if(c.soldiers&&m.atWar(s,a,d.ownerId)){opts.push(['campaign',{from:c.id,to:d.id}]);}else if(c.soldiers&&!m.atWar(s,a,d.ownerId)){opts.push(['declareWar',d.ownerId]);}else if(!c.soldiers){const n=Math.min(12,m.recruitable(c),Math.floor(s.civilizations[a].funds/m.MILITARY_RULES.recruitCost));if(n>0)opts.push(['recruit',{regionId:c.id,count:n}]);}}
 for(const c of [...own].sort((a,b)=>b.pop-a.pop)){if(c.condition<.6)opts.push(['repair',c.id]);if(c.food<m.need(c))opts.push(['farm',c.id]);}
 for(const [k,v] of opts){const before=JSON.stringify(s);try{m.action(s,k,v);manual++;break;}catch(e){ck(JSON.stringify(s)===before,'invalid action atomic');}}
 }
 const old=Object.fromEntries(Object.entries(s.civilizations).map(([id,v])=>[id,{funds:v.funds,tech:Object.keys(v.tech),research:v.research}])),n=s.orders.length;
 m.cycle(s);cycles++;
 ck(m.populationTotal(s)===s.initialPop+s.births-s.deaths-s.displaced,'population');ck(s.cells.reduce((n,c)=>n+c.deaths,0)===s.deaths,'deaths');ck(s.cells.every(c=>c.soldiers>=0&&c.soldiers<=Math.floor(c.pop*m.LABOR.participation)&&c.food>=-1e-8),'stocks/workforce');
 const f=s.military.foodBalance;ck(Math.abs(f.before-f.consumed-f.after)<1e-7,'military food');
 ck(s.military.wars.every(k=>k.split('|').every(id=>m.governmentStatus(s,id).status!=='lostTerritory')),'war closure');ck(s.military.peaceOffers.every(q=>m.atWar(s,q.from,q.to)),'peace offers');
 for(const [id,v] of Object.entries(s.civilizations)){const orders=s.orders.slice(n).filter(o=>o.ownerId===id),cost=orders.reduce((n,o)=>n+o.cost,0),spent=old[id].funds+v.income-v.funds-cost;ck(v.funds>=0&&v.expansion.budget>=0,'funds');ck(Math.abs(spent)<.11||Math.abs(spent-m.RULES.scienceCost)<.11,'account flow');ck(old[id].tech.every(k=>v.tech[k]),'knowledge');if(id===a&&mode==='off')ck(!orders.some(o=>o.origin==='auto'),'off');}
 }
 const log=s.military.log,orders=s.orders.filter(o=>o.ownerId===b&&['recruit','declareWar','campaign','offerPeace','acceptPeace'].includes(o.type));rows.push({seed,level,agent,mode,cycles:s.turn,pop:m.populationTotal(s),initial:s.initialPop,manual,rivalMilitaryOrders:orders.reduce((o,x)=>(o[x.type]=(o[x.type]??0)+1,o),{}),battles:log.filter(x=>x.eventId==='battle'&&['victory','defeat'].includes(x.outcome)).length,conquests:log.filter(x=>x.conquered).length,blocked:log.filter(x=>x.outcome==='noSupply').length,agreements:log.filter(x=>x.eventId==='warEnded'&&x.reason==='agreement').length,warDeclarations:log.filter(x=>x.eventId==='warDeclaration').length,governments:[m.governmentStatus(s,a),m.governmentStatus(s,b)],militaryDeaths:s.military.deaths});
 }
 return {start,count,cycles,checks,rows};
}
module.exports={run};if(require.main===module)console.log(JSON.stringify(run(require('../../pruebas/motor.cjs'),+(process.argv[2]??35101),+(process.argv[3]??3))));