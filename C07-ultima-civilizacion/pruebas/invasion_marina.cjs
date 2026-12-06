'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

let reply;
const self={postMessage(message){reply=structuredClone(message);}};
const context=vm.createContext({self});
vm.runInContext(readFileSync(join(__dirname,'../dist/worker.js'),'utf8'),context);
const evaluate=expression=>vm.runInContext(expression,context);
function send(message){
 self.onmessage({data:message});
 return reply;
}
function start(seed){
 const {view}=send({type:'init',seed,mapType:'island-1',settlementMode:true,completeMode:true,difficulty:'normal'});
 assert.equal(view.cells.length,36);
 assert(view.cells.every(c=>c.ownerId===view.controlledOwnerId));
 return view;
}

const cards=require('./motor.cjs').registrySnapshot().identityCards;
for(const id of ['entity.navalShip','event.navalVoyage','event.navalBattle','event.navalLandingLost','event.navalLandingRepelled','state.enemyFog']){
 const card=cards['presentation.'+id];
 assert.equal(card.visualId,id);
 assert.equal(card.causalContract.source,'sistemas/invasion-marina.js');
 for(const visualId of card.relatedVisualIds)assert(Object.values(cards).some(item=>item.visualId===visualId),visualId);
}
assert.equal(cards['presentation.event.navalBattle'].parentEventId,'battle');

const first=start(57);
assert.equal(first.civilizations[1].regions.length,0);
const signature=evaluate('JSON.stringify(state.naval)');
assert.notEqual(signature,(start(45),evaluate('JSON.stringify(state.naval)')));
start(57);
assert.equal(evaluate('JSON.stringify(state.naval)'),signature);
for(let turn=1;turn<=11;turn++){
 const frame=send({type:'tick'}).view;
 assert.equal(frame.turn,turn);
 if(turn>=8&&turn<=10){
  assert(frame.naval.voyage);
  assert.equal(frame.naval.voyage.shipVisualId,'entity.navalShip');
  assert.equal(frame.naval.voyage.visualId,'event.navalVoyage');
  assert.equal(frame.cells[frame.naval.voyage.target].down,-1);
  assert(frame.cells.every(c=>c.ownerId===frame.controlledOwnerId));
 }
}
const captured=reply.view.naval.lastBattle.target;
assert.equal(reply.view.naval.lastBattle.combatVisualId,'event.navalBattle');
assert.equal(reply.view.cells[captured].fogVisualId,'state.enemyFog');
assert(evaluate('state.military.log.at(-1).visualId==="event.navalBattle"'));
assert.equal(reply.view.naval.lastBattle.conquered,true);
assert.equal(reply.view.cells[captured].hiddenByFog,true);
assert.equal(reply.view.cells[captured].structures,undefined);
assert.equal(send({type:'action',action:'farm',id:captured}).type,'error');
assert.equal(send({type:'forecast',action:'farm',id:captured}).type,'error');
assert(evaluate('state.naval.landedPopulation>0 && state.territoryLog.at(-1).reason==="navalLanding"'));

// Exercise the existing land resolver after a coastal capture with viable supplies.
evaluate(`{
 const coast=state.cells[${captured}], inland=state.cells.find(c=>c.down>=0&&neighbors(coast.id,state.geography).includes(c.id));
 if(!inland)throw Error('fixture requires an adjacent inland region');
 coast.pop=200;coast.soldiers=90;coast.stress=0;coast.flood=0;coast.condition=1;coast.water=1000;
 inland.soldiers=0;
 state.military.supply=[{regionId:coast.id,ownerId:coast.ownerId,coverage:1}];
 while(uniform(state.seed,state.turn,'battle',coast.id*state.cells.length+inland.id)>=battleChance(coast,inland,1,0).p)state.turn++;
 action(state,'campaign',{from:coast.id,to:inland.id},'small',coast.ownerId);
 resolveCampaigns(state);
 if(inland.ownerId!==coast.ownerId)throw Error('inland campaign did not transfer ownership');
}`);
const inlandState=evaluate('islandPlayerView(state,view(state))');
assert.equal(inlandState.cells.filter(c=>c.hiddenByFog).length,2);

// Find a deterministic loss among bounded seed fixtures and prove a retry is scheduled.
start(45);
const outcome=evaluate(`(()=>{
 const target=state.cells.find(c=>c.down===-1);
 const troops=18,turn=11;
 target.pop=400;target.soldiers=0;
 const p=troops*NAVAL_RULES.landingDisadvantage/(troops*NAVAL_RULES.landingDisadvantage+target.pop*MILITARY_RULES.civilResistance);
 const seed=Array.from({length:100},(_,i)=>i+1).find(n=>uniform(n,turn,'navalBattle',target.id)>=p);
 if(!seed)throw Error('no deterministic rejection fixture');
 state.seed=seed;state.turn=turn;state.naval.voyage={target:target.id,troops,departure:8,arrival:turn};
 stepIslandInvasion(state);
 return {conquered:state.naval.lastBattle.conquered,owner:target.ownerId,next:state.naval.nextDeparture};
})()`);
assert.equal(outcome.conquered,false);
assert.equal(outcome.owner,'civilization.0');
assert.equal(outcome.next,16);
assert.equal(evaluate('state.naval.lastBattle.visualId'),'event.navalLandingRepelled');
assert.equal(evaluate('state.naval.lastBattle.combatVisualId'),'event.navalBattle');
console.log('Invasión marítima: inicio propio, semilla reproducible, travesía, conquista, neblina, bloqueo, avance interior y rechazo.');

const profileChecks=evaluate(`(()=>{
 const domains=['islandHazard.flood','islandHazard.drought','offshoreAggression'];
 const data=Object.fromEntries(domains.map(id=>{
  const samples=Array.from({length:10000},(_,seed)=>gaussianSeedProfile(seed,id));
  const mean=samples.reduce((a,b)=>a+b,0)/samples.length;
  return [id,{mean,zeros:samples.filter(x=>x===0).length,ones:samples.filter(x=>x===1).length,
   regular:samples.filter(x=>x>=.27&&x<=.73).length}];
 }));
 const same=gaussianSeedProfile(45,domains[0])===gaussianSeedProfile(45,domains[0]);
 const base=.2;
 const risks={};
 for(const id of ['flood','drought']){
  let hazard=state.naval.hazards[id];
  hazard.profile=1;hazard.firstEligibleTurn=null;state.eventState.current=[];
  const blocked=islandHazardProbability(state,id,11,0);
  const first=islandHazardProbability(state,id,12,base);
  state.eventState.current=[{id}];
  const afterTrigger=islandHazardProbability(state,id,12,base);
  state.eventState.current=[];
  const relaxed=islandHazardProbability(state,id,12+SEED_PROFILE_RULES.adjustmentCycles,base);
  hazard.profile=0;hazard.firstEligibleTurn=null;
  const zero=islandHazardProbability(state,id,13,base);
  const recovering=islandHazardProbability(state,id,14,base);
  risks[id]={blocked,first,afterTrigger,relaxed,zero,recovering};
 }
 const offshore=newWorld(45,'settlement','balanced','standard','normal',true,true,true,true,islandGeography(45),true);
 offshore.turn=NAVAL_RULES.firstDeparture;
 offshore.naval.aggression=0;offshore.naval.forces=NAVAL_RULES.forceLimit;offshore.naval.workers=NAVAL_RULES.forceLimit;
 stepIslandInvasion(offshore);
 const pacific=offshore.naval.voyage===null;
 offshore.naval.aggression=1;offshore.naval.forces=NAVAL_RULES.forceLimit;offshore.naval.workers=0;
 stepIslandInvasion(offshore);
 const waiting=offshore.naval.voyage===null;
 offshore.naval.forces=NAVAL_RULES.forceLimit;offshore.naval.workers=NAVAL_RULES.forceLimit*NAVAL_RULES.workersPerSoldier;
 stepIslandInvasion(offshore);
 return {data,same,risks,pacific,waiting,ready:offshore.naval.voyage?.departure===offshore.turn};
})()`);
for(const sample of Object.values(profileChecks.data)){
 assert(sample.mean>.48&&sample.mean<.52);
 assert(sample.zeros>50&&sample.ones>50);
 assert(sample.regular>6400&&sample.regular<7200);
}
assert(profileChecks.same&&profileChecks.pacific&&profileChecks.waiting&&profileChecks.ready);
for(const risk of Object.values(profileChecks.risks)){
 assert.equal(risk.blocked,0);
 assert.equal(risk.first,1);
 assert.equal(risk.afterTrigger,.2);
 assert.equal(risk.relaxed,.2);
 assert.equal(risk.zero,0);
 assert(risk.recovering>0&&risk.recovering<.2);
}
console.log(JSON.stringify(profileChecks));

start(45);
const communityOutcome=evaluate(`(()=>{
 const own=civilizationScope(state),cell=own.cells[own.capital];
 own.turn=MIGRATION_RULES.autoInterval;
 own.funds=100;
 own.expansion.policy='balanced';
 own.expansion.budget=0;
 cell.water=200;
 cell.food=0;
 expansionStep(own);
 const farm=own.queue.find(q=>q.origin==='auto'&&q.type==='farm');
 cell.industry=ISLAND_SPECIALIZATION_RULES.industry;
 own.turn=ISLAND_SPECIALIZATION_RULES.firstOfferCycle;
 stepIslandSpecialization(state);
 const account=civilizationAccount(own);
 return {farm:!!farm,automatic:account.orientation,choices:account.specializationOffer.cards.length,
  industry:account.specializationOffer.cards.some(card=>card.branch==='industrial.manufacturing')};
})()`);
assert.equal(communityOutcome.farm,true);
assert.equal(communityOutcome.automatic,null);
assert.equal(communityOutcome.choices,3);
assert.equal(communityOutcome.industry,true);
assert.equal(send({type:'action',action:'chooseOrientation',id:'mutation.adaptation'}).type,'error');
console.log(JSON.stringify(communityOutcome));

const riverCheck=evaluate(`(()=>{
 // 7 → 6 → 5: advance from last cycle's snapshot, never the partially updated graph.
 const cells=[{id:0,down:-1,flow:12,discharge:12,poll:0},{id:1,down:0,flow:12,discharge:12,poll:0},
  {id:2,down:1,flow:12,discharge:12,poll:200},{id:3,down:0,flow:0,discharge:0,poll:20}];
 const states=[];
 updateIslandPollution({cells});
 states.push(cells.map(c=>c.pollutionState));
 for(let turn=0;turn<2;turn++){
  const previous=cells.map(c=>({...c})),{incoming}=pollutionTransport(previous,true);
  for(const c of cells)c.poll=previous[c.id].poll*(1-POLLUTION_RULES.decayShare-pollutionTransportFraction(previous[c.id],true))+incoming[c.id];
  updateIslandPollution({cells});
  states.push(cells.map(c=>c.pollutionState));
 }
 const s=newWorld(45,'settlement','balanced','standard','normal',true,true,true,true,islandGeography(45),true);
 s.mapType='island-1';
 const a=civilizationScope(s),c=s.cells[s.capital];
 c.pop=100;c.initialPop=100;c.food=0;c.water=0;a.funds=200;a.expansion.budget=100;
 return {states,levels:[.19,.2,.3,.4].map(islandPollutionBand),eligible:expansionCandidate(a,c,'farm').p>0};
})()`);
assert.deepEqual(Array.from(riverCheck.levels),[null,'visible','elevated','severe']);
assert.equal(riverCheck.states[0][2].riverVisualId,'pollution.river.severe');
assert.equal(riverCheck.states[0][2].regionVisualId,null);
assert.equal(riverCheck.states[1][0].riverVisualId,null);
assert.match(riverCheck.states[1][1].riverVisualId,/^pollution\.river\./);
assert.match(riverCheck.states[1][2].regionVisualId,/^pollution\.region\./);
assert.match(riverCheck.states[2][0].riverVisualId,/^pollution\.river\./);
assert.equal(riverCheck.states[2][3].riverVisualId,null);
assert.match(riverCheck.states[2][3].regionVisualId,/^pollution\.region\./);
assert.equal(riverCheck.eligible,true);
console.log('Isla: 20/30/40, salto fluvial por ciclo, exposición de región y granja automática en seco.');
