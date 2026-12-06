function socialInit(s){s.tech={};s.science=0;s.research=null;s.displaced=0;s.moved=0;s.conflicts=0;s.weatherFactor=1;s.alerts=[];s.socialEvents=[];for(const c of s.cells){c.unrest=0;c.conflict=false;c.lastMoved=0;c.condition=1;c.waste=0;c.flood=0;c.diagnostic=null;}s.eventLog=[];s.offers=[];drawResearch(s);return s}
function society(s,previous){let changes=Array(s.cells.length).fill(0),ev=[];const prior=s.cells.map(c=>({unrest:c.unrest,pop:c.pop,capacity:c.capacity,scarcity:c.scarcity}));for(const c of s.cells){let adj=neighbors(c.id,s.geography);let contagion=adj.reduce((a,j)=>a+prior[j].unrest,0)/Math.max(1,adj.length);let loss=Math.max(0,previous[c.id]-c.pop)/Math.max(1,previous[c.id]);let crowd=Math.max(0,1-(c.reserveHousing+c.housing*STRUCTURE_TYPES.housing.capacity.residents)/Math.max(1,c.pop));c.unrest=socialUnrest(c.pop,c.unrest,c.scarcity,loss,contagion,crowd);let was=c.conflict;c.conflict=c.pop>0&&c.unrest>=RULES.unrestThreshold;if(c.conflict&&!was){s.conflicts++;ev.push({kind:'conflict',id:c.id,text:label(c)+': conflicto civil; producción comprometida.'})}if(!c.conflict&&was)ev.push({kind:'recovery',id:c.id,text:label(c)+': termina el conflicto civil.'});c.lastMoved=0}
 if(s.migration){migrationStep(s,previous,ev);s.socialEvents=ev;s.events=[...ev,...s.events];return;}
 // All proposals read the same post-demography snapshot; remaining capacity reserved once.
 const free=s.cells.map(c=>Math.max(0,Math.floor(Math.min(c.reserveHousing+c.housing*STRUCTURE_TYPES.housing.capacity.residents,c.capacity)-c.pop)));const base=s.cells.map(c=>c.pop);for(const c of s.cells){if(!base[c.id])continue;let pressure=Math.max(c.unrest,c.scarcity,base[c.id]<c.initialPop*SOCIETY_RULES.flightPopulationThreshold?SOCIETY_RULES.flightCollapsePressure:0);if(pressure<RULES.flightThreshold)continue;let budget=Math.min(base[c.id],Math.floor(base[c.id]*RULES.flightRate*pressure));if(!budget)continue;let dest=neighbors(c.id,s.geography).filter(j=>free[j]>0&&s.cells[j].unrest<c.unrest+SOCIETY_RULES.flightUnrestTolerance&&s.cells[j].scarcity<c.scarcity+SOCIETY_RULES.flightScarcityTolerance).sort((a,b)=>{const score=j=>free[j]*(1-s.cells[j].unrest)*(1-s.cells[j].scarcity)/(1+Math.abs(c.h-s.cells[j].h)/SOCIETY_RULES.flightSlopeDivisor);return score(b)-score(a)||a-b})[0];if(dest===undefined){if(s.turn>SOCIETY_RULES.exitAfterCycle&&(s.geographyConfiguration?s.geographyConfiguration.outlets.includes(c.id):c.y===N-1)&&pressure>SOCIETY_RULES.exitPressure){let n=Math.max(1,Math.floor(budget/SOCIETY_RULES.exitBudgetDivisor));changes[c.id]-=n;s.displaced+=n;ev.push({kind:"migration",id:c.id,amount:n,text:`${n} habitantes abandonaron el mapa desde ${label(c)}.`});}continue;}let n=Math.min(budget,free[dest]);free[dest]-=n;changes[c.id]-=n;changes[dest]+=n;s.moved+=n;ev.push({kind:'migration',id:c.id,to:dest,amount:n,text:`${n} habitantes huyeron de ${label(c)} a ${label(s.cells[dest])}.`})}for(const c of s.cells){c.pop+=changes[c.id];c.lastMoved=changes[c.id];c.lastDelta=c.pop-previous[c.id];if(c.pop===0){c.bCarry=0;c.dCarry=0;}}s.socialEvents=ev;s.events=[...ev,...s.events];}
function emergencyRationQuote(s,c){
 const cost=RULES.reliefCost;
 if(!c?.pop||!canGovernRegion(s,c.id))return {cost,amount:0,reason:'Requiere una región propia con habitantes'};
 const used=s.orders.some(o=>o.type==='relief'&&o.id===c.id&&o.turn===s.turn+1);
 const capacity=techValue(s,'storage',DEMOGRAPHY.foodStockLimit,c.ownerId);
 const amount=Math.max(0,Math.min(SOCIETY_RULES.reliefFood,need(c)-c.food,capacity-c.food));
 const reason=used?'Ya se enviaron raciones a esta región en este ciclo':
  !amount?'La región ya tiene reservada su ración o su almacén está lleno':
  s.funds<cost?'Fondos insuficientes':null;
 return {cost,amount,reason};
}

function relief(s,id){
 const c=s.cells[id];
 if(s.mapType==='island-1'){
  const {cost,amount,reason}=emergencyRationQuote(s,c);
  if(reason)throw Error(reason);
  const identityId='presentation.economy.emergencyRations';
  const visualId='economy.emergencyRations';
  s.funds=round(s.funds-cost);
  c.food+=amount;
  c.unrest=Math.max(0,c.unrest-RULES.reliefEffect);
  s.orders.push({turn:s.turn+1,type:'relief',id,cost,amount,payment:'funds',identityId});
  s.events.unshift({kind:'relief',id,ownerId:s.actorId,amount,identityId,visualId,
   text:`${label(c)} recibió ${round(amount)} de Alimento en raciones de emergencia.`});
  return;
 }
if(!c?.pop||s.funds<RULES.reliefCost)throw Error('Auxilio no disponible: requiere habitantes y fondos');s.funds=round(s.funds-RULES.reliefCost);c.food=Math.max(c.food,Math.min(techValue(s,'storage',DEMOGRAPHY.foodStockLimit,c.ownerId),c.food+SOCIETY_RULES.reliefFood));c.unrest=Math.max(0,c.unrest-RULES.reliefEffect);s.orders.push({turn:s.turn+1,type:'relief',id,cost:RULES.reliefCost});}
