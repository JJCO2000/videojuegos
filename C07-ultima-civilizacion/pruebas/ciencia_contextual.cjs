'use strict';
const assert=require('node:assert/strict'),m=require('./motor.cjs');let checks=0;const ck=(v,msg)=>{assert(v,msg);checks++};
const techs=Object.keys(m.RULES.tech);
for(const rarity of [1,3,8]){let prev=0;for(let i=0;i<=100;i++){const w=m.scienceOfferWeight(rarity,i/100);ck(w>0&&w>prev);prev=w;}ck(m.scienceOfferWeight(rarity,.5)===rarity);}
function scenario(seed,pressure){const s=m.newWorld(seed,'settlement','balanced','standard','normal');s.turn=1;for(const c of s.cells){c.condition=1-pressure;c.diagnostic={foodShort:pressure*10,foodNeed:10,waterShort:pressure*10,waterNeed:10};}return s;}
let low=0,high=0;for(let seed=29001;seed<29251;seed++){const a=scenario(seed,0),b=scenario(seed,1);const ca=m.scienceOpportunityContext(a),cb=m.scienceOpportunityContext(b);ck(cb.resilience>ca.resilience&&cb.irrigation>ca.irrigation&&cb.storage>ca.storage);
 for(const s of [a,b]){const before=JSON.stringify(s);m.scienceOpportunityContext(s);ck(JSON.stringify(s)===before);m.drawResearch(s);const offers=JSON.stringify(s.offers);m.drawResearch(s);ck(JSON.stringify(s.offers)===offers);ck(new Set(s.offers).size===s.offers.length);ck(s.offers.every(k=>!s.tech[k]&&(!m.RULES.tech[k].prereq||s.tech[m.RULES.tech[k].prereq])));ck(s.offers.some(k=>m.RULES.tech[k].rarity==='common'));}
 low+=a.offers.includes('resilience');high+=b.offers.includes('resilience');
}
for(let mask=0;mask<2**techs.length;mask++){const s=scenario(42,.5);s.tech=Object.fromEntries(techs.filter((_,i)=>mask&(1<<i)).map(k=>[k,true]));if(techs.some(k=>s.tech[k]&&m.RULES.tech[k].prereq&&!s.tech[m.RULES.tech[k].prereq]))continue;const eligible=techs.filter(k=>!s.tech[k]&&(!m.RULES.tech[k].prereq||s.tech[m.RULES.tech[k].prereq]));m.drawResearch(s);ck(s.offers.length===Math.min(3,eligible.length));ck(new Set(s.offers).size===s.offers.length);ck(s.offers.every(k=>eligible.includes(k)));}
const s=m.newWorld(40001,'settlement','balanced','standard','normal'),first=JSON.stringify(s.offers);for(let i=0;i<4;i++)m.cycle(s);ck(JSON.stringify(s.offers)===first,'offers persist without selection');ck(m.registrySnapshot().scienceOffers.formulaId==='scienceOfferWeight');
console.log(JSON.stringify({scienceContextChecks:checks,pairedDraws:250,resilienceLow:low,resilienceHigh:high,scope:'controlled state, not games'}));
