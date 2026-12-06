// LV: end status, not a victory-by-population rule. Existing termination is preserved.
// Multiple legacies are independent; unimplemented domains are explicitly pending.
const ENDING_DEFINITIONS=Object.freeze({
 extinction:{id:'extinction',status:'runtime',terminal:true,conditionId:'populationZero',visualId:null},
 legacyComplete:{id:'legacyComplete',status:'experimental',terminal:true,conditionId:'provisionalLegacy',visualId:null},
 horizon:{id:'horizon',status:'runtime',terminal:true,conditionId:'simulationHorizon',visualId:null},
 agrarianLegacy:{id:'agrarianLegacy',status:'pending',terminal:false,requires:['validatedAgrarianVictoryRule']},
 commercialLegacy:{id:'commercialLegacy',status:'pending',terminal:false,requires:['validatedCommercialVictoryRule','intercivilizationTrade']},
 imperialLegacy:{id:'imperialLegacy',status:'pending',terminal:false,requires:['validatedImperialVictoryRule']},
 settledLegacy:{id:'settledLegacy',status:'pending',terminal:false,requires:['settledDoctrine','validatedSettledVictoryRule']},
 nomadicLegacy:{id:'nomadicLegacy',status:'pending',terminal:false,requires:['mobileDoctrine','validatedNomadicVictoryRule']},
 scientificLegacy:{id:'scientificLegacy',status:'pending',terminal:false,requires:['validatedScientificVictoryRule']},
 resilientLegacy:{id:'resilientLegacy',status:'pending',terminal:false,requires:['validatedResilienceVictoryRule']},
 imperialFragmentation:{id:'imperialFragmentation',status:'pending',terminal:false,requires:['succession','territorialOwnership','government']},
 waterExhaustion:{id:'waterExhaustion',status:'pending',terminal:false,requires:['validatedWaterLegacyRule']},
 tradeCrisis:{id:'tradeCrisis',status:'pending',terminal:false,requires:['validatedTradeLegacyRule']},
 unappliedKnowledge:{id:'unappliedKnowledge',status:'pending',terminal:false,requires:['validatedKnowledgeApplicationRule']},
 stagnation:{id:'stagnation',status:'pending',terminal:false,requires:['validatedStagnationRule']}
});
function endingStatus(s){
 const p=populationTotal(s),id=s.completedGame?'legacyComplete':p===0?'extinction':s.turn>=MAX?'horizon':null;
 return {id,ended:id!==null,outcome:id==='legacyComplete'?'won':id==='extinction'?'lost':id==='horizon'?'timeout':'playing'};
}

// LXVII: historical evidence, not yet validated victory conditions. Keep the old trial IDs.
const LEGACY_RULES=Object.freeze({tradeShare:.1,deterioration:.35,trialDuration:5});
const LEGACY_TRIALS=Object.freeze({conquestTrial:{id:'conquestTrial',name:'Conquista militar',domain:'territory',status:'experimental',duration:1},industrialTrial:{id:'industrialTrial',name:'Producción industrial',domain:'industry',status:'experimental',duration:1},nomadicTrial:{id:'nomadicTrial',name:'Traslado nómada',domain:'migration',status:'experimental',duration:1},foreignTradeTrial:{id:'foreignTradeTrial',domain:'foreignTrade',status:'experimental',duration:LEGACY_RULES.trialDuration},agrarianTrial:{id:'agrarianTrial',domain:'agriculture',status:'experimental',duration:LEGACY_RULES.trialDuration},tradeTrial:{id:'tradeTrial',domain:'internalTrade',status:'experimental',duration:LEGACY_RULES.trialDuration},imperialTrial:{id:'imperialTrial',domain:'territory',status:'experimental',duration:1}});
function legacyEconomicObservation(s,trades=s.trades,preDemography=false){
 const out={};for(const id of Object.keys(s.civilizations)){
 const own=s.cells.filter(c=>c.ownerId===id),need=own.reduce((n,c)=>n+(preDemography?demand(c,'food'):(c.diagnostic?.foodNeed??0)),0),output=own.reduce((n,c)=>n+(c.production??0),0),imports=trades.filter(t=>t.resource==='food'&&s.cells[t.to].ownerId===id&&s.cells[t.from].ownerId===id).reduce((n,t)=>n+t.amount,0),built=own.some(c=>c.pop>0&&c.structures?.some(x=>x.typeId==='farm'&&x.status==='operational'&&x.laborCycle===s.turn&&x.laborAssigned>0&&x.condition>0)&&c.farm>0&&c.production>0&&c.water>0&&c.condition>0&&damagedLaborCoverage(c,'farm')>0);
 const foreign=trades.filter(t=>t.foreign&&(t.exporter===id||t.importer===id)).reduce((n,t)=>n+t.amount,0);out[id]={turn:s.turn,goodsProduced:own.reduce((n,c)=>n+(c.goodsProduced??0),0),industrialThroughput:own.reduce((n,c)=>n+(c.materials?.throughput??0),0),foreignTransferred:foreign,foodRatio:need>0?output/need:null,tradeRatio:need>0?imports/need:null,foodNeed:need,foodOutput:output,foodTransferred:imports,built,agrarianTrial:need>0&&output>=need&&built,tradeTrial:need>0&&imports>=need*LEGACY_RULES.tradeShare};
 }return out;
}
function legacyObservation(s,id,economy=null){
 const own=s.cells.filter(c=>c.ownerId===id),residents=own.reduce((n,c)=>n+c.pop,0),a=s.civilizations[id],condition=residents?own.reduce((n,c)=>n+c.condition*c.pop,0)/residents:null;
 const distances=a.capital===null?null:paths(s,a.capital).d,disconnected=own.filter(c=>c.pop>0&&(!distances||!Number.isFinite(distances[c.id]))).reduce((n,c)=>n+c.pop,0);
 const conquered=(s.territoryLog??[]).filter(r=>r.to===id&&r.reason==='conquest');
 return {turn:s.turn,metrics:{residents,territory:own.length,territoryShare:own.length/s.cells.length,condition,knowledge:Object.keys(a.tech).length,funds:a.funds,foodRatio:economy?.foodRatio??null,tradeRatio:economy?.tradeRatio??null,conquests:conquered.length,disconnectedResidents:disconnected},economy,goals:{...(s.completeMode?{conquestTrial:s.military.log.some(x=>x.eventId==='battle'&&x.ownerId===id&&x.conquered),foreignTradeTrial:(economy?.foreignTransferred??0)>0,industrialTrial:(economy?.goodsProduced??0)>0,nomadicTrial:(s.migration.voluntaryArrivals??[]).some(g=>g.ownerId===id&&g.arrived>0)}:{}),agrarianTrial:!!economy?.agrarianTrial,tradeTrial:!!economy?.tradeTrial,imperialTrial:own.length===s.cells.length&&residents>0&&conquered.length>0&&s.cells.filter(c=>s.legacies[id].initialRegions.includes(c.id)===false).every(c=>conquered.some(r=>r.id===c.id))},states:{...(s.completeMode?{borderClosed:s.closedBorders.includes(id),fragmented:s.politics.log.some(x=>x.eventId==='secession'&&x.from===id)}:{}),government:governmentStatus(s,id).status,deteriorated:condition!==null&&condition<LEGACY_RULES.deterioration,disconnected:disconnected>0,worldExtinct:populationTotal(s)===0}};
}
function initializeLegacies(s){s.legacies=Object.fromEntries(Object.keys(s.civilizations).map(id=>[id,{initialRegions:s.cells.filter(c=>c.ownerId===id).map(c=>c.id),achieved:{},peaks:{},streaks:{},lastTurn:-1,current:null}]));recordLegacies(s,null);}
function recordLegacies(s,economic){
 if(!s.legacies)return;
 for(const [id,r] of Object.entries(s.legacies)){
 const o=legacyObservation(s,id,economic?.[id]??null);
 if(r.lastTurn!==s.turn){
 for(const [key,yes] of Object.entries(o.goals)){r.streaks[key]=yes?(r.lastTurn===s.turn-1?(r.streaks[key]??0):0)+1:0;if(yes&&r.streaks[key]>=LEGACY_TRIALS[key].duration&&!Object.hasOwn(r.achieved,key))r.achieved[key]={turn:s.turn,evidence:clone(o)};}
 r.lastTurn=s.turn;
 }
 for(const [key,val] of Object.entries(o.metrics))if(Number.isFinite(val))r.peaks[key]=Math.max(r.peaks[key]??val,val);
 r.current=o;
 }
}
function civilizationEnding(s,id){const r=s.legacies[id],world=endingStatus(s),government=governmentStatus(s,id).status,qualifying=['agrarianTrial','foreignTradeTrial','imperialTrial','industrialTrial','nomadicTrial','conquestTrial'].filter(k=>Object.hasOwn(r.achieved,k));return {id,world,government,achieved:clone(r.achieved),peaks:clone(r.peaks),current:clone(r.current),victoryValidated:false,...(s.completeMode?{provisionalVictory:qualifying.length>0,qualifying,canFinish:qualifying.length>0&&government==='active'&&!world.ended,subfinals:Object.entries({...r.current?.states,borderClosed:s.closedBorders.includes(id)}).filter(([k,v])=>['deteriorated','disconnected','borderClosed','fragmented'].includes(k)&&v===true).map(([k])=>k)}:{}),canGovern:government==='active'&&!world.ended};}
function continueGovernment(s,id){if(!s.legacies||endingStatus(s).ended||!Object.hasOwn(s.civilizations,id)||id===s.controlledOwnerId||governmentStatus(s,s.controlledOwnerId).status==='active'||governmentStatus(s,id).status!=='active')throw Error('Continuación no disponible');const from=s.controlledOwnerId;s.controlledOwnerId=id;for(const a of Object.values(s.civilizations))a.human=a.id===id;s.orders.push({turn:s.turn+1,type:'continueGovernment',id,ownerId:id,from,cost:0});}

// A provisional victory records achievement without automatically stopping history.
function finishGame(s){if(!s.completeMode||endingStatus(s).ended||!civilizationEnding(s,s.controlledOwnerId).canFinish)throw Error('No hay legado suficiente para cerrar partida');const id=s.controlledOwnerId;s.completedGame={ownerId:id,turn:s.turn,qualifying:civilizationEnding(s,id).qualifying,subfinals:civilizationEnding(s,id).subfinals};s.orders.push({turn:s.turn,type:'finishGame',id,ownerId:id,cost:0});}
