// P1.1n Corte 6B.1. Isolated control-flow characterization of actual source.
// Numeric doubles intentionally do not certify real Decimal, scaling or UI rendering.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||"Incrementales/Laboratorio/Arquitectura-Objetivo");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const strip=s=>s.replace(/^import .*;\r?\n/gm,"").replace(/^export /gm,"");
const ticks=strip(read("src/sistemas/produccion/multiplicadores/core/tickspeed.js"))+"\nglobalThis.buy=buyTickSpeed;globalThis.T=Tickspeed;";
const repl=strip(read("src/sistemas/produccion/multiplicadores/core/replicanti.js")).split("const ReplicantiUpgrade =")[0]+"\nglobalThis.R=ReplicantiUpgradeState;";
// 6B.2: load the unchanged real composition in both trees; retain all 311 assertions.
function registerPresentation(ctx){
 ctx.wordShift={wordCycle(){},randomCrossWords(){}};ctx.zalgo=()=>{};ctx.FullScreenAnimationHandler={isDisplaying:false,display(){}};
 vm.runInContext(strip(read("src/motor/comandos/core/presentation-ports.js")),ctx);
 vm.runInContext(strip(read("src/interfaz/proyecciones/core/presentation-adapters.js")),ctx);
}
const val=x=>typeof x==="number"?x:x.n;
const D=n=>({n,e:Math.floor(Math.log10(n)),lt:x=>n<val(x),gte:x=>n>=val(x)});
let tickCount=0,replCount=0,exceptions=0;
function tickFixture(o={}){
 const {unlocked=true,ec9=false,continuum=false,broken=false,high=false,afford=true,nc2=false,nc9=false}=o;
 const trace=[],p={totalTickBought:0,chall9TickspeedCostBumps:0,records:{thisInfinity:{time:71,lastBuyTime:11}},requirementChecks:{permanent:{singleTickspeed:5}},chall2Pow:.6,break:broken,tutorialActive:true};
 const cost=high?10000:100,limit=1000;let amount=afford?cost:cost-1;
 const dp=[{cost:D(cost),costBumps:0},{cost:D(cost*10),costBumps:0}];
 const snapshot=()=>[amount,p.totalTickBought,p.records.thisInfinity.lastBuyTime,p.requirementChecks.permanent.singleTickspeed,p.chall2Pow,p.tutorialActive,dp.map(x=>x.costBumps)];
 const ctx=vm.createContext({player:p,AntimatterDimension:()=>({bought:unlocked?1:0}),EternityMilestone:{unlockAllND:{isReached:false}},PlayerProgress:{realityUnlocked:()=>false},EternityChallenge:n=>({isRunning:n===9&&ec9}),Laitela:{continuumActive:continuum},Decimal:{NUMBER_MAX_VALUE:D(limit)},Currency:{antimatter:{gte:x=>amount>=val(x),subtract(x){trace.push("debit");amount-=val(x);}}},NormalChallenge:n=>({isRunning:n===2&&nc2||n===9&&nc9}),Tutorial:{turnOffEffect(){trace.push("tutorial");p.tutorialActive=false;}},TUTORIAL_STATE:{TICKSPEED:2},ExponentialCostScaling:class{calculateCost(n){return D(cost*10**n);}},Player:{tickSpeedMultDecrease:1},AntimatterDimensions:{all:dp},GameUI:{update(){trace.push(["update",snapshot()]);}}});
 // Match the real source but substitute numeric dependencies; no game logic copied.
 registerPresentation(ctx);
 vm.runInContext(ticks,ctx);
 const old=ctx.T.multiplySameCosts;ctx.T.multiplySameCosts=function(){trace.push("bump");return old.call(this);};
 return {ctx,p,trace,snapshot,cost};
}
for(let mask=0;mask<256;mask++){
 const flags=["unlocked","ec9","continuum","broken","high","afford","nc2","nc9"];
 const o=Object.fromEntries(flags.map((k,i)=>[k,Boolean(mask&(1<<i))]));
 const f=tickFixture(o),b=f.snapshot(),allowed=o.unlocked&&!o.ec9&&!o.continuum&&(o.broken||!o.high)&&o.afford;
 assert.equal(f.ctx.buy(),allowed);
 if(!allowed){assert.deepEqual(f.snapshot(),b);assert.deepEqual(f.trace,[]);}
 else{
  const expected=[0,1,71,6,o.nc2?0:.6,false,[o.nc9?1:0,0]];
  assert.deepEqual(f.snapshot(),expected);
  assert.deepEqual(f.trace,[...(o.nc9?["bump"]:[]),"tutorial","debit",["update",expected]]);
 }
 tickCount++;
}
for(const stage of ["tutorial","debit","update"]){
 const f=tickFixture({nc9:true});const before=f.snapshot();
 const fn=()=>{throw Error("sentinel-"+stage);};
 if(stage==="tutorial")f.ctx.Tutorial.turnOffEffect=fn;
 if(stage==="debit")f.ctx.Currency.antimatter.subtract=fn;
 if(stage==="update")f.ctx.GameUI.update=fn;
 assert.throws(()=>f.ctx.buy(),new RegExp("sentinel-"+stage));
 const after=f.snapshot();
 assert.deepEqual(after,stage==="tutorial"?[...before.slice(0,6),[1,0]]:stage==="debit"?[...before.slice(0,5),false,[1,0]]:[0,1,71,6,.6,false,[1,0]]);
 exceptions++;
}
function replFixture({capped=false,afford=true,limit=1,ec8=false,discount=1}={}){
 let amount=afford?120:1,base=20,value=7;
 const p={eterc8repl:limit},trace=[];
 const snapshot=()=>[amount,base,value,p.eterc8repl];
 const ctx=vm.createContext({player:p,EternityChallenge:n=>({isRunning:n===8&&ec8}),Currency:{infinityPoints:{gte:x=>amount>=val(x),subtract(x){trace.push("debit");amount-=val(x);}}},Decimal:{times:(a,b)=>D(val(a)*val(b))},GameUI:{update(){trace.push(["update",snapshot()]);}}});
 registerPresentation(ctx);
 vm.runInContext(repl,ctx);
 class Upgrade extends ctx.R{
  get value(){return value;}set value(v){trace.push("value");value=v;}
  get nextValue(){return value+1;}get cost(){return D(base/discount);}
  get baseCost(){return D(base);}set baseCost(v){trace.push("base");base=val(v);}
  get costIncrease(){return 3;}get isCapped(){return capped;}
 }
 return {u:new Upgrade(),p,trace,snapshot,ctx};
}
for(const capped of [false,true])for(const afford of [false,true])for(const limit of [0,1,40])for(const ec8 of [false,true])for(const discount of [1,2]){
 const f=replFixture({capped,afford,limit,ec8,discount}),before=f.snapshot();
 const allowed=!capped&&afford&&limit!==0;
 assert.equal(f.u.purchase(),undefined);
 const expected=allowed?[120-20/discount,60,8,limit-(ec8?1:0)]:before;
 assert.deepEqual(f.snapshot(),expected);
 assert.deepEqual(f.trace,allowed?["debit","base","value",["update",expected]]:[]);
 replCount++;
}
const f=replFixture({limit:1,ec8:true});f.u.autobuyerTick();assert.deepEqual(f.snapshot(),[100,60,8,0]);assert.equal(f.trace.length,4);replCount++;
const r=replFixture({limit:40});r.u.autobuyerTick();assert.deepEqual(r.snapshot(),[40,180,9,40]);assert.deepEqual(r.trace.map(x=>Array.isArray(x)?x[0]:x),["debit","base","value","update","debit","base","value","update"]);replCount++;
for(const stage of ["debit","update"]){
 const f=replFixture({ec8:true});const thrower=()=>{throw Error("sentinel-"+stage);};
 if(stage==="debit")f.ctx.Currency.infinityPoints.subtract=thrower;else f.ctx.GameUI.update=thrower;
 assert.throws(()=>f.u.purchase(),new RegExp("sentinel-"+stage));assert.deepEqual(f.snapshot(),stage==="debit"?[120,20,7,1]:[100,60,8,0]);exceptions++;
}
console.log("PRODUCTION_BASELINE "+JSON.stringify({tickCount,replCount,exceptions,total:tickCount+replCount+exceptions,failed:0}));
