'use strict';
// Canonical catalogue: game parameters, not empirical rates. XXIX/XXX; R08,R09,R18.
// p per eligible simulation cycle unless scope=decision/era. Effects are contracts,
// not mutations of the V0.12 world. No external source code copied.
const relation20={ally:.03,friend:.03,known:.20,neutral:.40,enemy:.80};
const war20={military:{ally:.10,friend:.10,known:.35,neutral:.60,enemy:.96},agriculture:{ally:.01,friend:.01,known:.02,neutral:.03,enemy:.05}};

// Freeciv classic disaster rule: frequency × global intensity / 1,000,000.
// Our probabilities use direct normalized rates, with equivalent global multiplier.
// Unciv Personalities.json numeric reference: Attila declareWar=8, Gandhi food=10,
// Ramesses production=7, Sejong science=8, Harun commerce=6. Baseline 5.
const EVENT_RULES=Object.freeze({
 scienceRarityWeights:Object.freeze({common:8,uncommon:3,rare:1}),initialRoadChance:.46,forestChance:.5,
 disasterIntensity:1,rainAmount:4,droughtDuration:3,droughtFactor:.5,
 rainBase:{desert:.01,plain:.09,forest:.18,jungle:.35,coast:.12,mountain:.12,valley:.14},
 deforestationRainPenalty:.11,mountainRainBonus:.05,droughtRainFactor:.5,
 droughtDryCycles:3,wetRecentCycles:2,floodThreshold:1.35,floodDuration:2,floodDamage:.15,floodRouteFactor:.5,
 slideDuration:1,stormDuration:2,stormRouteFactor:.5,fireDuration:3,fireVegetationLoss:.20,fireProductionFactor:.75,
 goodHarvestDuration:1,goodHarvestFactor:1.25,cropFailureDuration:2,cropFailureFactor:.70,
 breakdownDuration:1,breakdownDamage:.15,wornThreshold:.60,desertGeneration:.10,
 hungerWarFactor:.4,hungerExpansionFactor:.4,prosperityExpansionFactor:1.25,
 expansionFocus:2,hydraulicProtection:.4,sanitationProtection:.4,resilienceProtection:.5,
 desertDroughtFactor:2,jungleDroughtFactor:.5,deforestationDroughtBonus:.5,deforestationSlideBonus:1,
 commerceAgreementFactor:2,successionShortFactor:1.5,secessionShortFactor:2,
 battleMilitary:.60,battleOther:.35,warHorizon:20,
 // Reference-derived optional modifiers for previously unassigned branches. Not percent rates in Unciv.
 diplomaticFocus:{industry:3/5,commerce:3/5,science:4/5,hydraulic:4/5}
});
const toCycle=(q,n=20)=>1-Math.pow(1-q,1/n);
const probClamp=(v)=>Math.max(0,Math.min(1,v));
const rows=[
// id, scope, probability, required flags, cooldown cycles, effects, visualId
['rain','region',.09,[],0,'add water; increase flow','event.rain'],
['drought','region',.015,['dryRecent'],5,'water inflow ×0.5 for 3 cycles','event.drought'],
['flood','region',.01,['river','highWater'],4,'damage condition; temporarily reduce route capacity','event.flood'],
['landslide','region',.005,['mountain','wetRecent'],8,'close one adjacent road until repaired; no drainage change in MVP','event.landslide'],
['snowmelt','region',.02,['snow','warmSeason'],4,'add 4–8 water units; increase flood eligibility','event.snowmelt'],
['volcano','region',.002,['volcanic'],15,'damage structures; later fertility bonus','event.volcano'],
['storm','region',.006,['coastal'],6,'route capacity ×0.5 for 2 cycles','event.storm'],
['wildfire','region',.008,['vegetation','dryRecent'],6,'reduce vegetation; temporarily reduce food production','event.fire'],
['goodHarvest','region',.025,['farm','waterEnough'],3,'food production ×1.25 for 1 cycle','event.harvest'],
['cropFailure','region',.025,['farm','waterShort'],3,'food production ×0.7 for 2 cycles','event.cropFailure'],
['farmExpand','region',.08,['farmDemand','space','funds','labor','waterEnough','farmTech'],2,'reserve one farm project, pay and build via existing validator','event.farmExpand'],
['industryExpand','region',.05,['goodsDemand','space','funds','labor','industryInputs','industryTech'],2,'reserve one industry project; actual capacity/emissions on completion','event.industryExpand'],
['housingExpand','region',.06,['housingDemand','space','funds','labor'],2,'reserve housing project; no instant capacity','event.housingExpand'],
['marketExpand','region',.04,['tradeDemand','space','funds','labor','route'],3,'reserve market project; no free goods','event.marketExpand'],
['reservoirExpand','region',.03,['waterShort','space','funds','labor','hydraulicTech'],3,'reserve reservoir; storage capacity not water creation','event.reservoirExpand'],
['breakdown','entity',.03,['worn','operating'],4,'condition −15 percentage points; capacity falls','event.breakdown'],
['migration','region',.12,['unrestHigh','destination'],2,'propose transfer 5–15% population within destination capacity','event.migration'],
['unrest','region',.08,['unrestHigh','inhabited'],3,'unrest +0.10; productive capacity modifier if conflict threshold crossed','event.unrest'],
['recovery','region',.06,['unrestHigh','needsMet'],3,'unrest −0.15','event.recovery'],
['disease','region',.015,['inhabited','unsafeWaterOrCrowd'],6,'temporary health risk; demographic module resolves deaths','event.disease'],
['tradeDisruption','route',.02,['route','conflictOrDamage'],3,'capacity ×0.5 for 2 cycles','event.tradeDisruption'],
['tradeAgreement','pair',.05,['contact','peace','route','mutualBenefit'],4,'enable route/priority bonus for 5 cycles; actual goods transferred by trade','event.tradeAgreement'],
['warDeclaration','pair',.0,['contact','peace','army','supply','reachable'],8,'set war state; no casualties until actual battle','event.war'],
['battle','pair',.0,['atWar','army','supply','reachable'],1,'resolve engagement using strength, supply and terrain; capped losses','event.battle'],
['scienceOffer','civilization',1,['researchComplete'],0,'draw eligible technology weights 8:3:1; focus ×2.5; persistent knowledge','event.science'],
['successionCrisis','civilization',.20,['succession','lowLegitimacy'],0,'evaluate eligible regions for secession; no automatic death','event.succession'],
['secession','region',.05,['lowLegitimacy','unrestHigh','isolated','inhabited'],8,'transfer owner and stocks via territory validator','event.secession'],
['settlementExpand','region',.05,['needsMet','space','funds','labor','housingDemand'],2,'reserve settlement/housing project','event.settlementExpand'],
['militaryExpand','region',.04,['militaryTech','space','funds','labor','supply'],3,'reserve barracks/recruitment; remove labor on recruitment','event.militaryExpand']
];
const catalog=Object.freeze(Object.fromEntries(rows.map(([id,scope,base,requires,cooldown,effect,visualId])=>[id,Object.freeze({id,scope,base,requires:Object.freeze(requires),cooldown,effect,visualId,clock:id==='scienceOffer'||id==='successionCrisis'?'decision':'cycle'})])));
// LIX: continuous game-pressure factors, not real-world forecasts.
// Keep eligibility and base rates; missing observations preserve historical reference calculations.
const DYNAMIC_PROBABILITY_RULES=Object.freeze({sensitivity:.5,neutralExposure:.5,maxPressure:1,rainReference:3,slopeReference:180});
function probabilityByPressure(p,pressure){
 if(!Number.isFinite(p)||p<0||p>1)throw Error('Invalid probability');
 const x=Number.isFinite(pressure)?Math.max(-DYNAMIC_PROBABILITY_RULES.maxPressure,Math.min(DYNAMIC_PROBABILITY_RULES.maxPressure,pressure)):0;
 const oddsFactor=Math.exp(DYNAMIC_PROBABILITY_RULES.sensitivity*x);
 return p===0||p===1?p:p*oddsFactor/(1-p+p*oddsFactor);
}
// LX candidate: moderate exposure is the neutral point; missing observations retain baseline.
function centeredEventExposure(value){return value-DYNAMIC_PROBABILITY_RULES.neutralExposure;}
const EVENT_PRESSURE_FORMULAS=Object.freeze({
 rain:s=>Number.isFinite(s.localRain)?(s.localRain-DYNAMIC_PROBABILITY_RULES.rainReference)/DYNAMIC_PROBABILITY_RULES.rainReference:0,
 drought:s=>Number.isFinite(s.dryCycles)?centeredEventExposure(Math.max(0,s.dryCycles-EVENT_RULES.droughtDryCycles)/EVENT_RULES.droughtDryCycles):0,
 flood:s=>Number.isFinite(s.dischargeRatio)?centeredEventExposure(Math.max(0,s.dischargeRatio/EVENT_RULES.floodThreshold-1)):0,
 landslide:s=>Number.isFinite(s.slope)&&Number.isFinite(s.wetCycles)?centeredEventExposure(s.slope/DYNAMIC_PROBABILITY_RULES.slopeReference*probClamp(s.wetCycles/EVENT_RULES.wetRecentCycles)):0,
 storm:s=>Number.isFinite(s.wetCycles)?centeredEventExposure(probClamp(s.wetCycles/EVENT_RULES.wetRecentCycles)):0,
 wildfire:s=>Number.isFinite(s.dryCycles)?centeredEventExposure(Math.max(0,s.dryCycles-EVENT_RULES.droughtDryCycles)/EVENT_RULES.droughtDryCycles):0,
 breakdown:s=>Number.isFinite(s.wearSeverity)?centeredEventExposure(probClamp(s.wearSeverity)):0,
 goodHarvest:s=>Number.isFinite(s.waterRatio)&&Number.isFinite(s.fertility)?centeredEventExposure(probClamp(Math.max(0,s.waterRatio-1))*probClamp(s.fertility/100)):0,
 cropFailure:s=>Number.isFinite(s.waterRatio)?centeredEventExposure(probClamp(1-s.waterRatio)):0
});
function eventPressure(id,s){const f=EVENT_PRESSURE_FORMULAS[id];return f?f(s):0;}

function probability(id,s={}){
 const e=catalog[id];if(!e)throw Error('Unknown event');if(e.requires.some(k=>s[k]!==true)||s.cooldownActive)return 0;
 let p=e.base;
 if(id==='rain'){p=EVENT_RULES.rainBase[s.biome]??EVENT_RULES.rainBase.plain;if(s.biome==='forest')p-=EVENT_RULES.deforestationRainPenalty*probClamp(s.deforestation??0);if(s.mountainFavorable)p+=EVENT_RULES.mountainRainBonus;if(s.drought)p*=EVENT_RULES.droughtRainFactor;}
 if(id==='warDeclaration'){const rel=s.relation??'neutral';let q=(war20[s.doctrine]?.[rel]??relation20[rel]);if(q===undefined)throw Error('Unknown relation');p=toCycle(q,EVENT_RULES.warHorizon);p*=EVENT_RULES.diplomaticFocus[s.doctrine]??1;p*=s.hunger?EVENT_RULES.hungerWarFactor:1;}
 if(id==='battle')p=s.doctrine==='military'?EVENT_RULES.battleMilitary:EVENT_RULES.battleOther; // conditional per encounter cycle, NOT probability of winning
 if(id==='drought'){p*=s.biome==='desert'?EVENT_RULES.desertDroughtFactor:s.biome==='jungle'?EVENT_RULES.jungleDroughtFactor:1; if(s.deforestation>0)p*=1+EVENT_RULES.deforestationDroughtBonus*probClamp(s.deforestation);}
 if(id==='flood'&&s.hydraulicProtection)p*=EVENT_RULES.hydraulicProtection;
 if(id==='landslide'&&s.deforestation>0)p*=1+EVENT_RULES.deforestationSlideBonus*probClamp(s.deforestation);
 if(id==='disease'&&s.sanitation)p*=EVENT_RULES.sanitationProtection;
 if(id==='breakdown'&&s.resilience)p*=EVENT_RULES.resilienceProtection;
 const focus={farmExpand:'agriculture',industryExpand:'industry',marketExpand:'commerce',reservoirExpand:'hydraulic',militaryExpand:'military'};
 if(focus[id]===s.doctrine&&focus[id])p*=EVENT_RULES.expansionFocus;
 if(id.endsWith('Expand')){if(s.needsMet)p*=EVENT_RULES.prosperityExpansionFactor;if(s.hunger&&id!=='farmExpand'&&id!=='reservoirExpand')p*=EVENT_RULES.hungerExpansionFactor;}
 if(id==='tradeAgreement'&&s.doctrine==='commerce')p*=EVENT_RULES.commerceAgreementFactor;
 if(id==='successionCrisis'&&s.supplyShort)p*=EVENT_RULES.successionShortFactor;
 if(id==='secession'&&s.supplyShort)p*=EVENT_RULES.secessionShortFactor;
 if(['drought','flood','landslide','snowmelt','volcano','storm','wildfire'].includes(id))p*=EVENT_RULES.disasterIntensity;return probabilityByPressure(probClamp(p),eventPressure(id,s));
}
// Deterministic keyed stream: order of evaluation does not change a draw.
function uniform(seed,cycle,id,target){let h=2166136261;for(const ch of JSON.stringify([seed,cycle,id,target])){h=Math.imul(h^ch.charCodeAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;}
function propose(seed,cycle,id,target,state){const p=probability(id,state);const u=uniform(seed,cycle,id,target);return {id,target,cycle,p,occurs:u<p,visualId:catalog[id].visualId,effect:catalog[id].effect};}
if(typeof module!=='undefined')module.exports={catalog,probability,propose,toCycle,relation20,war20,uniform,EVENT_RULES};

// LVIII: local same-type saturation; other risks and eligibility unchanged.
const EXPANSION_SATURATION_STEP=1;
function expansionSaturation(priorCount){return 1/(1+EXPANSION_SATURATION_STEP*priorCount);}
function expansionProbability(eventId,ctx,demand,viability,missingCount,policy,priorCount=0){return !missingCount&&policy!=='off'?probability(eventId,ctx)*demand*viability*expansionSaturation(priorCount):0;}

// LXI: draw weight, not a probability of completing a technology. All eligible weights positive.
const SCIENCE_OFFER_RULES=Object.freeze({sensitivity:.5,neutral:.5});
function scienceOfferWeight(rarityWeight,pressure){
 return rarityWeight*Math.exp(SCIENCE_OFFER_RULES.sensitivity*(clamp(pressure,0,1)-SCIENCE_OFFER_RULES.neutral));
}

// Integrated runtime probabilities. Reserved catalog probabilities remain distinct.
const MILITARY_AI_RULES=Object.freeze({interval:6,campaignThreshold:.5,maxInitiative:.2,baselineOpportunity:.25,recruitableShareDivisor:3});
function warInitiativeChance(readiness,scarcity,pressure){const R=MILITARY_AI_RULES;return R.maxInitiative*clamp(readiness,0,1)*(1-clamp(scarcity,0,1))*(R.baselineOpportunity+(1-R.baselineOpportunity)*clamp(pressure,0,1));}
function battleChance(a,b,supplyA,supplyB){const attack=militaryStrength(a,supplyA),defense=militaryStrength(b,supplyB)*(1+MILITARY_RULES.terrainDefense*(b.biomeId==='mountain'?1:0))+MILITARY_RULES.civilResistance*b.pop;return {attack,defense,p:attack>0&&supplyA>=MILITARY_RULES.minSupply?attack/(attack+Math.max(1,defense)):0};}
const SUCCESSION_RULES=Object.freeze({interval:20,maxSplitProbability:.35});
function successionPressure(c){return clamp((c.unrest+c.scarcity+1-c.condition)/3,0,1);}
const MUTATION_RULES=Object.freeze({probabilityPerDiscovery:.005});
function secessionChance(c){return SUCCESSION_RULES.maxSplitProbability*successionPressure(c);}
function mutationChance(unlocked,knowledge){return unlocked||!knowledge?0:MUTATION_RULES.probabilityPerDiscovery;}
