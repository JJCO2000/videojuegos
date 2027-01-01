// C03-R2 residual: observe real replication events without replacing/wrapping RNG.
// A route label is reconstructed from the real event inputs and the inspected source,
// not from an injected random draw. All fixtures are disposable, no saved account used.
module.exports=async function(browser,scenario){
 const cases=[
  {id:"R2P",initial:10,p:.2,interval:100,T:30},
  {id:"R2C",initial:50,p:.2,interval:100,T:30},
  {id:"R2K",initial:10,p:.01,interval:5,T:30.2}
 ];
 for(const c of cases)await scenario(browser,c.id,"C03 R2 residual: "+c.id,page=>page.evaluate(c=>{
  const clock=Date.now(),original=Date.now,target={};Date.now=()=>clock;GameIntervals.stop();
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   player.replicanti.unl=true;player.replicanti.amount=new Decimal(c.initial);
   player.replicanti.chance=c.p;player.replicanti.interval=c.interval;player.replicanti.timer=0;
   player.replicanti.boughtGalaxyCap=0;player.replicanti.galaxies=0;
   const fixture=GameSaveSerializer.serialize(player),rows={};
   const snap=()=>({amount:Replicanti.amount.toString(),timer:player.replicanti.timer,chance:player.replicanti.chance,
    interval:getReplicantiInterval(false).toNumber(),galaxies:player.replicanti.galaxies,seed:player.reality.seed,
    ip:Currency.infinityPoints.value.toString(),ep:Currency.eternityPoints.value.toString()});
   const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;
   const rel=(actual,pred)=>new Decimal(actual).minus(pred).abs().lte(Decimal.max(1e-10,new Decimal(pred).abs().times(1e-10)));
   for(const mode of ["online","offline"]){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
    const before=snap(),trace=[];let pending;
    EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_BEFORE,()=>{
     const x=snap(),dt=Time.deltaTimeMs;
     const ticks=Decimal.divide(dt+x.timer,x.interval),events=ticks.floor().toNumber(),
       frac=ticks.minus(ticks.floor()).toNumber(),avg=new Decimal(x.amount).times(x.chance).toNumber();
     const trigger=events>=100?"count":avg>=10&&events>=1?"amount":null;
     const regime=trigger?"continuous":events>1?"batch":events===1?"single":"none";
     const lambda=regime==="batch"?Math.floor(events*Math.log2(1+x.chance)):0;
     const residualBinom=regime==="batch"?events-lambda/Math.log2(1+x.chance):null;
     const q=regime==="batch"?Math.floor(residualBinom):null;
     const leftover=regime==="batch"?residualBinom-q:0;
     const expectedTimer=events>=100?0:(frac+leftover)*x.interval;
     const conditionalMean=regime==="batch"?new Decimal(x.amount).times(Math.exp(lambda)).times(Decimal.pow(1+x.chance,q)).toString():
       new Decimal(x.amount).times(Decimal.pow(1+x.chance,events)).toString();
     pending={dt,events,frac,avg,trigger,regime,lambda,q,leftover,expectedTimer,conditionalMean,before:x};
    },target);
    EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_AFTER,()=>trace.push({...pending,after:snap()}),target);
    if(mode==="online"){for(let i=0;i<Math.round(c.T*20);i++)gameLoop(50);}
    else simulateTime(c.T,false,true);
    GameIntervals.stop();EventHub.logic.offAll(target);
    const after=snap(),counts={none:0,single:0,batch:0,continuous:0},triggers={count:0,amount:0};
    let sum=0,discard=0,used=0,maxError=0,timerOK=true,continuousOK=true;
    const transitions=[],nondegenerate=[];let prev=null;
    for(const [i,t] of trace.entries()){
      sum+=t.dt;counts[t.regime]++;if(t.trigger)triggers[t.trigger]++;
      if(t.events>=100)discard+=t.frac*t.before.interval;
      used+=t.events-t.leftover;
      timerOK=timerOK&&near(t.after.timer,t.expectedTimer);
      if(t.regime==="continuous"){
       const pred=new Decimal(t.conditionalMean),error=new Decimal(t.after.amount).minus(pred).abs().div(pred).toNumber();
       maxError=Math.max(maxError,error);continuousOK=continuousOK&&rel(t.after.amount,pred);
      }
      if(t.regime==="batch"&&t.lambda>0)nondegenerate.push(i);
      if(t.regime!=="none"&&t.regime!==prev){transitions.push({i,elapsed:sum-t.dt,regime:t.regime,trigger:t.trigger,amount:t.before.amount,avg:t.avg,events:t.events});prev=t.regime;}
    }
    const firstWindow=mode==="online"?trace.slice(0,Math.round(c.T*1000/50/50)):trace.slice(0,1);
    const totalEvents=trace.reduce((s,t)=>s+t.events,0);
    const accounted=used*c.interval+after.timer-before.timer+discard;
    rows[mode]={before,after,n:trace.length,sum,counts,triggers,nondegenerate,transitions,totalEvents,used,discard,accounted,maxError,
     timerOK,continuousOK,valid:trace.every(t=>t.before.interval===c.interval&&t.before.chance===c.p&&t.dt>0&&
      t.after.seed===before.seed&&t.after.galaxies===0&&t.after.ip===before.ip&&t.after.ep===before.ep&&
      new Decimal(t.after.amount).gte(t.before.amount)&&new Decimal(t.after.amount).lt("1e100")),
     firstWindow:{elapsed:firstWindow.reduce((s,t)=>s+t.dt,0),events:firstWindow.reduce((s,t)=>s+t.events,0),
      amount:firstWindow.at(-1).after.amount,timer:firstWindow.at(-1).after.timer,trace:firstWindow},
     trace:trace.filter(t=>t.events>0).map(t=>[t.dt,t.events,t.regime,t.trigger,t.lambda,t.q,t.leftover,t.before.amount,t.after.amount,t.before.timer,t.after.timer])};
   }
   const o=rows.online,f=rows.offline,ideal=n=>new Decimal(c.initial).times(Decimal.pow(1+c.p,n)).toString();
   const first=f.firstWindow.trace[0];
   let comparisons={timers:o.timerOK&&f.timerOK,accounting:near(o.accounted,c.T*1000)&&near(f.accounted,c.T*1000),
    continuousPerTick:o.continuousOK&&f.continuousOK};
   if(c.id==="R2P")Object.assign(comparisons,{
    nondegenerate:first.regime==="batch"&&first.lambda===1&&first.q===2&&f.nondegenerate.length>0,
    alignedFirstWindow:near(o.firstWindow.elapsed,600)&&near(f.firstWindow.elapsed,600)&&o.firstWindow.events===6&&f.firstWindow.events===6,
    transitions:[o,f].every(x=>x.transitions.some(t=>t.regime==="continuous"&&t.trigger==="amount")&&x.transitions[0].regime!=="continuous"),
    firstResidual:near(first.after.timer,19.82159830760688)
   });
   if(c.id==="R2C")Object.assign(comparisons,{
    threshold:[o,f].every(x=>x.triggers.amount>0&&x.counts.single===0&&x.counts.batch===0&&x.triggers.count===0),
    counts:o.totalEvents===300&&f.totalEvents===300,
    endpoint:[o,f].every(x=>rel(x.after.amount,ideal(300))),
    sameEndpoint:rel(o.after.amount,f.after.amount)
   });
   if(c.id==="R2K")Object.assign(comparisons,{
    countTrigger:first.trigger==="count"&&first.avg<10&&f.triggers.count===50&&o.triggers.count===0,
    countPolicy:o.totalEvents===6040&&f.totalEvents===6000,
    discardedTime:near(f.discard,200)&&near(o.discard,0),
    offlineEndpoint:rel(f.after.amount,ideal(6000))
   });
   return {config:c,rows,ideals:{online:ideal(o.totalEvents),offline:ideal(f.totalEvents),firstWindowOnline:ideal(o.firstWindow.events),
    firstWindowOfflineConditional:first.conditionalMean},checks:{sameInitial:JSON.stringify(o.before)===JSON.stringify(f.before),
    fixture:o.before.amount===String(c.initial)&&o.before.interval===c.interval&&o.before.chance===c.p&&o.before.timer===0,
    valid:o.valid&&f.valid,counts:o.n===Math.round(c.T*20)&&f.n===50,duration:near(o.sum,c.T*1000)&&near(f.sum,c.T*1000)},comparisons};
  }finally{GameIntervals.stop();EventHub.logic.offAll(target);Date.now=original;}
 },c));
};