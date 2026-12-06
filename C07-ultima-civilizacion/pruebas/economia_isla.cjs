'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');

const source=readFileSync(join(__dirname,'../dist/worker.js'),'utf8');
let response;
const context=vm.createContext({self:{postMessage(value){response=structuredClone(value);}}});
const evaluate=code=>vm.runInContext(code,context);
evaluate(source);
function send(message){
 response=null;
 context.self.onmessage({data:message});
 assert(response,'worker response');
 return response;
}
function success(message,type='state'){
 const result=send(message);
 assert.equal(result.type,type,result.error);
 return result.view??result.data;
}
function reject(message,reason){
 const before=evaluate('JSON.stringify(state)');
 const result=send(message);
 assert.equal(result.type,'error');
 assert.match(result.error,reason);
 assert.equal(evaluate('JSON.stringify(state)'),before,'rejected commands leave no side effects');
}
function start(island=true){
 return success({type:'init',seed:42,settlementMode:true,completeMode:true,difficulty:'normal',
  ...(island?{mapType:'island-1'}:{})});
}
const build=(action,id,payment)=>({type:'action',action,id,payment});
const setFunds=amount=>evaluate(`civilizationAccount(state).funds=${amount}`);

for(const type of ['farm','industry']){
 const game=start();
 const {id}=game.cells.find(c=>c.quotes[type].foodSpendable>=c.quotes[type].foodCost);
 const quote=game.cells[id].quotes[type];
 setFunds(0);
 reject(build(type,id,'funds'),/Fondos insuficientes/);
 const paid=success(build(type,id,'food'));
 assert.equal(paid.funds,0);
 assert.equal(paid.foodStock,game.foodStock-quote.foodCost);
 for(const {regionId} of paid.recentOrders.at(-1).foodSources)
  assert(paid.cells[regionId].food>=evaluate(`need(state.cells[${regionId}])`));
 const order=paid.recentOrders.at(-1);
 assert.equal(order.payment,'food');
 assert.equal(order.cost,quote.foodCost);
 assert.equal(paid.queue.at(-1).identityId,order.identityId);
 assert.equal(paid.cells[id].structures.find(e=>e.id===order.entityId).status,'building');
 assert.equal(paid.cells[id][type],game.cells[id][type]);
 reject(build(type,id,'food'),/Límite/);
 for(let i=0;i<quote.time;i++)success({type:'tick'});
 const after=success({type:'export'},'export');
 assert.equal(after.history.at(-1).cells[id].structures.find(e=>e.id===order.entityId).status,'operational');

 start();
 setFunds(60);
 evaluate(`state.cells[${id}].food=0`);
 const funds=success(build(type,id,'funds'));
 assert.equal(funds.funds,60-quote.cost);
 assert.equal(funds.cells[id].food,0);
 assert.equal(funds.recentOrders.at(-1).payment,'funds');
}

const {id}=start().cells[0];
evaluate(`for(const c of state.cells)c.food=need(c);state.cells[${id}].food=need(state.cells[${id}])+islandFoodPrice('farm',project(state,'farm',${id}).cost)-1`);
reject(build('farm',id,'food'),/después de apartar las raciones/);
evaluate(`state.cells[${id}].food+=1`);
const exact=success(build('farm',id,'food'));
assert.equal(exact.cells[id].food,evaluate(`need(state.cells[${id}])`));
reject(build('housing',id,'food'),/requiere Fondos/);
reject(build('repair',id,'food'),/pago habitual/);
reject(build('industry',id,'goods'),/Forma de pago/);
start(false);
reject(build('farm',id,'food'),/requiere Fondos/);

start();
const before=evaluate('JSON.stringify(state)');
success({type:'forecast',action:'farm',id, payment:'food'},'forecast');
assert.equal(evaluate('JSON.stringify(state)'),before);
evaluate(`state.cells[${id}].food=0`);
setFunds(0);
reject(build('relief',id),/Fondos insuficientes/);
setFunds(60);
const rations=success(build('relief',id));
assert.equal(rations.funds,60-rations.cells[id].ration.cost);
assert.equal(rations.cells[id].food,rations.recentOrders.at(-1).amount);
assert.equal(rations.events[0].identityId,'presentation.economy.emergencyRations');
reject(build('relief',id),/este ciclo/);
const newCycle=success({type:'tick'});
assert.equal(newCycle.turn,1);
assert.notEqual(newCycle.cells[id].ration.reason,'Ya se enviaron raciones a esta región en este ciclo');
evaluate(`state.cells[${id}].food=need(state.cells[${id}])`);
reject(build('relief',id),/ya tiene reservada/);
evaluate(`transferTerritory(state,${id},'civilization.1','secession')`);
reject(build('relief',id),/fuera de territorio/);
reject(build('industry',id,'food'),/fuera de territorio/);

const science=start();
assert.equal(science.mutationChancePerDiscovery,.005);
assert.equal(science.specializationProgress.length,5);
for(const item of science.specializationProgress)
 assert.equal(Object.keys(science.orientations[item.id].suborientations).length,2);
const cards=require('./motor.cjs').registrySnapshot().identityCards;
for(const type of ['farm','industry'])
 for(const payment of ['funds','food'])
  assert(cards['presentation.construction.'+type+'.'+payment]);
assert(cards['presentation.economy.emergencyRations']);
const decision=()=>evaluate('civilizationAccount(state).specializationOffer');
start();
reject({type:'action',action:'chooseOrientation',id:'industrial.manufacturing'},/tres cartas/);
const firstCycle=evaluate('ISLAND_SPECIALIZATION_RULES.firstOfferCycle');
for(let i=1;i<firstCycle;i++)success({type:'tick'});
assert.equal(decision(),undefined);
const milestone=success({type:'tick'});
const offered=milestone.civilizations[0].specializationOffer;
assert.equal(offered.turn,firstCycle);
assert.equal(new Set(offered.cards.map(c=>c.id)).size,3);
assert(cards[offered.identityId]);
const fixedOffer=JSON.stringify(offered);
success({type:'tick'});
assert.equal(JSON.stringify(decision()),fixedOffer,'offer is stable while deferred');
assert.equal(evaluate('civilizationAccount(state).orientation'),null);
const allowed=offered.cards[0];
assert(cards[allowed.identityId]);
const foreign=evaluate(`Object.values(ORIENTATIONS).filter(o=>o.id!=='mutation').flatMap(o=>Object.values(o.suborientations)).find(b=>!${JSON.stringify(offered.cards.map(c=>c.branch))}.includes(b.id)).id`);
reject({type:'action',action:'chooseOrientation',id:foreign},/tres cartas/);
const chosen=success({type:'action',action:'chooseOrientation',id:allowed.branch});
assert.equal(chosen.civilizations[0].orientation.suborientationId,allowed.branch);
assert.equal(chosen.civilizations[0].specializationOffer,undefined);
reject({type:'action',action:'chooseOrientation',id:allowed.branch},/tres cartas/);

start();
evaluate(`{
 const account=civilizationAccount(state);
 account.specializationOffer={cards:[{branch:'agricultural.intensive'}]};
 action(state,'chooseOrientation','agricultural.intensive');
 account.tech.irrigation=true;
 account.mutationUnlocked=true;
}`);
assert.equal(evaluate("civilizationAccount(state).orientation.suborientationId"),'agricultural.intensive');
assert.equal(evaluate("orientationFactor(state,'farmOutput')"),1.25);
assert.equal(evaluate("orientationFactor(state,'construction.farm')"),.85);
assert.equal(evaluate("techValue(state,'irrigation',1)*orientationFactor(state,'farmOutput')"),1.8125);
assert(cards['presentation.specialization.synergy.agricultural.intensive']);

function setupMastery(){
 start();
 evaluate(`{
  const account=civilizationAccount(state);
  account.specializationOffer={cards:[{branch:'agricultural.intensive'}]};
  action(state,'chooseOrientation','agricultural.intensive');
  state.cells[0].farm=ISLAND_SPECIALIZATION_RULES.agriculture;
  state.turn=ISLAND_SPECIALIZATION_RULES.masteryCycle-1;
 }`);
}
setupMastery();
reject({type:'action',action:'chooseMastery',id:'deepen'},/dos cartas avanzadas/);
evaluate(`{
 const account=civilizationAccount(state);
 account.tech.irrigation=true;
 stepIslandSpecialization(state);
}`);
assert.equal(evaluate('civilizationAccount(state).masteryOffer'),undefined,'before cycle 100');
evaluate(`{
 const account=civilizationAccount(state);
 delete account.tech.irrigation;
 state.turn++;
 stepIslandSpecialization(state);
}`);
assert.equal(evaluate('civilizationAccount(state).masteryOffer'),undefined,'technology required');
evaluate('civilizationAccount(state).tech.irrigation=true;stepIslandSpecialization(state)');
const advanced=evaluate('civilizationAccount(state).masteryOffer');
assert.deepEqual(Array.from(advanced.cards,c=>c.id),['deepen','combine']);
assert.equal(advanced.cards[0].factor,1.375);
assert(cards[advanced.identityId]);
for(const c of advanced.cards)assert(cards[c.identityId],'identity for each advanced path');
reject({type:'action',action:'chooseMastery',id:'war.recruitment'},/dos cartas avanzadas/);

const snapshot=evaluate('JSON.stringify(state)');
for(const [option,farmFactor,filterFactor] of [['deepen',1.375,1],['combine',1.25,.8]]){
 evaluate(`state=JSON.parse(${JSON.stringify(snapshot)})`);
 const advancedView=success({type:'action',action:'chooseMastery',id:option});
 assert.equal(advancedView.civilizations[0].orientation.suborientationId,'agricultural.intensive');
 assert.equal(advancedView.civilizations[0].mastery.id,option);
 assert.equal(advancedView.civilizations[0].masteryOffer,undefined);
 assert.equal(advancedView.recentOrders.at(-1).consequenceId,'masteryActivated');
 assert.equal(evaluate("orientationFactor(state,'farmOutput')"),farmFactor);
 assert.equal(evaluate("orientationFactor(state,'construction.filter')"),filterFactor);
 reject({type:'action',action:'chooseMastery',id:option},/dos cartas avanzadas/);
}

start();
evaluate(`{
 const account=civilizationAccount(state),rules=ISLAND_SPECIALIZATION_RULES;
 account.specializationOffer={cards:[{branch:'war.supply'}]};
 action(state,'chooseOrientation','war.supply');
 state.turn=rules.masteryCycle;
 const forts=ownedCells(state).slice(0,rules.garrisonRegions);
 const requirements=forts.map(cell=>{
  cell.soldiers=rules.garrisonSoldiers;
  return {regionId:cell.id,ownerId:account.id,required:1,consumed:1};
 });
 state.military.supply=requirements;
 for(let n=1;n<rules.garrisonCycles;n++){stepIslandSpecialization(state);state.turn++;}
 if(account.masteryOffer)throw Error('defense unlocked too early');
 state.turn++;
 stepIslandSpecialization(state);
 if(account.defenseStreak!==1)throw Error('a missing cycle must interrupt the streak');
 for(let n=1;n<rules.garrisonCycles;n++){state.turn++;stepIslandSpecialization(state);}
 if(!account.masteryOffer||!account.defenseReady)throw Error('sustained defense did not unlock mastery');
}`);

console.log('Economía Isla: ambos pagos y recuperación, reserva exacta, raciones condicionadas, atomicidad, propiedad, previsión y tarjetas.');
