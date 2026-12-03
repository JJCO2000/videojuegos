'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,battles=0,conquests=0,blocked=0,cycles=0,deaths=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},near=(a,b)=>ck(Math.abs(a-b)<1e-7);
for(let seed=34001;seed<34051;seed++)for(const level of ['normal','hard','extreme','hell']){
 const s=m.newWorld(seed,'settlement','off','standard',level,false,true,true),[a,b]=Object.keys(s.civilizations),x=s.cells.find(c=>c.ownerId===a&&s.edges.some(e=>e.a===c.id&&s.cells[e.b].ownerId===b||e.b===c.id&&s.cells[e.a].ownerId===b)),y=s.cells.find(c=>c.ownerId===b&&s.edges.some(e=>e.a===x.id&&e.b===c.id||e.b===x.id&&e.a===c.id));
 const n=Math.min(12,m.recruitable(x)),old=m.allocateLabor(x).available,initial=m.populationTotal(s),cash=s.civilizations[a].funds;
 const snap=JSON.stringify(s);for(const [type,arg] of [['recruit',{regionId:y.id,count:1}],['recruit',{regionId:x.id,count:100000}],['campaign',{from:x.id,to:y.id}]]){assert.throws(()=>m.action(s,type,arg));checks++;eq(JSON.stringify(s),snap);}
 m.action(s,'recruit',{regionId:x.id,count:n});eq(m.populationTotal(s),initial);eq(m.allocateLabor(x).available,old-n);near(s.civilizations[a].funds,cash-n*m.MILITARY_RULES.recruitCost);m.action(s,'recruit',{regionId:y.id,count:Math.min(6,m.recruitable(y))},'small',b);m.action(s,'declareWar',b);ck(m.atWar(s,a,b));m.action(s,'campaign',{from:x.id,to:y.id});
 // Controlled supply fixture: no free resources from actions; seed inputs explicitly set.
 if(seed%2===0){for(const c of s.cells)c.food=80;for(const e of s.edges)e.active=true;}
 const replay=structuredClone(s);m.cycle(s);m.cycle(replay);cycles++;eq(s,replay);const r=s.military.log.find(z=>z.eventId==='battle');ck(!!r);battles+=r.outcome==='victory'||r.outcome==='defeat';blocked+=r.outcome==='noSupply';conquests+=r.conquered;deaths+=s.military.deaths;
 eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);eq(s.cells.reduce((z,c)=>z+c.deaths,0),s.deaths);ck(s.cells.every(c=>c.soldiers>=0&&c.soldiers<=Math.floor(c.pop*m.LABOR.participation)&&c.food>=-1e-8));near(s.military.foodBalance.before-s.military.foodBalance.consumed,s.military.foodBalance.after);ck(s.military.supply.every(p=>p.coverage>=0&&p.coverage<=1+1e-8));eq(y.ownerId,r.conquered?a:b);eq(s.military.deaths,r.attackLoss+r.defenseLoss);
 for(let i=0;i<3&&m.populationTotal(s);i++){m.cycle(s);cycles++;eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);ck(s.cells.every(c=>c.soldiers<=Math.floor(c.pop*m.LABOR.participation)));near(s.military.foodBalance.before-s.military.foodBalance.consumed,s.military.foodBalance.after);}
}
ck(battles>0&&conquests>0,'executed battles and conquests');console.log(JSON.stringify({militaryChecks:checks,scenarios:200,cycles,battles,conquests,blocked,deaths}));

let stressChecks=0,starved=0,routeCases=0;const sc=(v,msg)=>{assert(v,msg);stressChecks++},se=(a,b,msg)=>{assert.deepEqual(a,b,msg);stressChecks++},sn=(a,b)=>sc(Math.abs(a-b)<1e-7);
for(let seed=34201;seed<34251;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal',false,true,true),[a,b]=Object.keys(s.civilizations),x=s.cells.find(c=>c.ownerId===a&&s.edges.some(e=>e.a===c.id&&s.cells[e.b].ownerId===b||e.b===c.id&&s.cells[e.a].ownerId===b)),y=s.cells.find(c=>c.ownerId===b&&s.edges.some(e=>e.a===x.id&&e.b===c.id||e.b===x.id&&e.a===c.id));
 m.action(s,'recruit',{regionId:x.id,count:Math.min(12,m.recruitable(x))});m.action(s,'declareWar',b);m.action(s,'campaign',{from:x.id,to:y.id});
 for(const c of s.cells)c.food=0;const cap=Object.fromEntries(s.edges.map(e=>[e.id,0]));const pop=m.populationTotal(s),owners=s.cells.map(c=>c.ownerId);m.militarySupply(s,cap);sn(s.military.foodBalance.consumed,0);m.resolveCampaigns(s);const r=s.military.log.at(-1);se(r.outcome,'noSupply');se(s.cells.map(c=>c.ownerId),owners);se(m.populationTotal(s),pop);se(s.military.deaths,0);starved++;
 const c={...x,soldiers:12,condition:1,stress:0,flood:0,water:100},d={...y,soldiers:12,condition:1,stress:0,flood:0,water:100};
 sc(m.battleChance(c,d,0,1).p===0);sc(m.battleChance(c,d,.49,1).p===0);sc(m.battleChance(c,d,1,1).p>m.battleChance(c,d,.5,1).p);sc(m.battleChance({...c,flood:.8},d,1,1).p<m.battleChance(c,d,1,1).p);sc(m.battleChance({...c,condition:.2},d,1,1).p<m.battleChance(c,d,1,1).p);
 // Real shared ledger: two resident garrisons and one limited food source.
 const q=m.newWorld(seed,'settlement','off','standard','normal',false,true,true),own=q.cells.filter(z=>z.ownerId===a),source=own[0],fronts=own.slice(1,3);
 for(const z of q.cells)z.food=m.need(z)+2;source.food+=1;for(const e of q.edges)e.active=true;
 for(const z of fronts)m.action(q,'recruit',{regionId:z.id,count:Math.min(12,m.recruitable(z))});
 const capacity=Object.fromEntries(q.edges.map(e=>[e.id,q.cells[e.a].ownerId===q.cells[e.b].ownerId?1:0])),initial={...capacity},before=q.cells.map(z=>z.food);
 m.militarySupply(q,capacity);sn(q.military.foodBalance.consumed,1);sn(q.military.foodBalance.before-q.military.foodBalance.after,1);sn(source.food,before[source.id]-1);sc(q.military.supply.every(v=>v.coverage>=0&&v.coverage<=1+1e-8));
 for(const e of q.edges){const used=q.military.supply.flatMap(v=>v.allocations).filter(v=>v.path.includes(e.id)).reduce((n,v)=>n+v.amount,0);sn(initial[e.id]-capacity[e.id],used);sc(capacity[e.id]>=-1e-8);}
 sc(q.cells.every(z=>z.food>=m.need(z)+2-1e-8));routeCases++;
}
console.log(JSON.stringify({militaryStressChecks:stressChecks,starved,routeCases}));
