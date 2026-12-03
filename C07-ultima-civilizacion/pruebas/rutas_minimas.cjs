'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0,cycles=0,arrivals=0,finished=0,industrial=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++};
for(let seed=39001;seed<39021;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),id=s.controlledOwnerId;
 const a=s.cells.find(c=>c.ownerId===id&&c.pop>2&&s.cells.some(d=>d.ownerId===id&&Math.abs(d.x-c.x)+Math.abs(d.y-c.y)===1&&d.reserveHousing-d.pop>=2)),b=s.cells.find(d=>d.ownerId===id&&Math.abs(d.x-a.x)+Math.abs(d.y-a.y)===1&&d.reserveHousing-d.pop>=2);
 ck(!!a&&!!b,'valid route');const before=JSON.stringify(s),pop=m.populationTotal(s),funds=s.civilizations[id].funds,n=a.pop;
 assert.throws(()=>m.action(s,'relocatePopulation',{from:a.id,to:b.id,count:n}));checks++;eq(JSON.stringify(s),before);
 m.action(s,'relocatePopulation',{from:a.id,to:b.id,count:2});eq(a.pop,n-2);eq(m.populationTotal(s),pop);eq(s.civilizations[id].funds,funds);eq(s.migration.groups[0].intent,'voluntary');
 const until=s.migration.groups[0].arrival;for(let t=0;t<until;t++){m.cycle(s);cycles++;eq(m.populationTotal(s),s.initialPop+s.births-s.deaths-s.displaced);}
 const rec=s.migration.voluntaryArrivals?.[0];ck(!!rec);if(rec.arrived){arrivals++;ck(!!s.legacies[id].achieved.nomadicTrial);m.action(s,'finishGame');eq(m.endingStatus(s).outcome,'won');finished++;}
 const q=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),c=q.cells[q.civilizations[id].capital];m.action(q,'industry',c.id);const left=q.queue[0].left;
 for(let t=0;t<left+12&&!m.endingStatus(q).ended;t++){m.cycle(q);cycles++;eq(m.populationTotal(q),q.initialPop+q.births-q.deaths-q.displaced);const e=q.legacies[id].current.economy;ck(!e||e.goodsProduced>=0);}
 if(q.legacies[id].achieved.industrialTrial){industrial++;m.action(q,'finishGame');eq(m.endingStatus(q).outcome,'won');}
}
const r=m.registrySnapshot();for(const id of ['action.relocatePopulation','legacy.industrialTrial','legacy.nomadicTrial','presentation.event.nomadicDeparture','presentation.event.nomadicArrival'])ck(!!r.identityCards[id],id);
ck(arrivals>0);ck(finished>0);ck(industrial>0,'at least one natural industrial output and finish');console.log(JSON.stringify({checks,cycles,arrivals,finished,industrial,seeds:20}));
