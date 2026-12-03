'use strict';
const assert=require('node:assert/strict'),{catalog,probability,propose,toCycle,relation20,war20}=require('./catalogo.cjs');
let checks=0;function ck(x,m){assert(x,m);checks++} const eligible=id=>Object.fromEntries(catalog[id].requires.map(k=>[k,true]));
for(const [id,e] of Object.entries(catalog)){
 const s=eligible(id);ck(e.visualId&&e.effect&&e.scope&&e.clock,id);ck(probability(id,s)>=0&&probability(id,s)<=1,id);
 for(const flag of e.requires)ck(probability(id,{...s,[flag]:false})===0,id+' gate '+flag);
 ck(probability(id,{...s,cooldownActive:true})===0,id+' cooldown');
 for(let seed=0;seed<100;seed++){const a=propose(seed,1,id,'R1',s);assert.deepEqual(a,propose(seed,1,id,'R1',s));checks++;ck(a.p>=0&&a.p<=1,id+' p');}
}
const N=100000;let trials=[];
function sample(label,id,s){let p=probability(id,s),hit=0;for(let seed=1;seed<=N;seed++)hit+=propose(seed,5,id,'R1',s).occurs;const observed=hit/N,se=Math.sqrt(p*(1-p)/N);ck(Math.abs(observed-p)<=Math.max(5*se,1/N),label);trials.push({label,p,observed,n:N,hit});}
for(const [biome,p] of Object.entries({desert:.01,plain:.09,forest:.18,jungle:.35})){ck(Math.abs(probability('rain',{biome})-p)<1e-12,biome);sample(biome,'rain',{biome});}
ck(Math.abs(probability('rain',{biome:'forest',deforestation:1})-.07)<1e-12,'deforestation');sample('deforested forest','rain',{biome:'forest',deforestation:1});sample('forest drought near mountain','rain',{biome:'forest',mountainFavorable:true,drought:true});
const w=eligible('warDeclaration');for(const doctrine of ['neutral','military','agriculture'])for(const relation of Object.keys(relation20)){const s={...w,doctrine,relation};const p=probability('warDeclaration',s);const q=war20[doctrine]?.[relation]??relation20[relation];ck(Math.abs(1-Math.pow(1-p,20)-q)<1e-12,'conversion');sample(doctrine+' '+relation,'warDeclaration',s);ck(probability('warDeclaration',{...s,hunger:true})<p,'hunger lowers opportunity');}
for(const [id,doctrine] of [['farmExpand','agriculture'],['industryExpand','industry'],['marketExpand','commerce'],['reservoirExpand','hydraulic'],['militaryExpand','military']]){const s=eligible(id);ck(probability(id,{...s,doctrine})>probability(id,s),'focus');ck(probability(id,{...s,doctrine,space:false})===0,'space');sample(doctrine+' expansion',id,{...s,doctrine,needsMet:true});}
let a=eligible('landslide');ck(probability('landslide',{...a,deforestation:1})===2*probability('landslide',a),'slide deforestation');sample('landslide','landslide',a);
for(const id of Object.keys(catalog))sample('base '+id,id,eligible(id));
let result={events:Object.keys(catalog).length,checks,frequencyScenarios:trials.length,draws:trials.length*N,trials,scope:'isolated proposals; no simulation effects applied, no empirical calibration'};console.log(JSON.stringify(result,null,2));
