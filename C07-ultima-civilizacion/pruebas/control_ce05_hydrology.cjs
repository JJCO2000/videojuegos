'use strict';
// T13: actual completed cycles, paired historical counterfactual, explicit water ledger.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),m=require('./motor.cjs');
const core=fs.readFileSync(path.join(__dirname,'motor.cjs'),'utf8');
const withdrawal=" if(s.completeMode){const extractions=[];for(const c of s.cells){if(!c.lake||!prev[c.id].pop)continue;const before=c.lakeVolume,amount=lakeSupplyContribution(c);c.lakeVolume-=amount;extractions.push({regionId:c.id,turn:s.turn,before,after:c.lakeVolume,amount,unit:'water/cycle'});}const h=s.waterBalance;s.waterBalance={...waterBalance(h.before,h.rain,h.evap,h.sea,s.cells),extraction:extractions.reduce((n,x)=>n+x.amount,0),extractions};}\n";
assert.equal(core.split(withdrawal).length,2);
const expose=s=>vm.runInNewContext(s+'\n({newWorld,cycle,baseTick,lakeSupplyContribution,WATER_FORMULAS,populationTotal,endingStatus})',{module:{exports:{}}});
const current=expose(core),old=expose(core.replace(withdrawal,''));
const seeds=[42,43,44,58222435,2039487110,1780633942,1763592465,2139723604,1082395314,1655321549,1037546610,1111882848,1664101221,1971696974,223965318],clone=x=>JSON.parse(JSON.stringify(x)),near=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
const rows=[],runs=[];let checks=0,cycles=0,nonzero=0,extracted=0;
function balance(s,prior){const h=s.waterBalance;near(h.before+h.rain,h.after+h.evap+h.sea+h.extraction);near(h.after,s.cells.reduce((n,c)=>n+c.lakeVolume,0));near(h.extraction,h.extractions.reduce((n,x)=>n+x.amount,0));const ids=new Set();for(const x of h.extractions){assert(!ids.has(x.regionId));ids.add(x.regionId);assert(prior[x.regionId].pop>0&&s.cells[x.regionId].lake);assert(x.turn===s.turn&&x.unit==='water/cycle');near(x.amount,Math.min(current.WATER_FORMULAS.lakeSupplyLimit,x.before));near(x.before-x.amount,x.after);near(x.after,s.cells[x.regionId].lakeVolume);assert(x.after>=0);}checks++;}
const world=seed=>m.newWorld(seed,'settlement','off','standard','normal',true,true,true,true);
for(const seed of seeds){
 for(const mode of ['dry','overflow','empty','uninhabited','polluted']){
  const s=world(seed),id=s.civilizations[s.controlledOwnerId].capital,c=s.cells[id];
  for(const z of s.cells){z.rain=0;z.lake=false;z.lakeVolume=0;z.lakeCapacity=0;z.discharge=0;z.flow=0;z.poll=0;}
  s.eventState.active=[];s.eventState.current=[];Object.assign(c,{lake:true,lakeCapacity:20,lakeVolume:mode==='empty'?0:10,pop:mode==='uninhabited'?0:120,initialPop:120,condition:1,poll:mode==='polluted'?500:0,rain:mode==='overflow'?50:0});
  const before=clone(s),counter=clone(s);current.baseTick(s);old.baseTick(counter);balance(s,before.cells);
  const e=s.waterBalance.extractions.find(x=>x.regionId===id);
  near(s.cells[id].water,counter.cells[id].water);
  near(s.cells[id].lakeVolume+(e?.amount??0),counter.cells[id].lakeVolume);
  if(mode==='empty'||mode==='uninhabited')near(e?.amount??0,0);else assert(e.amount>0);
  if(mode==='overflow')assert(s.cells[id].discharge>0);
  rows.push({seed,mode,amount:e?.amount??0,before:e?.before??counter.cells[id].lakeVolume,after:s.cells[id].lakeVolume,potable:s.cells[id].water,overflow:s.cells[id].discharge});
  if(mode==='dry'){
   const trace=[s.cells[id].lakeVolume];for(let i=0;i<4&&m.populationTotal(s)>0;i++){const prior=clone(s.cells);current.baseTick(s);balance(s,prior);trace.push(s.cells[id].lakeVolume);}assert(trace.every((v,i)=>i===0||v<=trace[i-1]+1e-7));assert(trace.at(-1)<1e-7);rows.at(-1).depletion=trace;
  }
 }
 const a=world(seed),b=clone(a),hist=clone(a);let n=0,delta=0,firstDifference=null,oldCycles=0;
 while(n<24&&!current.endingStatus(a).ended){const prev=clone(a.cells);current.cycle(a);current.cycle(b);assert.equal(JSON.stringify(a),JSON.stringify(b));balance(a,prev);if(!old.endingStatus(hist).ended){old.cycle(hist);oldCycles++;}if(a.waterBalance.extraction>0){nonzero++;delta+=a.waterBalance.extraction;}if(firstDifference===null&&JSON.stringify(a.cells)!==JSON.stringify(hist.cells))firstDifference=a.turn;n++;cycles++;}
 extracted+=delta;runs.push({seed,cycles:n,oldCycles,extracted:delta,firstDifference,currentPopulation:current.populationTotal(a),historicalPopulation:old.populationTotal(hist)});
}
assert.equal(rows.length,75);assert.equal(runs.length,15);assert(rows.some(x=>x.amount>0));
const result={seeds,cases:rows.length,runs:runs.length,cycles,checks,nonzero,extracted,rows,trajectories:runs,scope:'gross local lake withdrawal only in complete mode; controlled fixtures and natural paired 24-cycle trajectories; historical counterfactual removes only new sink; not recalibration or formal balance acceptance'};
fs.writeFileSync(path.join(__dirname,'../dist/ce05_hydrology_evidence.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({ce05Hydrology:result}));
