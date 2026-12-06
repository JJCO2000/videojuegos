function project(s,type,id,tier='small',automatic=false){const b=B[type];if(!b)throw Error('Proyecto desconocido');const c=s.cells[id],e=s.edges.find(e=>e.id===id);const multiplier=type==='road'?(e?e.cost:1):constructionTerrainMultiplier(c?.h||0);const units=s.entityMode&&type!=='road'?structurePrototype(type,tier).units:1;const baseCost=orientedConstructionCost(constructionCost(b.cost,multiplier,units),orientationFactor(s,'construction.'+type));const cost=automatic?automaticConstructionCost(baseCost,regionalSameTypeCount(c,type)):baseCost;
 const foodCost=s.mapType==='island-1'&&!automatic?islandFoodPrice(type,cost):null;
 return {cost,time:constructionDuration(b.time,type,multiplier,units),...(foodCost!==null?{foodCost,foodSpendable:ownedCells(s).reduce((total,cell)=>total+islandFoodSpendable(cell),0)}:{})};}
function validateOrder(s,type,id,tier='small',automatic=false,payment='funds'){s=civilizationScope(s);if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');if(!B[type])throw Error('Proyecto desconocido');let c=s.cells[id],e=s.edges.find(e=>e.id===id);if(type==='road'?!canGovernEdge(s,e):!canGovernRegion(s,id))throw Error('Proyecto fuera de territorio');if(type==='road'){if(!e||e.active||s.queue.some(q=>q.type==='road'&&q.id===id))throw Error('Carretera no disponible')}else if(s.entityMode){checkStructure(s,type,id,tier);}else{if(!c||c.pop===0||c[type]>=STRUCTURE_LIMITS.legacyMaxUnitsPerType||s.queue.some(q=>q.type===type&&q.id===id))throw Error('Proyecto no disponible')};const b={...B[type],...project(s,type,id,tier,automatic)};if(payment==='food'){
  if(b.foodCost===undefined)throw Error('Esta obra requiere Fondos');
  if(b.foodSpendable<b.foodCost)throw Error('Alimento insuficiente después de apartar las raciones del próximo ciclo');
 }else if(payment!=='funds')throw Error('Forma de pago no válida');
 else if(s.funds<b.cost)throw Error('Fondos insuficientes');if(automatic&&(!s.expansion||s.expansion.policy==='off'||s.expansion.budget<b.cost||s.funds-b.cost<EXPANSION_RULES.reserveFunds))throw Error('Presupuesto automático insuficiente');return b;}
function spendConstructionFood(s,target,amount){
 const sources=[];
 let remaining=amount;
 const donors=[target,...ownedCells(s).filter(cell=>cell.id!==target.id)];
 for(const cell of donors){
  const withdrawn=Math.min(remaining,islandFoodSpendable(cell));
  if(withdrawn<=0)continue;
  cell.food-=withdrawn;
  remaining-=withdrawn;
  sources.push({regionId:cell.id,amount:withdrawn});
  if(remaining<=0)break;
 }
 return sources;
}
function order(s,type,id,tier='small',auto=null,payment='funds'){
 s=civilizationScope(s);
 const b=validateOrder(s,type,id,tier,!!auto,payment),c=s.cells[id];
 const amount=payment==='food'?b.foodCost:b.cost;
 const paymentRecord=b.foodCost===undefined?{}:{payment,identityId:'presentation.construction.'+type+'.'+payment};
 const foodSources=payment==='food'?spendConstructionFood(s,c,amount):null;
 if(!foodSources)s.funds=round(s.funds-amount);
 if(auto)s.expansion.budget-=amount;
 s.spent=1;
 const entityId=s.entityMode&&type!=='road'?reserveStructure(s,c,type,tier,{...b,cost:amount,...paymentRecord}):null;
 s.queue.push({type,id,left:b.time,total:b.time,...(s.civilizations?{ownerId:s.actorId}:{}),...(auto?{origin:'auto',eventId:auto.eventId}:{}),...(entityId?{entityId,sizeTier:tier}:{}),...paymentRecord});
 s.orders.push({turn:s.turn+1,type,id,cost:amount,...(s.civilizations?{ownerId:s.actorId}:{}),...(auto?{origin:'auto',...auto}:{}),...(entityId?{entityId,sizeTier:tier}:{}),...paymentRecord,...(foodSources?{foodSources}:{})});
 s.events.unshift({text:`${b.name}: obra iniciada (${b.time} ciclos).`,kind:'build',...(paymentRecord.identityId?{id,ownerId:s.actorId,...paymentRecord,visualId:'construction.'+type+'.'+payment}:{})});
 return s;
}
function close(s,id){if(s.turn>=MAX||s.cells.every(c=>c.pop===0))throw Error('Partida terminada');if(!s.cells[id]?.industry)throw Error('No disponible');const entityId=s.entityMode?retireIndustry(s,s.cells[id]):null;if(!s.entityMode)s.cells[id].industry--;s.spent=1;s.orders.push({turn:s.turn+1,type:"close",id,cost:0,...(entityId?{entityId}:{})});s.events.unshift({text:`Industria cerrada en ${label(s.cells[id])}.`,kind:'build'})}
