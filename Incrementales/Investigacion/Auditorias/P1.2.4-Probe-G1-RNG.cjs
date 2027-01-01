// G1: bounded actual-provider baseline, synthetic disposable saves.
// Hooks observe the ORIGINAL functions, forwarding unchanged arguments/result exactly once.
// They are installed only for synchronous calls, restored in finally; no RNG seeding,
// replacement draws, motor source edits, or game accounts.
module.exports=async function(browser,scenario,ready){
 async function evaluate(page,config){return page.evaluate(c=>{
  GameIntervals.stop();const realNow=Date.now,clock=realNow(),target={};Date.now=()=>clock;
  const numeric=x=>typeof x==="number"&&Number.isNaN(x)?"NaN":x instanceof Decimal?x.toString():x;
  function observe(fn){
   const calls=[],stack=[],restores=[];
   const hook=(obj,key,onlyPTRD=false)=>{
    const original=obj[key];if(typeof original!=="function")throw Error("Unavailable function "+key);
    const proxy=function(...args){
     if(onlyPTRD&&!stack.some(i=>calls[i].name==="poissonDistributionPTRD"))return Reflect.apply(original,this,args);
     const i=calls.length,entry={name:key,parent:stack.at(-1)??null,args:args.map(numeric)};calls.push(entry);stack.push(i);
     try{const result=Reflect.apply(original,this,args);entry.result=numeric(result);return result;}
     finally{stack.pop();}
    };
    obj[key]=proxy;restores.push(()=>{obj[key]=original;});
   };
   try{
    for(const k of ["fastRandom","normalDistribution","binomialDistribution","poissonDistribution","poissonDistributionPTRD"])hook(window,k);
    hook(Math,"random",true);
    const value=fn();return {calls,value:numeric(value)};
   }finally{for(const restore of restores.reverse())restore();}
  }
  const count=(calls,name)=>calls.filter(x=>x.name===name).length;
  const decEq=(a,b)=>new Decimal(a).eq(b);
  const near=(a,b,t=1e-9)=>Math.abs(a-b)<=t;
  const seeds=()=>[player.reality.seed,player.reality.secondGaussian,player.reality.musicSeed,player.reality.musicSecondGaussian];
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   if(c.id==="G1P"){
    player.replicanti.unl=true;player.replicanti.amount=new Decimal(10);
    player.replicanti.chance=.5;player.replicanti.interval=100;player.replicanti.timer=0;
    player.replicanti.boughtGalaxyCap=0;player.replicanti.galaxies=0;
    const fixture=GameSaveSerializer.serialize(player),rows=[];
    const coverage={direct:false,high:false,middle:false,rejection:false,primary:false,secondary:false};
    for(let i=0;i<24;i++){
     GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
     const before={n:Replicanti.amount.toString(),p:player.replicanti.chance,interval:getReplicantiInterval(false).toNumber(),timer:player.replicanti.timer,seeds:seeds()};
     let nTicks=0;EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_AFTER,()=>nTicks++,target);
     const observation=observe(()=>gameLoop(3500));EventHub.logic.offAll(target);
     const after={n:Replicanti.amount.toString(),timer:player.replicanti.timer,galaxies:player.replicanti.galaxies,seeds:seeds()};
     const calls=observation.calls,ptrd=calls.filter(x=>x.name==="poissonDistributionPTRD"),pd=calls.filter(x=>x.name==="poissonDistribution");
     const native=calls.filter(x=>x.name==="random"),primary=calls.filter(x=>x.name==="fastRandom");
     const b=.931+2.53*Math.sqrt(20),vR=.9277-3.6224/(b-2);
     for(const x of native){const v=x.result;if(v<.86*vR)coverage.direct=true;else if(v>=vR)coverage.high=true;else coverage.middle=true;}
     coverage.rejection||=native.length>1;coverage.primary||=primary.length>0;coverage.secondary||=native.length>0;
     const output=ptrd[0]?.result;
     rows.push({before,after,calls,nTicks,native:native.length,primary:primary.length,output,
      valid:before.n==="10"&&before.p===.5&&before.interval===100&&before.timer===0&&nTicks===1&&after.galaxies===0&&JSON.stringify(after.seeds)===JSON.stringify(before.seeds),
      route:ptrd.length===1&&near(ptrd[0].args[0],20)&&pd.length===1&&near(Number(pd[0].args[0]),20)&&count(calls,"binomialDistribution")===0,
      outputOK:Number.isInteger(output)&&output>=0&&decEq(after.n,new Decimal(10).times(Decimal.pow(2,output))),
      timerOK:near(after.timer,100*(35-20/Math.log2(1.5)),1e-6)});
     if(Object.values(coverage).every(Boolean))break;
    }
    return {rows,coverage,checks:{fixture:rows.every(r=>r.valid),bounded:rows.length>0&&rows.length<=24},
     comparisons:{actualPTRD:rows.every(r=>r.route),growth:rows.every(r=>r.outputOK),fractionalTimer:rows.every(r=>r.timerOK),
      sources:coverage.primary&&coverage.secondary,rejection:coverage.rejection,subroutes:coverage.direct&&coverage.high&&coverage.middle}};
   }
   if(c.id==="G1A"){
    player.celestials.ra.unlockBits|=(1<<4)|(1<<8);Ra.pets.teresa.level=8;Ra.pets.effarig.level=25;
    for(const resource of AlchemyResources.base)resource.highestRefinementValue=25000;
    AlchemyResource.unpredictability.amount=10714.28;AlchemyResource.synergism.amount=0;
    AlchemyResource.time.amount=5000;AlchemyResource.infinity.amount=5000;AlchemyResource.eternity.amount=4900;
    const reaction=AlchemyResource.eternity.reaction;reaction.isActive=false;
    const snap=()=>({time:AlchemyResource.time.amount,inf:AlchemyResource.infinity.amount,product:AlchemyResource.eternity.amount,
     cap:AlchemyResource.eternity.cap,u:AlchemyResource.unpredictability.effectValue,production:reaction.reactionProduction,yield:reaction.actualYield,
     unlocked:AlchemyResource.eternity.isUnlocked&&AlchemyResource.time.isUnlocked&&AlchemyResource.infinity.isUnlocked,
     active:reaction.isActive,seeds:seeds()});
    const inactiveBefore=snap(),inactive=observe(()=>reaction.combineReagents()),inactiveAfter=snap();
    reaction.isActive=true;const fixture=GameSaveSerializer.serialize(player),rows=[];
    for(let i=0;i<3;i++){
     GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
     const before=snap(),obs=observe(()=>reaction.combineReagents()),after=snap();
     const ps=obs.calls.filter(x=>x.name==="poissonDistribution"),n=ps[0]?.result;
     const times=1+n;
     rows.push({before,after,calls:obs.calls,n,times,
      valid:before.active&&before.unlocked&&before.time===5000&&before.inf===5000&&before.product===4900&&before.cap===25000&&near(before.u,.5)&&near(before.production,1.5)&&near(before.yield,1),
      route:ps.length===1&&near(Number(ps[0].args[0]),1)&&count(obs.calls,"fastRandom")===1&&count(obs.calls,"poissonDistributionPTRD")===0,
      support:Number.isInteger(n)&&n>=0,
      accounting:times<=8&&near(before.time-after.time,11*times)&&near(before.inf-after.inf,4*times)&&near(after.product-before.product,1.5*times),
      unchanged:JSON.stringify(before.seeds)===JSON.stringify(after.seeds)});
    }
    return {inactive:{before:inactiveBefore,after:inactiveAfter,calls:inactive.calls},rows,
     checks:{fixture:rows.every(r=>r.valid),count:rows.length===3,fullYieldScope:rows.every(r=>r.times<=8)},
     comparisons:{inactiveGuard:inactive.calls.length===0&&JSON.stringify(inactiveBefore)===JSON.stringify(inactiveAfter),
      poissonSmall:rows.every(r=>r.route&&r.support),resources:rows.every(r=>r.accounting),seeds:rows.every(r=>r.unchanged)}};
   }
   if(c.id==="G1R"){
    // Invoke actual reward/reset operation, not a copy of its formula or the glyph-selection UI.
    player.realities=1;player.reality.seed=123456789;player.reality.initialSeed=123456789;
    player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");
    player.records.thisReality.maxEP=new Decimal("1e4000");
    player.records.thisReality.time=10000;player.records.thisReality.realTime=10000;
    Achievement(154).unlock();
    player.celestials.effarig.unlockBits|=1<<EffarigUnlock.eternity.id;
    player.celestials.enslaved.storedReal=100000;
    const fixture=GameSaveSerializer.serialize(player),rows=[];
    for(let i=0;i<3;i++){
     GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
     Enslaved.boostReality=true;
     const guard={available:isRealityAvailable(),unlocked:Enslaved.isUnlocked,amplify:Enslaved.canAmplify,ratio:Enslaved.realityBoostRatio,
      effect:Achievement(154).effectOrDefault(0)};
     const props=getRealityProps(false,true);
     const before={realities:String(Currency.realities.value),pp:String(Currency.perkPoints.value),rm:Currency.realityMachines.value.toString(),seeds:seeds()};
     if(!guard.available||!guard.unlocked||!guard.amplify||guard.ratio!==10||guard.effect!==.1||props.simulatedRealities!==9)throw Error("Reality fixture guard: "+JSON.stringify({guard,simulated:props.simulatedRealities}));
     const observation=observe(()=>finishProcessReality(props));GameIntervals.stop();
     const after={realities:String(Currency.realities.value),pp:String(Currency.perkPoints.value),rm:Currency.realityMachines.value.toString(),seeds:seeds()};
     const bn=observation.calls.filter(x=>x.name==="binomialDistribution"),multiplier=props.simulatedRealities+1,bonus=bn[0]?.result;
     const gainedRM=props.gainedRM.toString();
     rows.push({guard,props:{simulatedRealities:props.simulatedRealities,gainedRM},before,after,calls:observation.calls,multiplier,bonus,
      route:bn.length===1&&bn[0].args[0]===10&&bn[0].args[1]===.1&&count(observation.calls,"fastRandom")===1,
      support:Number.isInteger(bonus)&&bonus>=0&&bonus<=multiplier,
      reward:decEq(new Decimal(after.realities).minus(before.realities),multiplier+bonus)&&decEq(new Decimal(after.pp).minus(before.pp),multiplier+bonus),
      rm:decEq(new Decimal(after.rm).minus(before.rm),new Decimal(gainedRM).times(multiplier))});
    }
    return {rows,checks:{count:rows.length===3,guard:rows.every(r=>r.guard.available&&r.guard.unlocked&&r.guard.amplify&&r.guard.effect===.1&&r.multiplier===10)},
     comparisons:{binomial:rows.every(r=>r.route&&r.support),rewardAndPP:rows.every(r=>r.reward),RMPreservedFormula:rows.every(r=>r.rm)}};
   }
   if(c.id==="G1N"&&c.phase==="warm"){
    const first=observe(()=>normalDistribution(10,2));
    const uniforms=first.calls.filter(x=>x.name==="fastRandom").map(x=>x.result);
    if(uniforms.length<2||uniforms.length%2!==0)throw Error("Unexpected first normal draws");
    const u=2*uniforms.at(-2)-1,v=2*uniforms.at(-1)-1,mag=u*u+v*v;
    const factor=Math.sqrt(-2*Math.log(mag)/mag),spare=v*factor;
    const invalid=observe(()=>normalDistribution("invalid",2));
    GameStorage.save(true);GameIntervals.stop();
    const saved=localStorage.getItem(GameStorage.localStorageKey);
    if(!saved)throw Error("Checkpoint missing");
    const root=GameSaveSerializer.deserialize(saved),slot=root.saves[root.current];
    GameStorage.load();GameIntervals.stop();
    const second=observe(()=>normalDistribution(100,3));
    const third=observe(()=>normalDistribution(0,1));
    const stored=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey));
    return {first,invalid,second,third,spare,predFirst:10+2*u*factor,predSecond:100+3*spare,slot:root.current,
     saveUnchanged:GameSaveSerializer.serialize(stored)===GameSaveSerializer.serialize(root),savedKeys:Object.keys(slot).filter(k=>/rng|random|seed|spare/i.test(k)),
     savedGlyphSeed:slot.reality.seed,checkpoint:saved,
     checks:{firstDraws:uniforms.length>=2&&uniforms.length%2===0,validPair:mag>0&&mag<1,checkpoint:!!slot},
     comparisons:{firstMath:near(first.value,10+2*u*factor,1e-12),invalidNoDraw:invalid.value==="NaN"&&count(invalid.calls,"fastRandom")===0,
      warmPending:count(second.calls,"fastRandom")===0&&near(second.value,100+3*spare,1e-12),nextDraws:count(third.calls,"fastRandom")>=2}};
   }
   if(c.id==="G1N"&&c.phase==="fresh"){
    const raw=localStorage.getItem(GameStorage.localStorageKey);
    const fresh=observe(()=>normalDistribution(100,3));
    return {fresh,checkpointMatches:raw===c.checkpoint,fastDraws:count(fresh.calls,"fastRandom"),
     checks:{sameCheckpoint:raw===c.checkpoint},comparisons:{freshDrawsNewPair:count(fresh.calls,"fastRandom")>=2}};
   }
  }finally{EventHub.logic.offAll(target);GameIntervals.stop();Date.now=realNow;}
 },config);}
 for(const id of ["G1P","G1A","G1R"])await scenario(browser,id,"G1 bounded actual consumer "+id,page=>evaluate(page,{id}));
 await scenario(browser,"G1N","Statistical Normal: pending pair and same-session vs fresh document",async page=>{
  const warm=await evaluate(page,{id:"G1N",phase:"warm"});
  const checkpoint=warm.checkpoint;delete warm.checkpoint;
  await ready(page);
  const fresh=await evaluate(page,{id:"G1N",phase:"fresh",checkpoint});
  return {warm,fresh,checks:{...warm.checks,...fresh.checks},comparisons:{...warm.comparisons,...fresh.comparisons}};
 });
};