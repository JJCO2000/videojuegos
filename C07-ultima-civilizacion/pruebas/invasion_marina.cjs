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
