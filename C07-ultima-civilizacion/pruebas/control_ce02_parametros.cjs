'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const compiled=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
// Historical substitutions address executable coefficients, not quoted source
// anchors in the CE03 metadata. Restore the exact original metadata before VM evaluation.
const identitySource=fs.readFileSync(path.join(__dirname,'../src/datos/identidades.js'),'utf8'),slot='/* CE03_IDENTITY_METADATA_SLOT */';
assert.equal(compiled.split(identitySource).length,2,'identity source appears exactly once');
assert(!compiled.includes(slot));
const core=compiled.replace(identitySource,slot);
const restore=source=>{assert.equal(source.split(slot).length,2,'metadata slot preserved');return source.replace(slot,()=>identitySource);};
assert.equal(restore(core),compiled,'byte-exact metadata roundtrip');
const run=(source,context)=>vm.runInNewContext(restore(source),context);
const ck=(x,msg)=>assert(x,msg),eq=(a,b,msg)=>assert.deepEqual(a,b,msg);
function replaceOne(source,a,b){eq(source.split(a).length,2,'unique source '+a);return source.replace(a,b);}
const reverse=[["z.b.scarcity<a.scarcity+SOCIETY_RULES.flightScarcityTolerance","z.b.scarcity<a.scarcity+.15"],["z.b.unrest<a.unrest+SOCIETY_RULES.flightUnrestTolerance","z.b.unrest<a.unrest+.12"],["a.pop<a.initialPop*SOCIETY_RULES.flightPopulationThreshold?SOCIETY_RULES.flightCollapsePressure:0","a.pop<a.initialPop*.22?.65:0"],["s.cells[j].scarcity<c.scarcity+SOCIETY_RULES.flightScarcityTolerance","s.cells[j].scarcity<c.scarcity+.15"],["s.cells[j].unrest<c.unrest+SOCIETY_RULES.flightUnrestTolerance","s.cells[j].unrest<c.unrest+.12"],["base[c.id]<c.initialPop*SOCIETY_RULES.flightPopulationThreshold?SOCIETY_RULES.flightCollapsePressure:0","base[c.id]<c.initialPop*.22?.65:0"],["flightRate:.15,reliefEffect:.34,flightPopulationThreshold:.22,flightCollapsePressure:.65,flightUnrestTolerance:.12,flightScarcityTolerance:.15","flightRate:.15,reliefEffect:.34"],["(1-POLLUTION_RULES.decayShare-fraction)*prev[c.id].poll","(.9-fraction)*prev[c.id].poll"],["activeEmission*POLLUTION_RULES.wasteFromEmissionShare","activeEmission*.35"],["decayed+=POLLUTION_RULES.decayShare*c.poll","decayed+=.1*c.poll"],["wasteLeak:.18,wasteRetention:.60,decayShare:.10,transportShare:.50,wasteFromEmissionShare:.35","wasteLeak:.18,wasteRetention:.60"],["Math.min(POLLUTION_RULES.transportShare,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*POLLUTION_RULES.transportShare):POLLUTION_RULES.transportShare","Math.min(.5,(c.discharge||0)/Math.max(1,c.lakeVolume+c.discharge)*.5):.5"]];
let prior=core;for(const [a,b] of reverse)prior=replaceOne(prior,a,b);
function engine(source){return run(source+'\n({newWorld,cycle,action,view,endingStatus,pollutionTransport,pollutionFraction,stepProduction,stepWater,migrationStep,society,POLLUTION_RULES,SOCIETY_RULES})',{module:{exports:{}}});}
const current=engine(core),historical=engine(prior);
let worlds=0,cycles=0,projections=0,massChecks=0;
for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'materials'],[seed,'settlement'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
 const a=current.newWorld(...args),b=historical.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'initial state');worlds++;
 for(const s of [a,b]){s.cells[0].poll=9;s.cells[0].waste=6;s.cells[1].unrest=.7;s.cells[1].scarcity=.8;s.cells[1].pop=Math.max(1,Math.floor(s.cells[1].initialPop*.2));}
 for(let t=0;t<24;t++){if(current.endingStatus(a).ended)break;current.cycle(a);historical.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'exact same state '+args.join('/')+' '+t);cycles++;
 const m=a.mass;ck(Math.abs(m.before+m.emitted-m.removed-m.decayed-m.exported-m.after)<1e-7,'pollution conservation');massChecks++;
 if(t===0||t===23){eq(JSON.stringify(current.view(a)),JSON.stringify(historical.view(b)),'same projection');projections++;}
 }
}
const R=current.POLLUTION_RULES;ck(R.decayShare+R.transportShare<=1,'nonnegative retention');
const variants=[['decayShare:.10','decayShare:.20'],['transportShare:.50','transportShare:.25'],['wasteFromEmissionShare:.35','wasteFromEmissionShare:.70']];
const probe=e=>{const s=e.newWorld(42,'probabilistic');const c=s.cells[0];c.poll=100;c.waste=0;c.industry=1;const prev=s.cells.map(z=>({...z})),transport=e.pollutionTransport(prev);e.stepProduction(s,prev,[],transport);return {decayed:transport.decayed,moving:e.pollutionFraction({lake:false}),waste:c.waste,poll:c.poll};};
const reference=probe(current),observed=variants.map(([a,b])=>probe(engine(replaceOne(core,a,b))));
ck(reference.decayed===10&&reference.moving===.5&&reference.waste>0,'nontrivial pollution probe');
eq(observed[0].decayed,20,'canonical decay affects ledger');ck(observed[0].poll<reference.poll,'canonical decay also changes retained stock');
eq(observed[1].moving,.25,'canonical transport share affects fraction');
eq(observed[2].waste,reference.waste*2,'canonical emission waste share affects stock');
const migrationRefs=['src/sistemas/sociedad.js','src/sistemas/migracion.js'];
const commonKeys=['flightPopulationThreshold','flightCollapsePressure','flightUnrestTolerance','flightScarcityTolerance'];
for(const filename of migrationRefs){const content=fs.readFileSync(path.join(__dirname,'..',filename),'utf8');for(const key of commonKeys)ck(content.includes('SOCIETY_RULES.'+key),filename+' uses '+key);}
console.log(JSON.stringify({ce02SharedParameters:{worlds,cycles,projections,massChecks,isolatedParameterProbes:variants.length,sharedMigrationKeys:commonKeys.length,sourceFiles:migrationRefs.length,reference,observed,scope:'exact A/B under current coefficients, pollution perturbations and source migration links'}}));

// CE02 advance 4: public action, storage technology and non-destructive aid.
const reliefEngine=run(core+'\n({newWorld,action,civilizationAccount,DEMOGRAPHY,SOCIETY_RULES,RULES,TECH_EFFECTS,stepDemography})',{module:{exports:{}}});
const D=reliefEngine.DEMOGRAPHY,S=reliefEngine.SOCIETY_RULES,C=reliefEngine.RULES.reliefCost;
let reliefCases=0,compatibilityCases=0,ownerCases=0,atomicRejects=0,bugCounterexamples=0;
function aidCase(mode,seed,storage,stock,unrest,actor){
 const a=mode==='complete'?reliefEngine.newWorld(seed,'settlement','off','standard','normal',false,true,true,true):reliefEngine.newWorld(seed,mode);
 const owner=a.civilizations?(actor==='rival'?Object.keys(a.civilizations).find(id=>id!==a.controlledOwnerId):a.controlledOwnerId):undefined;
 const account=reliefEngine.civilizationAccount(a,owner),c=a.cells.find(x=>x.pop>0&&(!a.civilizations||x.ownerId===owner));ck(!!c,'populated relief region');
 account.funds=100;account.tech.storage=storage;c.food=stock;c.unrest=unrest;
 const otherFunds=a.civilizations?Object.fromEntries(Object.entries(a.civilizations).filter(([id])=>id!==owner).map(([id,v])=>[id,v.funds])):null;
 const before=JSON.stringify(a.cells.filter(x=>x.id!==c.id)),n=a.orders.length;
 reliefEngine.action(a,'relief',c.id,'small',owner);
 const cap=storage?reliefEngine.TECH_EFFECTS.storage.value:D.foodStockLimit,grant=Math.min(S.reliefFood,Math.max(0,cap-stock));
 eq(c.food,stock+grant,'aid increment and cap');ck(c.food>=stock,'aid never destroys stock');ck(c.food-stock<=S.reliefFood,'no excessive grant');
 eq(c.unrest,Math.max(0,unrest-reliefEngine.RULES.reliefEffect),'unchanged unrest effect');eq(account.funds,100-C,'one charge');eq(a.orders.length,n+1,'one order');eq(a.orders.at(-1).cost,C,'order cost');eq(JSON.stringify(a.cells.filter(x=>x.id!==c.id)),before,'other regions unchanged');
 if(a.civilizations){eq(a.orders.at(-1).ownerId,owner,'owner of aid');eq(Object.fromEntries(Object.entries(a.civilizations).filter(([id])=>id!==owner).map(([id,v])=>[id,v.funds])),otherFunds,'no cross-owner charge');ownerCases++;}
 if(!storage&&stock<=D.foodStockLimit){eq(c.food,Math.min(80,stock+18),'compatibility with legacy valid stock');compatibilityCases++;}
 if(stock>80){ck(Math.min(80,stock+18)<stock,'former expression reproduced destructive counterexample');bugCounterexamples++;}
 reliefCases++;
}
for(const mode of ['legacy','probabilistic','materials','settlement','complete'])for(const storage of [false,true])for(const stock of [0,60,79,80,81,100,119,120,121,150])for(const unrest of [0,.2,.9])aidCase(mode,42,storage,stock,unrest,'player');
for(const storage of [false,true])for(const stock of [79,80,100,120,150])aidCase('complete',43,storage,stock,.8,'rival');
for(const kind of ['funds','empty','foreign']){
 const a=reliefEngine.newWorld(42,'settlement','off','standard','normal',false,true,true,true),owner=a.controlledOwnerId,account=a.civilizations[owner];
 const c=a.cells.find(x=>x.pop>0&&(kind==='foreign'?x.ownerId!==owner:x.ownerId===owner));ck(!!c,'rejection fixture');
 if(kind==='funds')account.funds=C-1;else account.funds=100;
 if(kind==='empty')c.pop=0;
 const before=JSON.stringify(a);assert.throws(()=>reliefEngine.action(a,'relief',c.id));eq(JSON.stringify(a),before,'invalid aid atomic '+kind);atomicRejects++;
}
const changed=replaceOne(core,'foodStockLimit:80','foodStockLimit:90');
const e=run(changed+'\n({newWorld,action})',{module:{exports:{}}});const a=e.newWorld(42,'legacy'),c=a.cells.find(x=>x.pop>0);c.food=80;a.funds=100;e.action(a,'relief',c.id);eq(c.food,90,'canonical baseline cap controls aid');
console.log(JSON.stringify({ce02Relief:{reliefCases,compatibilityCases,ownerCases,atomicRejects,bugCounterexamples,isolatedCapProbes:1,scope:'public commands; baseline compatibility; preserves stocks already above post-consumption cap; no new grant mechanism'}}));

// CE02.05 advance: demand/carrying capacity share the same resource conversion.
const capacityReverse=[["c.water*DEMOGRAPHY.residentsPerEssentialUnit,c.fertility/PRODUCTION_FACTORS.fertilityDivisor*DEMOGRAPHY.residentsPerEssentialUnit","c.water*12,c.fertility/17*12",2],["DEMOGRAPHY.residentsPerEssentialUnit*b.water,DEMOGRAPHY.residentsPerEssentialUnit*b.fertility/PRODUCTION_FACTORS.fertilityDivisor","12*b.water,12*b.fertility/17",1],["DEMOGRAPHY.residentsPerEssentialUnit*c.water,DEMOGRAPHY.residentsPerEssentialUnit*Math.max(0,c.production","12*c.water,12*Math.max(0,c.production",1],["goodsStockLimit:40,residentsPerEssentialUnit:12,residentsPerGoodsUnit:45});","goodsStockLimit:40});",1],["Math.ceil(c.pop/DEMOGRAPHY.residentsPerEssentialUnit)","Math.ceil(c.pop/12)",1],["Math.ceil(c.pop/DEMOGRAPHY.residentsPerGoodsUnit)","Math.ceil(c.pop/45)",1],["c.fertility/PRODUCTION_FACTORS.fertilityDivisor","c.fertility/17",2],["flood:.65,fertilityDivisor:17});","flood:.65});",1]];
let oldCapacityCore=core;
for(const [a,b,n] of capacityReverse){eq(oldCapacityCore.split(a).length-1,n,'exact historical capacity source '+a);oldCapacityCore=oldCapacityCore.replaceAll(a,b);}
const capEngine=source=>run(source+'\n({newWorld,cycle,view,endingStatus,need,demand,legacyFoodOutput,staffedFoodOutput,DEMOGRAPHY,PRODUCTION_FACTORS})',{module:{exports:{}}});
const capNow=capEngine(core),capOld=capEngine(oldCapacityCore);
let capWorlds=0,capCycles=0,capProjections=0,demandCases=0,capacityInitialCases=0;
for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'labor'],[seed,'materials'],[seed,'settlement'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
 const a=capNow.newWorld(...args),b=capOld.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'initial capacity regression');capWorlds++;
 for(let t=0;t<24;t++){if(capNow.endingStatus(a).ended)break;capNow.cycle(a);capOld.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'capacity exact state '+args.join('/')+' '+t);capCycles++;if(t===0||t===23){eq(JSON.stringify(capNow.view(a)),JSON.stringify(capOld.view(b)),'capacity exact projection');capProjections++;}}
}
for(const pop of [0,1,11,12,13,24,44,45,46,120,1000]){eq(capNow.need({pop}),Math.ceil(pop/12),'essential demand');eq(capNow.demand({pop},'goods'),Math.ceil(pop/45),'goods demand');demandCases+=2;}
const doubleSupport=capEngine(replaceOne(core,'residentsPerEssentialUnit:12','residentsPerEssentialUnit:24'));
const doubleGoods=capEngine(replaceOne(core,'residentsPerGoodsUnit:45','residentsPerGoodsUnit:90'));
const halfFertility=capEngine(replaceOne(core,'fertilityDivisor:17','fertilityDivisor:34'));
eq(doubleSupport.need({pop:120}),5,'essential rate perturbation');eq(doubleSupport.demand({pop:120},'goods'),3,'essential rate does not affect goods');
eq(doubleGoods.demand({pop:120},'goods'),2,'goods rate perturbation');eq(doubleGoods.need({pop:120}),10,'goods rate does not affect essentials');
for(const engine of [capNow,doubleSupport,doubleGoods,halfFertility])for(const mode of ['legacy','probabilistic'])for(const seed of [42,43,44]){
 const s=engine.newWorld(seed,mode),D=engine.DEMOGRAPHY,P=engine.PRODUCTION_FACTORS;
 for(const c of s.cells){eq(c.capacity,Math.min(c.reserveHousing,c.water*D.residentsPerEssentialUnit,c.fertility/P.fertilityDivisor*D.residentsPerEssentialUnit),'initial support limits');capacityInitialCases++;}
}
const fertilityProbe=(e)=>{const c={fertility:68,farm:0};return e.legacyFoodOutput(c,{tech:{}},1,1);};
eq(fertilityProbe(capNow),4,'base fertility output');eq(fertilityProbe(halfFertility),2,'fertility parameter affects production');
console.log(JSON.stringify({ce02Capacity:{worlds:capWorlds,cycles:capCycles,projections:capProjections,demandCases,capacityInitialCases,isolatedParameters:3,scope:'exact state regression and isolated demand/initial capacity/food production links; remaining per-key and coefficient review pending'}}));

// CE02.06.01: canonical water coefficients; separate scope prevents duplicate test identifiers.
{
 const reverse=[["evaporation:.22,floodDivisor:2,qualityDischargeFactor:2.8,qualityLakeFactor:2,qualityBuffer:8,maxQualityLoss:.95,baseSupply:5,dischargeSupplyFactor:.75,lakeSupplyLimit:5,conditionSupplyFloor:.30});","evaporation:.22,floodDivisor:2});"],["discharge*WATER_FORMULAS.qualityDischargeFactor+lakeVolume*WATER_FORMULAS.qualityLakeFactor+WATER_FORMULAS.qualityBuffer),0,WATER_FORMULAS.maxQualityLoss","discharge*2.8+lakeVolume*2+8),0,.95"],["(WATER_FORMULAS.baseSupply+(c.discharge??c.flow)*WATER_FORMULAS.dischargeSupplyFactor+lakeSupplyContribution(c))","(5+(c.discharge??c.flow)*.75+lakeSupplyContribution(c))"],["Math.min(WATER_FORMULAS.lakeSupplyLimit,c.lakeVolume)","Math.min(5,c.lakeVolume)"],["(WATER_FORMULAS.conditionSupplyFloor+(1-WATER_FORMULAS.conditionSupplyFloor)*condition(c))","(.30+.70*condition(c))"]];
 let previous=core;for(const [next,old] of reverse)previous=replaceOne(previous,next,old);
 const get=source=>run(source+'\n({newWorld,cycle,view,endingStatus,waterQualityLoss,waterSupply,WATER_FORMULAS})',{module:{exports:{}}});
 const now=get(core),old=get(previous);let pairs=0,cycles=0,projections=0,qualityCases=0,supplyCases=0;
 for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'materials'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
  const a=now.newWorld(...args),b=old.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'water initial parity');pairs++;
  for(let t=0;t<24;t++){if(now.endingStatus(a).ended)break;now.cycle(a);old.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'water exact state '+args.join('/')+' '+t);cycles++;if(t===0||t===23){eq(JSON.stringify(now.view(a)),JSON.stringify(old.view(b)),'water projection parity');projections++;}}
 }
 for(const poll of [0,1,10,100,1000])for(const discharge of [0,1,10,100])for(const lake of [0,1,10,100]){
  const q=now.waterQualityLoss(poll,discharge,lake);eq(q,old.waterQualityLoss(poll,discharge,lake),'quality parity');ck(q>=0&&q<=.95,'quality bounded');qualityCases++;
  for(const condition of [0,.1,.5,1]){const c={poll,discharge,lakeVolume:lake,lake:lake>0,condition,filter:0,pop:100,initialPop:100};const w=now.waterSupply(c);eq(w,old.waterSupply(c),'water supply parity');ck(Number.isFinite(w)&&w>=0,'valid water');supplyCases++;}
 }
 const variant=(a,b)=>get(replaceOne(core,a,b));
 const c={poll:0,discharge:4,lakeVolume:10,lake:true,condition:.5,filter:0,pop:100,initialPop:100};
 const base=now.waterSupply(c);
 ck(variant('qualityDischargeFactor:2.8','qualityDischargeFactor:5.6').waterQualityLoss(10,4,0)<now.waterQualityLoss(10,4,0),'discharge dilution');
 ck(variant('qualityLakeFactor:2,qualityBuffer','qualityLakeFactor:4,qualityBuffer').waterQualityLoss(10,0,4)<now.waterQualityLoss(10,0,4),'lake dilution');
 ck(variant('qualityBuffer:8','qualityBuffer:16').waterQualityLoss(4,0,0)<now.waterQualityLoss(4,0,0),'quality buffer');
 eq(variant('maxQualityLoss:.95','maxQualityLoss:.8').waterQualityLoss(1000,0,0),.8,'loss cap');
 ck(variant('baseSupply:5,dischargeSupplyFactor','baseSupply:10,dischargeSupplyFactor').waterSupply(c)>base,'base supply');
 ck(variant('dischargeSupplyFactor:.75','dischargeSupplyFactor:1.5').waterSupply(c)>base,'discharge supply');
 ck(variant('lakeSupplyLimit:5','lakeSupplyLimit:10').waterSupply(c)>base,'lake supply');
 const floor=variant('conditionSupplyFloor:.30','conditionSupplyFloor:.50');
 ck(floor.waterSupply(c)>base,'condition floor');eq(floor.waterSupply({...c,condition:1}),now.waterSupply({...c,condition:1}),'healthy infrastructure unaffected by floor');
 console.log(JSON.stringify({ce02Water:{pairs,cycles,projections,qualityCases,supplyCases,isolatedParameters:8,scope:'exact A/B under existing coefficients; isolated sensitivity and bounded water; auxiliary/key audit remains'}}));
}

// CE02.06.01: production, trade and society coefficients. Preserve all legacy formulas.
{
 const reverse=[["const TRADE_RULES=Object.freeze({reserve:2,domesticIncomePerUnit:.35,distanceExponent:1.5,marketResidentsPerUnit:2,marketValueWeight:.4,fertilityWeight:.35,mineralWeight:.20,accessWeight:.20,stabilityWeight:.15,connectionWeight:.10,connectionValue:25,baseRouteCapacity:8});\nfunction demand(c,resource)","function demand(c,resource)",1],["TRADE_RULES.fertilityWeight*c.fertility+TRADE_RULES.mineralWeight*c.minerals+TRADE_RULES.accessWeight*c.access+TRADE_RULES.stabilityWeight*(100*(1-c.stress))+TRADE_RULES.connectionWeight*Math.min(100,connections*TRADE_RULES.connectionValue)",".35*c.fertility+.20*c.minerals+.20*c.access+.15*(100*(1-c.stress))+.10*Math.min(100,connections*25)",1],["Object.freeze({lossUnrestFactor:.10,contagionUnrestFactor:.08,crowdUnrestFactor:.12,stabilityRecoveryFactor:.05,flightSlopeDivisor:180,exitAfterCycle:20,exitPressure:.60,exitBudgetDivisor:2,unrestRate:.14","Object.freeze({unrestRate:.14",1],["+SOCIETY_RULES.lossUnrestFactor*loss+SOCIETY_RULES.contagionUnrestFactor*contagion+SOCIETY_RULES.crowdUnrestFactor*crowd-SOCIETY_RULES.stabilityRecoveryFactor*(1-scarcity)","+.10*loss+.08*contagion+.12*crowd-.05*(1-scarcity)",1],["Object.freeze({legacyWorkPopulationShare:.5,subsistenceIncomeDivisor:350,stress:.35,conflict:.45,flood:.65,fertilityDivisor:17});","Object.freeze({stress:.35,conflict:.45,flood:.65,fertilityDivisor:17});",1],["s.turn>SOCIETY_RULES.exitAfterCycle&&(s.geographyConfiguration?s.geographyConfiguration.outlets.includes(c.id):c.y===N-1)&&pressure>SOCIETY_RULES.exitPressure","s.turn>20&&(s.geographyConfiguration?s.geographyConfiguration.outlets.includes(c.id):c.y===N-1)&&pressure>.60",1],["Math.abs(c.h-s.cells[j].h)/SOCIETY_RULES.flightSlopeDivisor","Math.abs(c.h-s.cells[j].h)/180",1],["c.initialPop*PRODUCTION_FACTORS.legacyWorkPopulationShare","c.initialPop*.5",2],["techValue(s,'logistics',TRADE_RULES.baseRouteCapacity,id)","techValue(s,'logistics',8,id)",1],["c.pop/TRADE_RULES.marketResidentsPerUnit+(SETTLEMENTS","c.pop/2+(SETTLEMENTS",1],["Math.floor(budget/SOCIETY_RULES.exitBudgetDivisor)","Math.floor(budget/2)",1],["c.pop/PRODUCTION_FACTORS.subsistenceIncomeDivisor","c.pop/350",3],[" +TRADE_RULES.marketValueWeight*(c.value||0)","+.4*(c.value||0)",1],["Math.pow(1+d,TRADE_RULES.distanceExponent)","Math.pow(1+d,1.5)",1],["amount*TRADE_RULES.domesticIncomePerUnit","amount*.35",1],["stock-required-TRADE_RULES.reserve","stock-required-2",1]];
 let previous=core;for(const [next,old,n] of reverse){eq(previous.split(next).length-1,n,'historical economic/social source '+next);previous=previous.replaceAll(next,old);}
 const get=source=>run(source+'\n({newWorld,cycle,view,endingStatus,legacyProductionWork,legacyIndustryIncome,staffedIndustryIncome,materialIndustryIncome,tradeScore,tradeSurplus,tradeIncome,market,value,foreignTradeQuote,tradeRouteCapacity,socialUnrest,TRADE_RULES:typeof TRADE_RULES==="undefined"?null:TRADE_RULES,FOREIGN_TRADE,PRODUCTION_FACTORS,SOCIETY_RULES})',{module:{exports:{}}});
 const now=get(core),old=get(previous);let pairs=0,cycles=0,projections=0,economicCases=0,socialCases=0;
 for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'labor'],[seed,'materials'],[seed,'settlement'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
  const a=now.newWorld(...args),b=old.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'economic initial parity');pairs++;
  for(let t=0;t<24;t++){if(now.endingStatus(a).ended)break;now.cycle(a);old.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'economic exact state '+args.join('/')+' '+t);cycles++;if(t===0||t===23){eq(JSON.stringify(now.view(a)),JSON.stringify(old.view(b)),'economic projection parity');projections++;}}
 }
 for(const stock of [0,1,2,10,100])for(const need of [0,1,5,10]){eq(now.tradeSurplus(stock,need),old.tradeSurplus(stock,need),'reserve parity');economicCases++;}
 for(const amount of [0,.1,1,10,100]){eq(now.tradeIncome(amount),old.tradeIncome(amount),'domestic income parity');economicCases++;}
 for(const pop of [0,1,100,700])for(const scarcity of [0,.1,.5,1])for(const loss of [0,.5,1])for(const contagion of [0,.5,1])for(const crowd of [0,.5,1]){const args=[pop,.3,scarcity,loss,contagion,crowd];eq(now.socialUnrest(...args),old.socialUnrest(...args),'unrest parity');socialCases++;}
 const variant=(a,b)=>get(replaceOne(core,a,b));
 const T=now.TRADE_RULES,weights=['fertilityWeight','mineralWeight','accessWeight','stabilityWeight','connectionWeight'];
 ck(Math.abs(weights.reduce((n,k)=>n+T[k],0)-1)<1e-12,'regional value weights sum to 1');
 const domestic=variant('domesticIncomePerUnit:.35','domesticIncomePerUnit:.70');
 eq(domestic.tradeIncome(10),7,'domestic multiplier effect');eq(JSON.stringify(domestic.foreignTradeQuote(100,5,0,10,10,100)),JSON.stringify(now.foreignTradeQuote(100,5,0,10,10,100)),'domestic income does not set foreign price');
 const external=variant('FOREIGN_TRADE=Object.freeze({price:.35})','FOREIGN_TRADE=Object.freeze({price:.70})');
 eq(external.tradeIncome(10),now.tradeIncome(10),'foreign price does not set domestic income');ck(external.foreignTradeQuote(100,5,0,10,10,100).payment>now.foreignTradeQuote(100,5,0,10,10,100).payment,'foreign price affects payment');
 eq(variant('reserve:2,domesticIncome','reserve:4,domesticIncome').tradeSurplus(10,1),5,'reserve changes transferable stock');
 const c={pop:350,initialPop:700,industry:0,condition:1,stress:0,conflict:false,flood:0,value:10,fertility:50,minerals:30,access:40};
 const p=variant('subsistenceIncomeDivisor:350','subsistenceIncomeDivisor:700');
 eq(p.legacyIndustryIncome(c,1,1),.5,'legacy subsistence income');eq(p.staffedIndustryIncome(c,{subsistence:1},1,1),.5,'staffed subsistence income');eq(p.materialIndustryIncome(c,0,{subsistence:1},1,1),.5,'material subsistence income');
 ck(variant('legacyWorkPopulationShare:.5','legacyWorkPopulationShare:1').legacyProductionWork(c)<now.legacyProductionWork(c),'legacy labor sensitivity');
 for(const [key,from,to,args,relation] of [
 ['loss','lossUnrestFactor:.10','lossUnrestFactor:.20',[100,.3,0,1,0,0],1],
 ['contagion','contagionUnrestFactor:.08','contagionUnrestFactor:.16',[100,.3,0,0,1,0],1],
 ['crowd','crowdUnrestFactor:.12','crowdUnrestFactor:.24',[100,.3,0,0,0,1],1],
 ['recovery','stabilityRecoveryFactor:.05','stabilityRecoveryFactor:.10',[100,.3,0,0,0,0],-1]
 ])ck((variant(from,to).socialUnrest(...args)-now.socialUnrest(...args))*relation>0,key+' sensitivity');
 const routeWorld=now.newWorld(42,'legacy'),routeVariant=variant('baseRouteCapacity:8','baseRouteCapacity:10'),variantWorld=routeVariant.newWorld(42,'legacy');
 eq(now.tradeRouteCapacity(routeWorld,routeWorld.edges[0]),8,'base route capacity');eq(routeVariant.tradeRouteCapacity(variantWorld,variantWorld.edges[0]),10,'route capacity sensitivity');
 console.log(JSON.stringify({ce02EconomySociety:{pairs,cycles,projections,economicCases,socialCases,isolatedParameterProbes:10,scope:'exact state/projection parity; directed reserve, income, foreign price isolation, work, unrest and route capacity; other key-level perturbations pending'}}));
}

// CE02.06.01: construction, wear, science and world initialization.
{
 const reverse=[["c.flow>=WORLD_RULES.valleyFlowThreshold?'valley'","c.flow>=8?'valley'",1],["turn:0,funds:WORLD_RULES.initialFunds","turn:0,funds:110",1],["c.food=WORLD_RULES.initialFood;c.goods=WORLD_RULES.initialGoods","c.food=12;c.goods=3",1],["Math.max(1,c.depth/WORLD_RULES.lakeDepthDivisor)*WORLD_RULES.lakeInitialFill","Math.max(1,c.depth/WORLD_RULES.lakeDepthDivisor)*.65",1],["c.depth/WORLD_RULES.lakeDepthDivisor","c.depth/12",2],["c.pop*WORLD_RULES.housingMultiplier","c.pop*1.15",1],["c.biomeId==='mountain'?WORLD_RULES.mountainPopulation:WORLD_RULES.basePopulation+Math.floor(r()*WORLD_RULES.populationVariation)","c.biomeId==='mountain'?45:65+Math.floor(r()*35)",1],["return WORLD_RULES.rainBase+Math.floor(draw*WORLD_RULES.rainVariation)","return 2+Math.floor(draw*3)",1],["WORLD_RULES.coastHeight+Math.floor(draw*WORLD_RULES.coastVariation):Math.round(WORLD_RULES.inlandHeight+(N-1-y)*WORLD_RULES.inlandRowHeight+hill+(draw-.5)*WORLD_RULES.inlandVariation)","20+Math.floor(draw*85):Math.round(100+(N-1-y)*85+hill+(draw-.5)*300)",1],["return WORLD_RULES.hillAmplitude*Math.exp(-((x-hillX)**2+(y-hillY)**2)/WORLD_RULES.hillWidth)","return 180*Math.exp(-((x-hillX)**2+(y-hillY)**2)/2.4)",1],["const WORLD_RULES=Object.freeze({hillAmplitude:180,hillWidth:2.4,coastHeight:20,coastVariation:85,inlandHeight:100,inlandRowHeight:85,inlandVariation:300,rainBase:2,rainVariation:3,mountainPopulation:45,basePopulation:65,populationVariation:35,housingMultiplier:1.15,lakeDepthDivisor:12,lakeInitialFill:.65,initialFood:12,initialGoods:3,initialFunds:110,valleyFlowThreshold:8});\nfunction terrainHill(x,y,hillX,hillY)","function terrainHill(x,y,hillX,hillY)",1],["out.length<SCIENCE_RULES.offerCount","out.length<3",1],["Math.max(SCIENCE_RULES.minimumProgress,healthy/SCIENCE_RULES.healthyResidentsPerPoint)","Math.max(.2,healthy/350)",1],["scienceRate:1,minimumProgress:.2,healthyResidentsPerPoint:350,offerCount:3});","scienceRate:1});",1],["old>=INFRASTRUCTURE_RULES.criticalConditionWarning&&c.condition<INFRASTRUCTURE_RULES.criticalConditionWarning","old>=.35&&c.condition<.35",1],["condition(c)>=INFRASTRUCTURE_RULES.regionalRepairThreshold","condition(c)>=.995",1],["function staffed(c){return c.pop>0?Math.min(1,c.pop/Math.max(1,c.initialPop*PRODUCTION_FACTORS.legacyWorkPopulationShare)):0}","function staffed(c){return c.pop>0?Math.min(1,c.pop/Math.max(1,c.initialPop*.5)):0}",1],["((1-INFRASTRUCTURE_RULES.scarcityWearShare)+INFRASTRUCTURE_RULES.scarcityWearShare*(scarcity||0))","(.55+.45*(scarcity||0))",1],["turn/INFRASTRUCTURE_RULES.wearRampCycles","turn/40",1],["repairGain:.48,wearRampCycles:40,scarcityWearShare:.45,regionalRepairThreshold:.995,criticalConditionWarning:.35});","repairGain:.48});",1],["Math.abs(a-b)/CONSTRUCTION_TERRAIN_RULES.roadSlopeDivisor","Math.abs(a-b)/180",1],["multiplier>CONSTRUCTION_TERRAIN_RULES.roadDelayThreshold","multiplier>2.2",1],["Math.max(0,height-CONSTRUCTION_TERRAIN_RULES.freeHeight)/CONSTRUCTION_TERRAIN_RULES.heightDivisor","Math.max(0,height-180)/1200",1],["const CONSTRUCTION_TERRAIN_RULES=Object.freeze({freeHeight:180,heightDivisor:1200,roadDelayThreshold:2.2,roadSlopeDivisor:180});\nfunction constructionCost(baseCost,multiplier,units)","function constructionCost(baseCost,multiplier,units)",1]];
 let previous=core;for(const [next,old,n] of reverse){eq(previous.split(next).length-1,n,'historical terrain/initialization source '+next);previous=previous.replaceAll(next,old);}
 const get=source=>run(source+'\n({newWorld,cycle,view,endingStatus,constructionTerrainMultiplier,constructionDuration,roadTerrainCost,infrastructureDamage,researchProgress,terrainHill,terrainHeight,terrainRain,staffed,legacyProductionWork,drawResearch,CONSTRUCTION_TERRAIN_RULES:typeof CONSTRUCTION_TERRAIN_RULES==="undefined"?null:CONSTRUCTION_TERRAIN_RULES,WORLD_RULES:typeof WORLD_RULES==="undefined"?null:WORLD_RULES})',{module:{exports:{}}});
 const now=get(core),old=get(previous);let pairs=0,cycles=0,projections=0,formulaCases=0,initialWorlds=0;
 for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'labor'],[seed,'materials'],[seed,'settlement'],[seed,'settlement','balanced','standard','hell',true,true,true,true]]){
  const a=now.newWorld(...args),b=old.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'initial world parity');pairs++;
  for(let t=0;t<24;t++){if(now.endingStatus(a).ended)break;now.cycle(a);old.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'terrain/initialization state '+args.join('/')+' '+t);cycles++;if(t===0||t===23){eq(JSON.stringify(now.view(a)),JSON.stringify(old.view(b)),'terrain projection parity');projections++;}}
 }
 for(let seed=0;seed<64;seed++){eq(JSON.stringify(now.newWorld(seed,'legacy')),JSON.stringify(old.newWorld(seed,'legacy')),'world seed parity '+seed);initialWorlds++;}
 function check(id,args){eq(now[id](...args),old[id](...args),id+' parity');formulaCases++;}
 for(const height of [0,180,181,1000,2000]){check('constructionTerrainMultiplier',[height]);for(const b of [0,180,1000])check('roadTerrainCost',[height,b]);}
 for(const multiplier of [1,2.2,2.21,4])for(const type of ['road','farm'])for(const units of [1,2,3])check('constructionDuration',[2,type,multiplier,units]);
 for(const t of [0,1,39,40,100])for(const scarcity of [0,.5,1])for(const flood of [0,.5,1])for(const conflict of [false,true])check('infrastructureDamage',[t,scarcity,conflict,flood,1]);
 for(const healthy of [0,1,69,70,350,700,10000])check('researchProgress',[healthy]);
 for(const draw of [0,.1,.5,.99]){check('terrainRain',[draw]);for(const row of [0,1,2,3])check('terrainHeight',[row,45,draw]);}
 for(const pop of [0,1,25,50,100])check('staffed',[{pop,initialPop:100}]);
 const variant=(a,b)=>get(replaceOne(core,a,b));
 ck(variant('freeHeight:180','freeHeight:0').constructionTerrainMultiplier(180)>now.constructionTerrainMultiplier(180),'construction threshold');
 ck(variant('heightDivisor:1200','heightDivisor:600').constructionTerrainMultiplier(1000)>now.constructionTerrainMultiplier(1000),'construction slope');
 eq(variant('roadDelayThreshold:2.2','roadDelayThreshold:3').constructionDuration(2,'road',2.5,1),2,'road delay threshold');
 ck(variant('roadSlopeDivisor:180','roadSlopeDivisor:360').roadTerrainCost(0,180)<now.roadTerrainCost(0,180),'road cost slope');
 ck(variant('wearRampCycles:40','wearRampCycles:80').infrastructureDamage(40,1,false,0,1)<now.infrastructureDamage(40,1,false,0,1),'wear ramp');
 const scarcity=variant('scarcityWearShare:.45','scarcityWearShare:.20');eq(scarcity.infrastructureDamage(40,1,false,0,1),now.infrastructureDamage(40,1,false,0,1),'full scarcity unchanged');ck(scarcity.infrastructureDamage(40,0,false,0,1)>now.infrastructureDamage(40,0,false,0,1),'scarcity share complement');
 eq(variant('minimumProgress:.2','minimumProgress:.4').researchProgress(0),.4,'research floor');eq(variant('healthyResidentsPerPoint:350','healthyResidentsPerPoint:700').researchProgress(700),1,'science denominator');
 const fewer=variant('offerCount:3','offerCount:2');eq(fewer.newWorld(42,'legacy').offers.length,2,'offer count');
 const w=variant('initialFood:12,initialGoods:3,initialFunds:110','initialFood:15,initialGoods:4,initialFunds:115').newWorld(42,'legacy');eq(w.funds,115,'world funds');ck(w.cells.every(c=>c.food===15&&c.goods===4),'world stock');
 const lake=variant('lakeInitialFill:.65','lakeInitialFill:.30');let lakeCases=0;for(let seed=0;seed<64;seed++){const w=lake.newWorld(seed,'legacy');for(const c of w.cells.filter(c=>c.lake)){eq(c.lakeVolume,c.lakeCapacity*.30,'initial lake fill');lakeCases++;}}ck(lakeCases>0,'nonvacuous lakes');
 const rain=variant('rainBase:2,rainVariation:3','rainBase:4,rainVariation:3');eq(rain.terrainRain(0),4,'initial rain');
 const workforce=variant('legacyWorkPopulationShare:.5','legacyWorkPopulationShare:1');eq(workforce.staffed({pop:50,initialPop:100}),.5,'shared historical staffing rule');
 console.log(JSON.stringify({ce02TerrainScience:{pairs,cycles,projections,formulaCases,initialWorlds,lakeCases,isolatedParameterProbes:13,scope:'exact regression and selected parameter perturbations; auxiliary/key audit pending'}}));
}

// CE02.06.01: reconcile shared climate, river, sanitation and notices.
{
 const reverse=[["sanitaryRatio:{unit:\"ratio\",horizon:\"cycle\",kind:\"threshold\"},sanitaryMinRemains:{unit:\"residents\",horizon:\"cycle\",kind:\"threshold\"}","sanitaryRatio:{unit:\"ratio\",horizon:\"cycle\",kind:\"threshold\"}",1],["warning:3,droughtSeedSpan:5,floodSeedSpan:7,firstFloodAfter:20,floodWarningLead:3,rainMinimumFactor:.72,rainVariation:.56});","warning:3});",1],["WATER_FORMULAS=Object.freeze({riverFlowThreshold:6,floodNoticeThreshold:.15,pollutedMarkerThreshold:.25,evaporation","WATER_FORMULAS=Object.freeze({evaporation",1],["Math.max(MIGRATION_RULES.sanitaryMinRemains,c.pop*MIGRATION_RULES.sanitaryRatio)","Math.max(10,c.pop*MIGRATION_RULES.sanitaryRatio)",1],["(CLIMATE_LEGACY.rainMinimumFactor+CLIMATE_LEGACY.rainVariation*rng(","(.72+.56*rng(",1],["sanitaryRatio:2,sanitaryMinRemains:10,sanitaryWaterLoss","sanitaryRatio:2,sanitaryWaterLoss",1],["qualityLoss(c)>WATER_FORMULAS.pollutedMarkerThreshold","qualityLoss(c)>.25",1],["RULES.floodEvery-CLIMATE_LEGACY.floodWarningLead","RULES.floodEvery-3",1],["river:c.flow>=WATER_FORMULAS.riverFlowThreshold","river:c.flow>=6",1],["c.flood>WATER_FORMULAS.floodNoticeThreshold","c.flood>.15",2],["waterVisible:c.flow>=WATER_FORMULAS.riverFlowThreshold","waterVisible:c.flow>=6",1],["(seed>>>0)%CLIMATE_LEGACY.floodSeedSpan","(seed>>>0)%7",1],["next>CLIMATE_LEGACY.firstFloodAfter","next>20",2],["seed%CLIMATE_LEGACY.droughtSeedSpan","seed%5",1]];let prior=core;
 for(const [a,b,n] of reverse){eq(prior.split(a).length-1,n,'historical remaining parameter '+a);prior=prior.replaceAll(a,b);}
 const get=s=>run(s+'\n({newWorld,cycle,view,endingStatus,droughtCalendar,floodCalendar,remainsHigh,regionProjection,eventContext})',{module:{exports:{}}});
 const now=get(core),old=get(prior);let pairs=0,cycles=0,projections=0,calendarCases=0;
 for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'probabilistic'],[seed,'settlement','balanced','standard','normal',true,true,true,true]]){
  const a=now.newWorld(...args),b=old.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'remaining initial parity');pairs++;
  for(let t=0;t<48;t++){if(now.endingStatus(a).ended)break;now.cycle(a);old.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'remaining state '+args.join('/')+' '+t);cycles++;if(t===0||t===23||t===47){eq(JSON.stringify(now.view(a)),JSON.stringify(old.view(b)),'remaining projection');projections++;}}
 }
 for(const seed of [0,1,42,43,44,4294967295])for(let t=0;t<=100;t++){eq(JSON.stringify(now.droughtCalendar(seed,t)),JSON.stringify(old.droughtCalendar(seed,t)),'drought parity');eq(now.floodCalendar(seed,t),old.floodCalendar(seed,t),'flood parity');calendarCases+=2;}
 for(const pop of [0,1,10,100])for(const remains of [0,5,9,10,20,100,200])eq(now.remainsHigh({pop,remains}),old.remainsHigh({pop,remains}),'sanitation threshold parity');
 const variant=(a,b)=>get(replaceOne(core,a,b));
 const sanitary=variant('sanitaryMinRemains:10','sanitaryMinRemains:20');ck(now.remainsHigh({pop:1,remains:15})&&!sanitary.remainsHigh({pop:1,remains:15}),'sanitary floor');
 const river=variant('riverFlowThreshold:6','riverFlowThreshold:8'),a=now.newWorld(42,'probabilistic'),b=river.newWorld(42,'probabilistic');for(const s of [a,b]){s.cells[0].flow=7;s.cells[0].lake=false;}
 ck(now.eventContext(a,a.cells[0],'flood',1).river&&!river.eventContext(b,b.cells[0],'flood',1).river,'river eligibility');ck(now.regionProjection(a.cells[0]).waterVisible&&!river.regionProjection(b.cells[0]).waterVisible,'river projection uses same threshold');
 const notice=variant('floodNoticeThreshold:.15','floodNoticeThreshold:.30');const c={...a.cells[0],flood:.2};ck(now.regionProjection(c).isFlooded&&!notice.regionProjection(c).isFlooded,'flood notice');
 console.log(JSON.stringify({ce02RemainingShared:{pairs,cycles,projections,calendarCases,sanitaryCases:28,isolatedProbes:3,scope:'exact regression and shared climate/river/sanitation thresholds'}}));
}

// CE02.06.04: named local policy and diagnostic duplicates; preserve exact current behavior.
{
 const reverse=[["function diagnosticBaseline(s,c,flags){const d=c.diagnostic,pollutionNotice=5,repairNotice=70,materialNoticeTolerance=1e-6;","function diagnosticBaseline(s,c,flags){const d=c.diagnostic;",1],["function milestones(s){const p=populationTotal(s),innovationTarget=3,expansionMultiplier=1.5;","function milestones(s){const p=populationTotal(s);",1],["target:innovationTarget,done:Object.keys(s.tech).length===innovationTarget","target:3,done:Object.keys(s.tech).length===3",1],["c.pop*LABOR.participation/MILITARY_AI_RULES.recruitableShareDivisor","c.pop*LABOR.participation/3",1],["stockHorizon:1,rivalDecisionInterval:12,rivalBudget:20});","stockHorizon:1});",1],["EXPANSION_RULES.reserveFunds+EXPANSION_RULES.rivalBudget","EXPANSION_RULES.reserveFunds+20",1],["'expansionBudget',EXPANSION_RULES.rivalBudget,'small',id","'expansionBudget',20,'small',id",1],["baselineOpportunity:.25,recruitableShareDivisor:3});","baselineOpportunity:.25});",1],["s.turn%EXPANSION_RULES.rivalDecisionInterval!==0","s.turn%12!==0",1],["maxInstancesPerType:2,legacyMaxUnitsPerType:2});","maxInstancesPerType:2});",1],["c[type]>=STRUCTURE_LIMITS.legacyMaxUnitsPerType","c[type]>=2",1],["c.materials?.short>materialNoticeTolerance","c.materials?.short>1e-6",3],["s.initialPop*expansionMultiplier","s.initialPop*1.5",2],["d.poison>pollutionNotice","d.poison>5",2],["d?.poison>pollutionNotice","d?.poison>5",1],["d.condition<repairNotice","d.condition<70",2],["d?.condition<repairNotice","d?.condition<70",1]];let previous=core;for(const [a,b,n] of reverse){eq(previous.split(a).length-1,n,'historical local policy '+a);previous=previous.replaceAll(a,b);}
 const get=s=>run(s+'\n({newWorld,cycle,view,endingStatus,diagnose,milestones,EXPANSION_RULES,STRUCTURE_LIMITS,MILITARY_AI_RULES,action,rivalDecision})',{module:{exports:{}}});
 const now=get(core),old=get(previous);let pairs=0,cycles=0,projections=0,diagnosticChecks=0;
 for(const seed of [42,43,44])for(const args of [[seed,'legacy'],[seed,'materials'],[seed,'settlement','balanced','standard','normal',true,true,true,true]]){
  const a=now.newWorld(...args),b=old.newWorld(...args);eq(JSON.stringify(a),JSON.stringify(b),'local policy initial parity');pairs++;
  for(let t=0;t<36;t++){if(now.endingStatus(a).ended)break;now.cycle(a);old.cycle(b);eq(JSON.stringify(a),JSON.stringify(b),'local policy state '+args.join('/')+' '+t);cycles++;
   if(t===0||t===11||t===23||t===35){eq(JSON.stringify(now.view(a)),JSON.stringify(old.view(b)),'local policy projection parity');projections++;
    for(let i=0;i<a.cells.length;i++){eq(JSON.stringify(now.diagnose(a,a.cells[i])),JSON.stringify(old.diagnose(b,b.cells[i])),'diagnostic parity');diagnosticChecks++;}
    if(!a.civilizations)eq(JSON.stringify(now.milestones(a)),JSON.stringify(old.milestones(b)),'milestone parity');
   }
  }
 }
 ck(now.EXPANSION_RULES.budgetOptions.includes(now.EXPANSION_RULES.rivalBudget),'rival budget allowed');ck(now.EXPANSION_RULES.rivalDecisionInterval>0,'rival decision cadence');ck(now.STRUCTURE_LIMITS.legacyMaxUnitsPerType>0&&now.MILITARY_AI_RULES.recruitableShareDivisor>0,'local policy ranges');
 const variant=get(replaceOne(core,'rivalBudget:20','rivalBudget:40')),a=variant.newWorld(42,'settlement','balanced','standard','normal',false,true,false,false),id=Object.keys(a.civilizations).find(id=>id!==a.controlledOwnerId);a.civilizations[id].funds=70;a.civilizations[id].expansion.budget=0;a.turn=12;variant.rivalDecision(a,id);eq(a.civilizations[id].expansion.budget,40,'canonical rival budget drives authorization and action');
 const insufficient=variant.newWorld(42,'settlement','balanced','standard','normal',false,true,false,false),other=Object.keys(insufficient.civilizations).find(id=>id!==insufficient.controlledOwnerId);insufficient.civilizations[other].funds=69;insufficient.civilizations[other].expansion.budget=0;insufficient.turn=12;variant.rivalDecision(insufficient,other);eq(insufficient.civilizations[other].expansion.budget,0,'canonical reserve prevents unauthorized budget');
 console.log(JSON.stringify({ce02LocalPolicies:{pairs,cycles,projections,diagnosticChecks,rivalBudgetProbes:2,scope:'exact regression and shared authorization/command budget; named local threshold ownership'}}));
}
