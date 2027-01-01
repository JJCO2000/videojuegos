// Only the outstanding T03/T04 branches; reuse the existing verified harness without running its old checks.
const fs0=require("node:fs"),path0=require("node:path"),Module0=require("node:module"),assert0=require("node:assert/strict");
const h=fs0.readFileSync(path0.join(__dirname,"verificar-paquete-a.cjs"),"utf8");
const split=h.indexOf("\nfunction costRows(");assert0(split>0);
let prefix=h.slice(0,split);
function once(s,a,b){assert0.equal(s.split(a).length-1,1,a);return s.replace(a,b)}
prefix=once(prefix,"function context(cur){","function context(cur, overrides={}){");
prefix=once(prefix,"const s=local(f);run(c,ast(s)","const s=overrides[f]??local(f);run(c,ast(s)");
prefix=once(prefix,"const s=read(paths[f],cur);if(f==='dm')","const s=overrides[f]??read(paths[f],cur);if(f==='dm')");
const body=String.raw`
const results=[];
function group(id,fn){try{results.push({id,status:"PASS",detail:fn()})}catch(e){results.push({id,status:"FAIL",error:String(e),stack:e.stack});process.exitCode=1}}
const D=x=>new Decimal(x);
const identical=(a,b,msg)=>assert.equal(canon(a),canon(b),msg);
const effect=(name,value,trace,active=true)=>({
 effectValue:value,canBeApplied:active,isUnlocked:active,
 applyEffect(fn){if(active){if(trace)trace.push(name);fn(value)}},
 effectOrDefault(def){return active?value:def}
});
const rows=[];
function compareRows(fn){const a=fn(false),b=fn(true);eq(a,b,"frozen reference/candidate mismatch");return b.length}
function costPolicies(cur){
 const c=context(cur),out=[];
 for(const scale of [3,6])for(const nc of [0,6])for(const t of [1,4,8]){
  c.Player.dimensionMultDecrease=scale;c.nc=nc;const d=get(c,"ad",t);
  const limit=d.costScale._purchasesBeforeScaling;assert(Number.isFinite(limit));
  for(const bump of [1,3]){
   let previous=null;
   for(const n of [Math.max(0,limit-2),Math.max(0,limit-1),limit,limit+1,limit+3]){
    d.bought=n*10;d.costBumps=bump;const val=d.cost;
    identical(val,d.costScale.calculateCost(n+bump),"AD cost bump effective index");
    if(previous)assert(val.gte(previous),"AD fixed-policy monotonic");
    previous=val;out.push(["AD",scale,nc,t,bump,n,canon(val)]);
   }
   d.reset();assert.equal(d.bought,0);assert.equal(d.costBumps,0);identical(d.cost,d.costScale.calculateCost(0));
  }
 }
 c.nc=0;
 for(const exp of [.6,.85])for(const t of [1,4,7,8]){
  c.EternityChallenge=i=>({isRunning:false,reward:effect("EC12 reward",exp,null,i===12)});
  const d=get(c,"id",t);identical(D(d.costMultiplier),D(Math.pow(d._costMultiplier,exp)));
  let previous=d.baseCost;
  for(const n of [1,2,4,50]){const val=d.baseCost.times(Decimal.pow(d.costMultiplier,n));assert(val.gte(previous));previous=val;out.push(["ID cost",exp,t,n,canon(val)])}
  c.InfinityDimensions={HARDCAP_PURCHASES:2000000,capIncrease:0};
  for(const enslaved of [false,true]){
   c.Enslaved.isRunning=enslaved;if(t===8&&!enslaved)continue;
   const cap=d.purchaseCap;assert.equal(cap,enslaved?1:2000000);
   identical(d.hardcapIPAmount,d.baseCost.times(Decimal.pow(d.costMultiplier,cap)));
   for(const p of [cap-1,cap,cap+1]){d.baseAmount=p*10;assert.equal(d.isCapped,p>=cap);out.push(["ID cap",exp,t,enslaved,p,canon(d.hardcapIPAmount),d.isCapped])}
  }
 }
 c.Enslaved.isRunning=false;
 for(const [reduction,exponent] of [[.25,1],[1,.5],[.25,.5]])for(const t of [1,2,3,4]){
  c.SingularityMilestone=new Proxy({darkDimensionCostReduction:effect("costReduction",reduction),intervalCostScalingReduction:effect("scaleReduction",exponent)},{get:(o,k)=>o[k]??effect(String(k),1,null,false)});
  const d=get(c,"dm",t);let previous=null;
  for(const n of [0,1,20]){
   d.data.intervalUpgrades=n;d.data.powerDMUpgrades=n;d.data.powerDEUpgrades=n;
   const costs=[d.intervalCost,d.powerDMCost,d.powerDECost];
   if(previous)costs.forEach((x,i)=>assert(x.gte(previous[i]),"DMD fixed-policy monotonic"));
   previous=costs;
   out.push(["DMD",reduction,exponent,t,n,...costs.map(canon)]);
   const base=d.adjustedStartingCost;assert(base>0);identical(D(d.intervalCostIncrease),D(Math.pow(5,exponent)));
   assert.equal(d.intervalCost.eq(d.rawIntervalCost.floor()),true);
  }
  d.reset();assert.equal(d.data.intervalUpgrades,0);assert.equal(d.data.powerDMUpgrades,0);assert.equal(d.data.powerDEUpgrades,0);
 }
 return out;
}
group("A05-G01",()=>({comparisons:compareRows(costPolicies),scope:"AD positive bumps/variable scale; ID nonneutral EC12 and finite cap boundaries; DMD nonneutral cost policies; reference equivalence and monotonic within policy, no purchases"}));
function allCosts(c,f){const out=[];for(let t=1;t<=(f==="dm"?4:8);t++){const d=get(c,f,t);if(f==="id"||f==="td"){const initial=canon(d.cost);identical(d.cost,d.baseCost,"state initialization/base");d.cost=D("1e500");d.bought=3;if(f==="id"){d.baseAmount=30;d.isUnlocked=true;d.fullReset();assert.equal(d.baseAmount,0)}else{const s=read(paths.td,true);c.TimeDimensions.all=[d];const r=node(s,n=>n.type==="FunctionDeclaration"&&n.id.name==="fullResetTimeDimensions");run(c,cut(s,r)+";fullResetTimeDimensions()");}identical(d.cost,d.baseCost,"reset/base");assert.equal(d.bought,0);out.push([initial,canon(d.cost)]);}
 else if(f==="ad"){const a=canon(d.cost);d.bought=90;d.costBumps=2;d.reset();out.push([a,canon(d.cost)]);assert.equal(d.bought,0);assert.equal(d.costBumps,0)}
 else{const snapshot=()=>[d.intervalCost,d.powerDMCost,d.powerDECost].map(canon);const a=snapshot();d.data.intervalUpgrades=3;d.data.powerDMUpgrades=3;d.data.powerDEUpgrades=3;d.reset();out.push([a,snapshot()])}}
 return out;
}
function change(s,a,b){assert.equal(s.split(a).length-1,1,a);return s.replace(a,b)}
group("A05-G02",()=>{
 const owner="src/datos/dominios/produccion/costos-dimensiones-base.js",s=local(owner);
 const variants=[
 ["id",2,owner,change(s,"[8, 9, 10, 20, 140, 200, 250, 280]","[8, 10, 10, 20, 140, 200, 250, 280]")],
 ["td",6,owner,change(s,'"E2350", "E2650", "E3000"','"E2350", "E2350", "E3000"')],
 ["ad",2,"ad",change(read(paths.ad,true),"BASE_COSTS = [null, 10, 100, 1e4","BASE_COSTS = [null, 10, 200, 1e4")],
 ["dm",2,"dm",change(read(paths.dm,true),"const tiers = [null, 0, 2, 5, 13]","const tiers = [null, 0, 3, 5, 13]")]
 ];
 let levels=0;const examples=[];
 for(const [f,t,k,src] of variants){
  const before=allCosts(context(true),f),after=allCosts(context(true,{[k]:src}),f);
  for(let i=0;i<before.length;i++){if(i===t-1){assert.notDeepEqual(after[i],before[i]);eq(after[i][0],after[i][1],"mutated start/reset");examples.push({f,t,before:before[i][0],after:after[i][0]})}else eq(after[i],before[i],"other tier changed");levels++}
 }
 return {families:4,levels,examples,scope:"Temporary exact substitutions to owner source only inside VM; actual state initialization/reset and unchanged other tiers"};
});
function setup(cur){
 const c=context(cur),trace=[];
 const ef=(n,x,on=true)=>effect(n,x,trace,on),neutral=ef("neutral",1,false);
 const table=(name,obj={})=>new Proxy(obj,{get:(o,k)=>o[k]??neutral});
 const effects=read("src/core/game-mechanics/effects.js",cur);
 run(c,ast(effects).body.map(n=>cut(effects,n.declaration||n)).join("\n"));
 run(c,"Math.clampMin=(x,min)=>Math.max(x,min); Math.clampMax=(x,max)=>Math.min(x,max)");
 c.trace=trace;c.mode=0;c.ec=0;c.nc=0;c.pelle=false;c.player.dilation={active:false};c.player.postC4Tier=1;
 c.Achievements={power:D(1.6)};
 c.ShopPurchase={dimPurchases:{currentMult:1},allDimPurchases:{currentMult:1}}; // no commercial access
 c.BreakInfinityUpgrade=table("break",{totalAMMult:ef("totalAM",2),infinitiedMult:ef("infinities",1.25)});
 c.InfinityUpgrade=table("infinity",{totalTimeMult:{...ef("time",1.3),chargedEffect:ef("charged time",1.06)},thisInfinityTimeMult:{...neutral,chargedEffect:neutral},unspentIPMult:{...ef("IP",1.2),chargedEffect:neutral}});
 c.Achievement=i=>({...ef("achievement:"+i,[28,75,94,105,128].includes(i)?1.2:1,[28,75,94,105,128,183].includes(i)),isUnlocked:i===43});
 c.TimeStudy=i=>ef("study:"+i,[31,72,73,11,93].includes(i)?1.15:1,[31,72,73,11,93].includes(i));
 c.InfinityChallenge=i=>({...ef("IC:"+i,i===6?1.3:.8,i===6),isRunning:i===4&&c.mode===5,isCompleted:i===4&&c.mode===5,reward:ef("ICreward:"+i,1.1,i===4||i===6)});
 Object.defineProperty(c.InfinityChallenge,"isRunning",{get:()=>c.mode===5});
 c.EternityChallenge=i=>({...neutral,isRunning:i===c.ec,reward:ef("ECreward:"+i,1.1,i===2||i===4)});
 c.EternityUpgrade=table("eternity",{idMultEP:ef("ID EP",1.4),tdMultAchs:ef("TD ach",1.5)});
 c.AlchemyResource=table("alchemy",{dimensionality:ef("dimensionality",D(1.3)),force:ef("force",.2),power:ef("AD power",1.05),infinity:ef("ID power",1.08),time:ef("TD power",1.09),inflation:{isUnlocked:false,effectValue:D("1e10")}});
 c.Pelle={get isDoomed(){return c.pelle}};c.PelleUpgrade=table("pelle",{antimatterDimensionMult:ef("Pelle AD",D(1.2))});
 c.PelleRifts={recursion:{milestones:[neutral,ef("recursion",1.3)]},decay:{milestones:[ef("decay",1.4)]},chaos:ef("chaos",1.2),paradox:{...ef("paradox",D(1.05)),milestones:[neutral]}};
 c.PelleStrikes={infinity:{hasStrike:false},dilation:{hasStrike:false},powerGalaxies:{hasStrike:false}};
 c.Ra={momentumValue:1.12};c.VUnlocks={adPow:ef("V unlock power",1.02)};
 c.DilationUpgrade=table("dilation",{ndMultDT:ef("post dilation multiplier",1.9),dilationPenalty:ef("dilation penalty",1.04),tdMultReplicanti:ef("TD replicanti",1.13)});
 c.GlyphSacrifice={infinity:ef("glyph ID",1.15),time:ef("glyph TD",1.2)};
 c.ImaginaryUpgrade=i=>({...ef("imag:"+i,i===11?1.03:i===14?1.04:1.12,[8,11,14].includes(i)),isBought:true});
 c.RealityUpgrade=i=>ef("reality:"+i,1.2,i===22);
 c.Replicanti={areUnlocked:true,amount:D(20)};c.replicantiMult=()=>D(1.25);
 c.Currency={infinityPower:{value:D(100)},realityMachines:{value:D(16)}};
 c.DimBoost={multiplierToNDTier:t=>D(2+t/4)};
 c.Sacrifice={totalBoost:D(2.1)}; // fixed pre-existing provider; do not test or change A08
 c.getAdjustedGlyphEffect=k=>({powermult:1.3,powerpow:1.12,effarigdimensions:1.07,dilationpow:1.06,curseddimensions:.92,infinitypow:1.11,timepow:1.14,timeshardpow:1.08,effarigantimatter:1.06}[k]??1);
 c.Effarig={isRunning:false,multDilation:.45};c.V={isRunning:false};
 const dil=read("src/core/dilation.js",cur);run(c,cut(dil,node(dil,n=>n.type==="FunctionDeclaration"&&n.id.name==="dilatedValueOf")));
 const eff=read("src/core/celestials/effarig.js",cur);const em=prop(obj(eff,"Effarig"),"multiplier");c.Effarig.multiplier=run(c,"(function"+cut(eff,em)+")");
 if(cur){const log=local("src/datos/dominios/progresion/logros-multiplicador-comun.js");run(c,ast(log).body.map(n=>cut(log,n.declaration||n)).join("\n"));}
 c.Laitela={...c.Laitela,realityReward:1.6,darkMatterMult:1.2,isFullyDestabilized:false};
 c.SingularityMilestone=table("singularity",{darkFromTesseracts:ef("tesseracts",1.3),darkFromGlyphLevel:ef("glyph level",1.5),darkMatterMult:ef("DM milestone",1.15),multFromInfinitied:ef("infinitied",1.1),darkEnergyMult:ef("DE milestone",1.2),realityDEMultiplier:ef("DE reality",1.3),improvedAscensionDM:ef("ascension DM",20),ascensionIntervalScaling:ef("ascension interval",2),darkDimensionIntervalReduction:ef("interval reduction",.25)});
 const ds={};
 for(const f of ["ad","id","td","dm"]){ds[f]=Array.from({length:f==="dm"?4:8},(_,i)=>get(c,f,i+1));for(const d of ds[f]){
 d.amount=D(5);d.bought=20;
 if(f==="ad"){Object.defineProperty(d,"totalAmount",{get:()=>d.amount});Object.defineProperty(d,"infinityUpgrade",{get:()=>({...ef("tier infinity",1.3),chargedEffect:ef("tier charged",1.02)})});}
 if(f==="id")d.baseAmount=20;
 if(f==="dm"){d.data.ascensionCount=1;d.data.powerDMUpgrades=3;d.data.powerDEUpgrades=5;d.data.intervalUpgrades=10;}
 }}
 c.AntimatterDimension=t=>ds.ad[t-1];c.InfinityDimension=t=>ds.id[t-1];c.TimeDimension=t=>ds.td[t-1];c.DarkMatterDimension=t=>ds.dm[t-1];
 c.AntimatterDimensions={all:ds.ad,buyTenMultiplier:D(2.7)};
 c.InfinityDimensions={all:ds.id,powerConversionRate:1.1};
 c.TimeDimensions={all:ds.td};c.MultiplierTabHelper={activeDimCount:()=>8};
 c.PlayerProgress={realityUnlocked:()=>true,eternityUnlocked:()=>true};
 for(const [f,names] of [["ad",["antimatterDimensionCommonMultiplier","getDimensionFinalMultiplierUncached","applyNDMultipliers","applyNDPowers"]],["id",["infinityDimensionCommonMultiplier"]],["td",["timeDimensionCommonMultiplier"]]]){
 const s=read(paths[f],cur);run(c,names.map(name=>cut(s,node(s,n=>n.type==="FunctionDeclaration"&&n.id.name===name))).join("\n"));
 }
 c.GameCache={antimatterDimensionCommonMultiplier:{get value(){return run(c,"antimatterDimensionCommonMultiplier()")}},infinityDimensionCommonMultiplier:{get value(){return run(c,"infinityDimensionCommonMultiplier()")}},timeDimensionCommonMultiplier:{get value(){return run(c,"timeDimensionCommonMultiplier()")}},antimatterDimensionFinalMultipliers:[null,...ds.ad.map(d=>({get value(){return run(c,"getDimensionFinalMultiplierUncached("+d.tier+")")}}))]};
 const view=(f,entry,k,t)=>{const names={ad:"antimatter",id:"infinity",td:"time"};const s=read("src/core/secret-formula/multiplier-tab/"+names[f]+"-dimensions.js",cur),n=prop(prop(obj(s,f.toUpperCase()),entry),k);const v=run(c,"("+cut(s,n)+")");return typeof v==="function"?v(t):v;};
 return {c,ds,trace,view};
}
function production(cur){
 const {c,ds,trace,view}=setup(cur),out=[];
 for(const mode of [0,1,2,3,4,5,6,7,8,9]){
  c.mode=mode;c.ec=mode===6?7:mode===7?11:mode===8?10:0;c.nc=mode===9?10:0;
  c.player.dilation.active=[1,2,3,4].includes(mode);c.Effarig.isRunning=mode===2;c.V.isRunning=mode===3;
  c.pelle=mode===4;c.PelleStrikes.infinity.hasStrike=c.pelle;c.PelleStrikes.powerGalaxies.hasStrike=c.pelle;c.PelleStrikes.dilation.hasStrike=c.pelle;
  c.AlchemyResource.inflation.isUnlocked=mode===3;c.AlchemyResource.inflation.effectValue=D(2);
  c.getGameSpeedupForDisplay=()=>mode===6?4:1.5;
  for(const f of ["ad","id","td"])for(const t of [1,4,8]){
   const d=ds[f][t-1];trace.length=0;const mult=d.multiplier;const effectTrace=trace.slice();
   const shown=view(f,"total","multValue",t);
   if(f!=="ad")identical(shown,mult,"per-tier total projection");
   else identical(shown,mult.times(ds.ad[mode===6?6:7].totalAmount).clampMin(1),"AD projected production group, not raw multiplier");
   const rate=d.productionPerSecond;
   identical(d.productionForDiff(250),rate.times(.25),"simulated milliseconds");
   identical(d.productionPerRealSecond,rate.times(c.getGameSpeedupForDisplay()),"real second scale");
   if(c.ec===11&&f!=="ad")identical(mult,D(1),"EC11 guard");
   if(c.ec===10&&f!=="ad")identical(rate,D(0),"EC10 production guard");
   if(c.nc===10&&f==="ad"&&t===8)identical(mult,D(1),"NC10 tier guard");
   const pow=view(f,"glyph","powValue",t),cursed=view(f,"nerfCursed","powValue",t);
   assert(pow>0&&cursed<1);
   out.push([mode,f,t,canon(mult),canon(shown),canon(rate),canon(d.productionPerRealSecond),pow,cursed,effectTrace]);
  }
 }
 // Order-sensitive, independently discriminating relation: non-neutral dilation before AD post-dilation buff, V/Effarig after.
 c.ec=0;c.nc=0;c.mode=0;c.pelle=false;c.player.dilation.active=false;c.V.isRunning=false;c.Effarig.isRunning=false;c.PelleStrikes.infinity.hasStrike=false;c.PelleStrikes.powerGalaxies.hasStrike=false;c.PelleStrikes.dilation.hasStrike=false;c.AlchemyResource.inflation.isUnlocked=false;
 for(const f of ["ad","id","td"]){
  const d=ds[f][0],plain=d.multiplier;let before=plain;
  if(f==="ad"){before=run(c,"applyNDPowers(applyNDMultipliers(DC.D1,1),1)");}
  c.player.dilation.active=true;const actual=d.multiplier;
  const dilate=x=>{c.arg=x;return run(c,"dilatedValueOf(arg)")};
  const expected=f==="ad"?dilate(before.pow(c.getAdjustedGlyphEffect("dilationpow"))).times(c.DilationUpgrade.ndMultDT.effectValue):dilate(before);
  identical(actual,expected,"dilation ordering");
  if(f==="ad"){assert(!actual.eq(dilate(before.times(c.DilationUpgrade.ndMultDT.effectValue).pow(c.getAdjustedGlyphEffect("dilationpow")))),"counterexample order must differ");}
  c.V.isRunning=true;identical(d.multiplier,actual.pow(.5),"V after dilation");c.V.isRunning=false;
  c.Effarig.isRunning=true;identical(d.multiplier,c.Effarig.multiplier(actual),"Effarig after dilation");c.Effarig.isRunning=false;c.player.dilation.active=false;
  out.push(["order",f,canon(before),canon(actual)]);
 }
 // DMD actual power getters, cap and production unit with real effect application; no fixed-power stub.
 for(const doomed of [false,true])for(const destabilized of [false,true])for(const upgrades of [10,200]){
  c.pelle=doomed;c.Laitela.isFullyDestabilized=destabilized;
  for(const d of ds.dm){d.data.intervalUpgrades=upgrades;const pm=d.powerDM,pe=d.powerDE,interval=d.interval;
   assert(interval>=d.intervalPurchaseCap);if(upgrades===200)assert.equal(interval,d.intervalPurchaseCap);
   assert(pm.gt(0));if(doomed)assert.equal(pe,0);
   assert.equal(d.productionPerSecond,pe*1000/interval);
   out.push(["DMD",doomed,destabilized,upgrades,d.tier,canon(pm),pe,interval,d.productionPerSecond]);
  }
 }
 return out;
}
group("A07-G01",()=>({comparisons:compareRows(production),scope:"actual effect helpers, common multipliers, final chains, selected projections and rates; nonneutral providers controlled; DMD actual powers/interval; independent order-sensitive assertions; potential and effective bounds distinguished"}));
console.log("A_COMPLEMENT_RESULT "+JSON.stringify({decimalVersion:v,results}));
`;
const temp=new Module0(__filename,module);temp.filename=__filename;temp.paths=module.paths;temp._compile(prefix+"\n"+body,__filename);
