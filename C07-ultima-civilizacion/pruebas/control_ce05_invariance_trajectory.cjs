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
