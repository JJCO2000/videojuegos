'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++},eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(let seed=43101;seed<43151;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true),id=s.controlledOwnerId,other=Object.keys(s.civilizations).find(k=>k!==id),a=s.civilizations[id],own=s.cells.filter(c=>c.ownerId===id),last=own.find(c=>c.id!==a.capital);
 // Controlled fixture: capital has no residents, one inhabited non-capital region remains.
 for(const c of own)if(c!==last)c.pop=0;last.pop=Math.max(1,last.pop);last.unrest=1;last.scarcity=1;last.condition=0;s.turn=20;
 const before=Object.keys(s.civilizations).length,generation=s.politics.generation[id];m.successionStep(s);ck(s.cells[last.id].ownerId===id);eq(s.politics.generation[id],generation+1);ck(Object.keys(s.civilizations).length>=before);
 const q=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true);const cell=q.cells.find(c=>c.ownerId!==id);m.transferTerritory(q,cell.id,id,'politicalTransfer');q.turn++;m.recordLegacies(q,null);ck(!q.legacies[id].achieved.conquestTrial);
 const z=m.newWorld(seed,'settlement','off','standard','normal',false,true,true,true);z.turn=1000;const snap=JSON.stringify(z);assert.throws(()=>m.action(z,'expansionPolicy','off'));checks++;eq(JSON.stringify(z),snap);
 for(const c of z.cells)c.pop=0;z.turn=1;const end=JSON.stringify(z);assert.throws(()=>m.action(z,'expansionPolicy','off'));checks++;eq(JSON.stringify(z),end);
}
const r=m.registrySnapshot();ck(r.identityCards['legacy.conquestTrial']?.sourceId==='conquestTrial');console.log(JSON.stringify({checks,seeds:50}));
