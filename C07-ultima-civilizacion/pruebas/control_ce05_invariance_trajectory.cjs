'use strict';
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const source=fs.readFileSync(path.join(__dirname,'../src/diseño/visuales.js'),'utf8');
const v=vm.runInNewContext(source+'\n({VISUALS,regionVisual,visualImage})');
const clone=x=>JSON.parse(JSON.stringify(x)),seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],visuals=[],runs=[];
let checks=0,desertRefs=0,fixtureRefs=0,pairedCycles=0,balances=0;
const eq=(a,b,msg)=>{assert.equal(a,b,msg);checks++;},ck=(x,msg)=>{assert(x,msg);checks++;},json=(a,b,msg)=>eq(JSON.stringify(a),JSON.stringify(b),msg);
const registry=image=>({...v.VISUALS,'terrain.desert':{...v.VISUALS['terrain.desert'],image}});
const ra=registry('assets/test-desert-a.png'),rb=registry('assets/test-desert-b.png');
for(const seed of seeds){
 const group=[42,43,44].includes(seed)?'historical':'random';
 // T25: isolated resolver registry override, no changes to any runtime source or art.
 const a=m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true),b=clone(a),before=JSON.stringify(a),projection=JSON.stringify(m.view(a)),regions=m.view(a).cells;
 const natural=regions.filter(c=>c.terrainVisualId==='terrain.desert').length;
 const refs=natural?regions:[...regions,{...clone(regions[0]),terrainVisualId:'terrain.desert'}];
 let changed=0;
 for(const c of refs){
  const va=v.regionVisual(c,ra),vb=v.regionVisual(c,rb);
  if(c.terrainVisualId==='terrain.desert'){
   eq(va.terrain.image,'assets/test-desert-a.png');eq(vb.terrain.image,'assets/test-desert-b.png');
   ck(v.visualImage(c.terrainVisualId,0,0,10,10,ra).includes('assets/test-desert-a.png'));
   ck(v.visualImage(c.terrainVisualId,0,0,10,10,rb).includes('assets/test-desert-b.png'));
   const {terrain:ta,...oa}=va,{terrain:tb,...ob}=vb;json(oa,ob,'all other visual fields unchanged');changed++;
  }else{json(va,vb,'non-desert resolution unchanged');eq(v.visualImage(c.terrainVisualId,0,0,10,10,ra),v.visualImage(c.terrainVisualId,0,0,10,10,rb));}
 }
 eq(changed,natural||1);desertRefs+=natural;fixtureRefs+=natural?0:1;
 eq(JSON.stringify(a),before,'visual resolution cannot mutate world');eq(JSON.stringify(m.view(a)),projection,'projection unchanged');
 let cycles=0;for(let i=0;i<5&&m.populationTotal(a)>0;i++){
  m.cycle(a);m.cycle(b);json(a,b,'complete physical state identical');json(m.view(a),m.view(b),'projection identical');cycles++;pairedCycles++;
 }
 visuals.push({seed,group,naturalDeserts:natural,fixture:natural===0,changed,cycles});
 // T30: no intervention, historical solo settlement difficulty, no automatic expansion.
 for(const difficulty of ['normal','hard','extreme','hell']){
  const s=m.newWorld(seed,'settlement','off','standard',difficulty,true),p0=m.populationTotal(s),trace=[p0];
  eq(s.expansion.budget,0);eq(s.expansion.policy,'off');
  while(s.turn<115&&m.populationTotal(s)>0){m.cycle(s);const p=m.populationTotal(s);eq(p,s.initialPop+s.births-s.deaths-s.displaced,'population balance');balances++;trace.push(p);}
  eq(s.orders.length,0,'no construction/research orders');eq(s.expansion.budget,0);const p20=trace[20]??0,p115=trace[115]??0,ratio=p115/p0;
  const category=p115===0?'extinct':ratio>1.05?'growth':ratio<.95?'decline':'stagnant';
  runs.push({seed,group,difficulty,p0,p20,p115,loss20:1-p20/p0,category,cycles:s.turn,extinction:m.populationTotal(s)===0?s.turn:null,trace});
 }
}
eq(visuals.length,15);eq(runs.length,60);
const result={seeds,visualCases:visuals.length,desertRefs,fixtureRefs,pairedCycles,trajectoryRuns:runs.length,cycles:runs.reduce((n,x)=>n+x.cycles,0),balances,checks,visuals,runs,scope:'T25 resolver-only synthetic texture paths, no real assets/browser; T30 descriptive solo idle trajectory, not formal holdout or forced acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_invariance_trajectory_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05InvarianceTrajectory:result}));
})();


/* CXXVIII: T30 diagnostic preregistration. No runtime changes.
 * 50 new development seeds, same solo/off/standard Normal scenario as T30.
 * SHA256 namespace fixes seeds before results. 200 reserved holdout seeds
 * are not executed or inspected here. The mean must remain in [0.40,0.50].
 * Outside target is reported, never converted into a successful acceptance.
 * No coefficient tuning on this sample; historical 15 seeds remain separate.
 */
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),m=require('./motor.cjs');
const seedAt=i=>crypto.createHash('sha256').update('C07-T30-CXXVIII-v1:'+i).digest().readUInt32BE(0);
const all=Array.from({length:250},(_,i)=>seedAt(i));
assert.equal(new Set(all).size,250);
const historical=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318];
assert(all.every(x=>!historical.includes(x)));
const rows=[];let checks=0;
for(const seed of all.slice(0,50)){
 const s=m.newWorld(seed,'settlement','off','standard','normal',true),p0=m.populationTotal(s),trace=[p0];
 assert(p0>0);assert.equal(s.expansion.policy,'off');assert.equal(s.expansion.budget,0);
 while(s.turn<115&&m.populationTotal(s)>0){m.cycle(s);const p=m.populationTotal(s);assert.equal(p,s.initialPop+s.births-s.deaths-s.displaced);checks++;trace.push(p);}
 assert.equal(s.orders.length,0);assert.equal(s.expansion.budget,0);
 const p20=trace[20]??0,p115=trace[115]??0;
 rows.push({seed,p0,p20,p115,loss20:1-p20/p0,cycles:s.turn,extinct:p115===0,trace});
}
const mean=rows.reduce((a,b)=>a+b.loss20,0)/rows.length;
const sd=Math.sqrt(rows.reduce((a,b)=>a+(b.loss20-mean)**2,0)/(rows.length-1));
const half=2.009575*sd/Math.sqrt(rows.length);
const result={scope:'development only; no acceptance; no tuning; Normal solo idle',seedNamespace:'C07-T30-CXXVIII-v1',n:rows.length,holdoutReserved:200,mean,sd,ci95:[mean-half,mean+half],target:[.40,.50],targetObserved:mean>=.40&&mean<=.50,extinct:rows.filter(x=>x.extinct).length,cycles:rows.reduce((a,b)=>a+b.cycles,0),checks,rows};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_t30_development.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce05T30Development:{...result,rows:rows.map(({trace,...r})=>r)}}));
})();


/* CXXX: diagnostic observation, same 50 development seeds. No engine edits.
 * Hazard components are exposure scores (person-cycles times rate), not
 * attributed integer deaths. Pair against uninstrumented execution each cycle.
 */
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),m=require('./motor.cjs');
const source=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const observer=vm.runInNewContext(source+`
const observations=[];
const originalDemography=stepDemography;
stepDemography=function(s,prev,ev,tr){
 const before=s.cells.map(c=>({pop:c.pop,condition:condition(c)}));
 originalDemography(s,prev,ev,tr);
 for(const c of s.cells){
  const b=before[c.id],d=c.diagnostic;
  if(!b.pop)continue;
  const parts=d.riskParts;
  observations.push({turn:s.turn,pop:b.pop,condition:b.condition,foodCoverage:Math.min(1,d.foodAvailable/Math.max(1,d.foodNeed)),waterCoverage:Math.min(1,d.waterAvailable/Math.max(1,d.waterNeed)),stress:c.stress,actualHazard:c.risk,parts:{base:parts.base,scarcity:parts.scarcity,chronic:parts.chronic,pollution:parts.pollution,crowd:parts.crowd,critical:parts.critical},dead:d.dead,born:d.born});
 }
};
({newWorld,cycle,populationTotal,observations})
`,{module:{exports:{}}});
const seeds=Array.from({length:50},(_,i)=>crypto.createHash('sha256').update('C07-T30-CXXVIII-v1:'+i).digest().readUInt32BE(0));
const keys=['base','scarcity','chronic','pollution','crowd','critical'],blocks=Array.from({length:4},(_,i)=>({from:1+i*5,to:5+i*5,exposure:0,condition:0,foodCoverage:0,waterCoverage:0,stress:0,hazard:0,dead:0,born:0,components:Object.fromEntries(keys.map(k=>[k,0]))})),rows=[];
let pairedCycles=0;
for(const seed of seeds){
 const a=observer.newWorld(seed,'settlement','off','standard','normal',true),b=m.newWorld(seed,'settlement','off','standard','normal',true);
 observer.observations.length=0;const p0=m.populationTotal(b);
 for(let i=0;i<20&&m.populationTotal(b)>0;i++){
  observer.cycle(a);m.cycle(b);assert.equal(JSON.stringify(a),JSON.stringify(b),'observer parity '+seed+':'+i);pairedCycles++;
 }
 let dead=0,born=0;
 for(const x of observer.observations){
  const z=blocks[Math.floor((x.turn-1)/5)];z.exposure+=x.pop;z.dead+=x.dead;z.born+=x.born;dead+=x.dead;born+=x.born;
  for(const k of ['condition','foodCoverage','waterCoverage','stress']){assert(Number.isFinite(x[k]));z[k]+=x[k]*x.pop;}
  z.hazard+=x.actualHazard*x.pop;
  for(const k of keys){assert(Number.isFinite(x.parts[k]));z.components[k]+=x.parts[k]*x.pop;}
 }
 assert.equal(m.populationTotal(b),b.initialPop+b.births-b.deaths-b.displaced);
 rows.push({seed,p0,p20:m.populationTotal(b),localDeaths:dead,localBirths:born,globalDeaths:b.deaths,globalBirths:b.births,displaced:b.displaced});
}
const summary=blocks.map(z=>({...z,weightedMeans:Object.fromEntries(['condition','foodCoverage','waterCoverage','stress','hazard'].map(k=>[k,z[k]/z.exposure])),componentRates:Object.fromEntries(keys.map(k=>[k,z.components[k]/z.exposure]))}));
const result={scope:'observational diagnostic; hazard contributions not causal or integer death attribution; coverage uses diagnostic rounding; no holdout',seeds,pairedCycles,blocks:summary,rows};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_t30_causes.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({ce05T30Causes:result}));
})();


/* CE05.05 A/B: graph contract only; does not enable alternate world topology. */
(function(){
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const g=vm.runInNewContext(core+'\n({geographicGraph,rectangularGraph,neighbors,HISTORICAL_GEOGRAPHY})',{module:{exports:{}}});
const norm=x=>JSON.parse(JSON.stringify(x));let checks=0;
for(let i=0;i<16;i++){
 const x=i%4,y=Math.floor(i/4),old=[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<4&&b>=0&&b<4).map(([a,b])=>4*b+a);
 assert.deepEqual(norm(g.neighbors(i)),old);checks++;
}
for(const degree of [0,1,2,4,6,12,27,32]){
 const a=Array.from({length:degree+1},(_,i)=>i?[0]:Array.from({length:degree},(_,j)=>j+1));
 const graph=g.geographicGraph(a);
 assert.equal(g.neighbors(0,graph).length,degree);assert(Object.isFrozen(graph)&&Object.isFrozen(graph[0]));
 const list=g.neighbors(0,graph);list.push(999);assert.equal(g.neighbors(0,graph).length,degree);checks+=3;
}
for(const invalid of [[],[[0]],[[1,1],[0]],[[1],[]],[[2],[]],[[1.5],[]]]){
 assert.throws(()=>g.geographicGraph(invalid));checks++;
}
assert.equal(g.rectangularGraph(2,3).length,6);checks++;
console.log(JSON.stringify({ce0505Graph:{checks,scope:'graph adapter only; no alternate world or visual implementation',historicalRegions:16,testedDegrees:[0,1,2,4,6,12,27,32]}}));
})();


/* CE05.05: configured worlds, mixed degree, deterministic physical cycles. */
(function(){
const assert=require('node:assert/strict'),m=require('./motor.cjs');
const crypto=require('node:crypto');
const degrees=[1,2,3,4,5,6,10,17,27,32],rows=[];
function fixture(n,degree,seed){
 const adjacency=Array.from({length:n},()=>[]);
 const link=(a,b)=>{if(a!==b&&!adjacency[a].includes(b)){adjacency[a].push(b);adjacency[b].push(a);}};
 for(let i=1;i<n;i++)link(i-1,i);
 for(let i=2;i<=degree;i++)link(0,i);
 const isolated=n-1;
 for(const j of [...adjacency[isolated]])adjacency[j]=adjacency[j].filter(i=>i!==isolated);
 adjacency[isolated]=[];
 const regions=Array.from({length:n},(_,i)=>({x:i%7,y:Math.floor(i/7),h:30+((i*17+seed)%110),rain:3,biomeId:i===1?'coast':'plain'}));
 return {adjacency,regions,capital:0,port:1,outlets:[1,isolated]};
}
for(const degree of degrees)for(const seed of [42,43,44]){
 const configuration=fixture(degree+3,degree,seed);
 const args=[seed,'settlement','off','standard','normal',true,true,true,true,configuration];
 const a=m.newWorld(...args),b=m.newWorld(...args);
 assert.equal(a.cells.length,configuration.regions.length);
 assert.equal(a.geography[0].length,degree);
 assert.equal(a.geography.at(-1).length,0);
 assert.equal(a.edges.length,configuration.adjacency.reduce((n,x)=>n+x.length,0)/2);
 for(const c of a.cells){assert(c.down===-1||configuration.adjacency[c.id].includes(c.down));if(c.down>=0)assert(c.hydroRank>a.cells[c.down].hydroRank);}
 let cycles=0;
 for(let i=0;i<5;i++){if(m.endingStatus(a).ended)break;m.cycle(a);m.cycle(b);assert.equal(JSON.stringify(a),JSON.stringify(b));assert.equal(m.populationTotal(a),a.initialPop+a.births-a.deaths-a.displaced);cycles++;}
 const view=m.view(a);
 assert.deepEqual(view.geographyConfiguration.adjacency,configuration.adjacency);
 rows.push({degree,seed,regions:a.cells.length,edges:a.edges.length,cycles,hash:crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex')});
}
for(const bad of ['missingOutlet','asymmetric','duplicate','unknownBiome']){
 const c=fixture(8,4,42);
 if(bad==='missingOutlet')c.outlets.pop();
 if(bad==='asymmetric')c.adjacency[0].pop();
 if(bad==='duplicate')c.adjacency[0].push(c.adjacency[0][0]);
 if(bad==='unknownBiome')c.regions[0].biomeId='unknown';
 assert.throws(()=>m.newWorld(42,'settlement','off','standard','normal',true,true,true,true,c));
}
console.log(JSON.stringify({ce0505ConfiguredWorld:{cases:rows.length,cycles:rows.reduce((n,r)=>n+r.cycles,0),negativeCases:4,rows,scope:'configured Node world, sampled five cycles, not alternate map rendering or exhaustive action coverage'}}));
})();
