'use strict';
// CE03.02.01: reference integrity + actual existing transitions, without changing game logic.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),m=require('./motor.cjs');
const r=m.registrySnapshot(),root=path.join(__dirname,'../src'),cards=r.identityCards;
const exact=(a,b,msg)=>assert.deepEqual(a,b,msg);
assert.equal(cards['entity.road'].scope,'route');
assert.equal(cards['entity.region'].scope,'region');
assert.equal(cards['entity.civilization'].scope,'civilization');
for(const [id,x] of Object.entries(r.identityEventReferences)){
 assert.equal(x.id,id);assert(fs.existsSync(path.join(root,x.source)));
 assert(!r.events[id],'reference is outside probabilistic catalog');
 if(x.status==='pending'){assert.equal(x.functionId,null);continue;}
 const source=fs.readFileSync(path.join(root,x.source),'utf8');
 assert(source.includes('function '+x.functionId+'('),'actual resolver '+id);
 const eventId=x.emittedEventId??id;
 const resultEvent=id==='navalLandingLost'||id==='navalLandingRepelled';
 assert(source.includes(resultEvent?"eventId:won?'navalLandingLost':'navalLandingRepelled'":"eventId:'"+eventId+"'"),'actual event producer '+id);
 for(const c of x.conditionIds){
  const d=r.conditions[c];assert.equal(d.source,x.source);
  if(c==='voyageArrived')assert.equal(d.functionId,'stepIslandInvasion');
  else assert.equal(d.functionId,x.functionId);
 }
 const effect=r.consequences[x.consequenceId];
 if(id==='navalLandingLost'){
  assert.equal(effect.functionId,'transferTerritory');
  assert(source.includes("transferTerritory(s,c.id,sea.rival,'navalLanding')"));
 }else{
  assert.equal(effect.source,x.source);assert.equal(effect.functionId,x.functionId);
 }
}
for(const x of Object.values(r.expansions)){
 const c=cards['event.'+x.eventId];assert.equal(c.status,'experimental');assert.equal(c.probabilityStatus,'disabled');assert.equal(r.events[x.eventId].status,'disabled');assert.equal(c.entityType,x.entityType);assert.equal(c.consequenceId,x.consequenceId);exact(c.conditionIds,x.conditionIds);assert.equal(c.activation,'expansionStep');
}
let peaceOffers=0,warEnds=0,transfers=0,rejections=0;
for(let seed=35001;seed<35021;seed++){
 const s=m.newWorld(seed,'settlement','off','standard','normal',false,true,true),[a,b]=Object.keys(s.civilizations);
 const x=s.cells.find(c=>c.ownerId===a&&s.edges.some(e=>e.a===c.id&&s.cells[e.b].ownerId===b||e.b===c.id&&s.cells[e.a].ownerId===b));
 const y=s.cells.find(c=>c.ownerId===b&&s.edges.some(e=>e.a===x.id&&e.b===c.id||e.b===x.id&&e.a===c.id));
 const reject=fn=>{const old=JSON.stringify(s);assert.throws(fn);assert.equal(JSON.stringify(s),old);rejections++;};
 reject(()=>m.action(s,'offerPeace',b));reject(()=>m.action(s,'acceptPeace',b));
 m.action(s,'recruit',{regionId:x.id,count:12});m.action(s,'declareWar',b);
 const before=JSON.stringify(s.cells),funds=Object.values(s.civilizations).map(v=>v.funds);
 m.action(s,'offerPeace',b);const offer=s.military.log.at(-1);assert.equal(offer.eventId,'peaceOffer');assert.equal(offer.from,a);assert.equal(offer.to,b);assert(s.military.peaceOffers.some(q=>q.from===a&&q.to===b));assert(m.atWar(s,a,b));peaceOffers++;
 reject(()=>m.action(s,'offerPeace',b));reject(()=>m.action(s,'acceptPeace',b));
 m.action(s,'acceptPeace',a,'small',b);const end=s.military.log.at(-1);assert.equal(end.eventId,'warEnded');assert.equal(end.consequenceId,cards['presentation.event.warEnded'].consequenceId);assert(!m.atWar(s,a,b));assert.equal(s.military.peaceOffers.length,0);assert.equal(JSON.stringify(s.cells),before);exact(Object.values(s.civilizations).map(v=>v.funds),funds);warEnds++;
 reject(()=>m.transferTerritory(s,y.id,b,'politicalTransfer'));
 const pop=m.populationTotal(s),record=m.transferTerritory(s,y.id,a,'politicalTransfer');assert.equal(record.eventId,'territoryTransfer');assert.equal(record.consequenceId,cards['presentation.event.territoryTransfer'].consequenceId);assert.equal(record.from,b);assert.equal(record.to,a);assert.equal(y.ownerId,a);assert.equal(m.populationTotal(s),pop);exact(Object.values(s.civilizations).map(v=>v.funds),funds);transfers++;
}
console.log(JSON.stringify({ce03ReferenceTransitions:{peaceOffers,warEnds,transfers,rejections,registeredReferences:Object.keys(r.identityEventReferences).length,scope:'nine inventory findings; resolver metadata and actual state transitions; wider conditions audit remains'}}));
