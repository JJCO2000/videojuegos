'use strict';
// Candidate only: game parameters, not empirical rates. XXIX / R08,R09,R18.
// p per eligible simulation cycle unless scope=decision/era. Effects are contracts,
// not mutations of the V0.12 world. No external source code copied.
const relation20={ally:.03,friend:.03,known:.20,neutral:.40,enemy:.80};
const war20={military:{ally:.10,friend:.10,known:.35,neutral:.60,enemy:.96},agriculture:{ally:.01,friend:.01,known:.02,neutral:.03,enemy:.05}};
const rain={desert:.01,plain:.09,forest:.18,jungle:.35,coast:.12,mountain:.12,valley:.14};
const toCycle=(q,n=20)=>1-Math.pow(1-q,1/n);
const clamp=(v)=>Math.max(0,Math.min(1,v));
const rows=[
// id, scope, probability, required flags, cooldown cycles, effects, visualId
['rain','region',.09,[],0,'add water 2–6 units; increase flow','event.rain'],
['drought','region',.015,['dryRecent'],5,'water inflow ×0.5 for 3 cycles','event.drought'],
['flood','region',.01,['river','highWater'],4,'damage condition 10–25%; route capacity ×0.5 for 2 cycles','event.flood'],
['landslide','region',.005,['mountain','wetRecent'],8,'close one adjacent road until repaired; optional legal drainage change','event.landslide'],
['snowmelt','region',.02,['snow','warmSeason'],4,'add 4–8 water units; increase flood eligibility','event.snowmelt'],
['volcano','region',.002,['volcanic'],15,'damage structures 20–40%; later fertility bonus','event.volcano'],
['storm','region',.006,['coastal'],6,'route capacity ×0.5 for 2 cycles','event.storm'],
['wildfire','region',.008,['vegetation','dryRecent'],6,'vegetation −20 percentage points; farm capacity ×0.75 for 3 cycles','event.fire'],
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
function probability(id,s={}){
 const e=catalog[id];if(!e)throw Error('Unknown event');if(e.requires.some(k=>s[k]!==true)||s.cooldownActive)return 0;
 let p=e.base;
 if(id==='rain'){p=rain[s.biome]??rain.plain;if(s.biome==='forest')p-=.11*clamp(s.deforestation??0);if(s.mountainFavorable)p+=.05;if(s.drought)p*=.5;}
 if(id==='warDeclaration'){const rel=s.relation??'neutral';let q=(war20[s.doctrine]?.[rel]??relation20[rel]);if(q===undefined)throw Error('Unknown relation');p=toCycle(q);p*=s.hunger?.4:1;}
 if(id==='battle')p=s.doctrine==='military'?.60:.35; // conditional per encounter cycle, NOT probability of winning
 if(id==='drought'){p*=s.biome==='desert'?2:s.biome==='jungle'?.5:1; if(s.deforestation>0)p*=1+.5*clamp(s.deforestation);}
 if(id==='flood'&&s.hydraulicProtection)p*=.4;
 if(id==='landslide'&&s.deforestation>0)p*=1+clamp(s.deforestation);
 if(id==='disease'&&s.sanitation)p*=.4;
 if(id==='breakdown'&&s.resilience)p*=.5;
 const focus={farmExpand:'agriculture',industryExpand:'industry',marketExpand:'commerce',reservoirExpand:'hydraulic',militaryExpand:'military'};
 if(focus[id]===s.doctrine&&focus[id])p*=2;
 if(id.endsWith('Expand')){if(s.needsMet)p*=1.25;if(s.hunger&&id!=='farmExpand'&&id!=='reservoirExpand')p*=.4;}
 if(id==='tradeAgreement'&&s.doctrine==='commerce')p*=2;
 if(id==='successionCrisis'&&s.supplyShort)p*=1.5;
 if(id==='secession'&&s.supplyShort)p*=2;
 return clamp(p);
}
// Deterministic keyed stream: order of evaluation does not change a draw.
function uniform(seed,cycle,id,target){let h=2166136261;for(const ch of JSON.stringify([seed,cycle,id,target])){h=Math.imul(h^ch.charCodeAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;}
function propose(seed,cycle,id,target,state){const p=probability(id,state);const u=uniform(seed,cycle,id,target);return {id,target,cycle,p,occurs:u<p,visualId:catalog[id].visualId,effect:catalog[id].effect};}
module.exports={catalog,probability,propose,toCycle,relation20,war20};
