// C03 read-only focal checks; synthetic contexts, no RNG injection or engine changes.
module.exports=async function(browser,scenario){
 for(const config of [{id:"D1A",n:0,T:30,fast:true},{id:"D1B",n:1,T:30,fast:true},{id:"D2",n:1,T:60,fast:false}]){
 await scenario(browser,config.id,"Deterministic partition audit",page=>page.evaluate(async c=>{
  const clock=Date.now(),original=Date.now,target={};Date.now=()=>clock;GameIntervals.stop();
  try{
   player.options.offlineProgress=false;player.options.offlineTicks=1000;player.auto.autobuyersOn=false;
   player.replicanti.unl=false;player.lastUpdate=clock;
   Currency.antimatter.value=new Decimal(90);
   AntimatterDimension(1).bought=10;AntimatterDimension(1).amount=new Decimal(10);
   AntimatterDimension(2).bought=c.n;AntimatterDimension(2).amount=new Decimal(c.n);
   const fixture=GameSaveSerializer.serialize(player),rows={};
   const snap=()=>({am:Currency.antimatter.value.toString(),a1:AntimatterDimension(1).amount.toString(),a2:AntimatterDimension(2).amount.toString(),b:AntimatterDimensions.all.map(d=>d.bought),
    real:player.records.realTimePlayed,game:player.records.totalTimePlayed,ip:Currency.infinityPoints.value.toString(),ep:Currency.eternityPoints.value.toString(),
    k:AntimatterDimension(1).productionPerSecond.div(AntimatterDimension(1).amount).toNumber(),a:AntimatterDimension(2).productionPerSecond.toNumber()/10,
    high:AntimatterDimensions.all.slice(2).map(d=>d.amount.toString()),seed:player.reality.seed});
   for(const mode of ["online","offline"]){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();const before=snap(),trace=[];
    let coeff=true,speed=true,discrete=true;
    EventHub.logic.on(GAME_EVENT.GAME_TICK_AFTER,()=>{
     const x=snap();trace.push(Time.unscaledDeltaTime.totalMilliseconds);
     coeff=coeff&&Math.abs(x.k-2)<1e-12&&Math.abs(x.a-c.n*.1)<1e-12;
     speed=speed&&Math.abs(Time.deltaTimeMs-Time.unscaledDeltaTime.totalMilliseconds)<1e-9;
     discrete=discrete&&JSON.stringify(x.b)===JSON.stringify(before.b)&&JSON.stringify(x.high)===JSON.stringify(before.high)&&x.ip===before.ip&&x.ep===before.ep&&x.seed===before.seed;
    },target);
    if(mode==="online"){for(let i=0;i<c.T*20;i++)gameLoop(50);}
    else {simulateTime(c.T,false,c.fast);
     if(!c.fast){for(let i=0;i<3000&&!GameUI.notify.showBlackHoles;i++)await new Promise(r=>setTimeout(r,10));}
    }
    GameIntervals.stop();EventHub.logic.offAll(target);const after=snap();
    const S=trace.reduce((s,dt)=>s+(dt/1000)**2,0),sum=trace.reduce((s,dt)=>s+dt,0);
    const pred=2*(10*c.T+c.n*.1*(c.T*c.T+S)/2);
    const gain=new Decimal(after.am).minus(before.am),tol=Math.max(1e-10,1e-10*Math.abs(pred));
    rows[mode]={before,after,n:trace.length,sum,S,first:trace[0],last:trace.at(-1),coeff,speed,discrete,pred,gain:gain.toString(),tol,
     checks:{orac:gain.minus(pred).abs().lte(tol),ad1:new Decimal(after.a1).minus(10+c.n*.1*c.T).abs().lte(1e-10),
      time:Math.abs(sum-c.T*1000)<=1e-6&&Math.abs(after.real-before.real-c.T*1000)<=1e-6&&Math.abs(after.game-before.game-c.T*1000)<=1e-6}};
   }
   const o=rows.online,f=rows.offline,delta=new Decimal(f.gain).minus(o.gain);
   return {rows,delta:delta.toString(),deltaPercent:delta.div(o.gain).times(100).toNumber(),
    checks:{sameInitial:JSON.stringify(o.before)===JSON.stringify(f.before),coeff:o.coeff&&f.coeff,speed:o.speed&&f.speed,counts:o.n===c.T*20&&f.n===(c.fast?50:1000)},
    comparisons:{oracle:o.checks.orac&&f.checks.orac,ad1:o.checks.ad1&&f.checks.ad1,time:o.checks.time&&f.checks.time,discrete:o.discrete&&f.discrete,
     partitionDelta:delta.abs().lte(Math.abs(f.pred-o.pred)+f.tol+o.tol)}};
  }finally{GameIntervals.stop();EventHub.logic.offAll(target);Date.now=original;}
 },config));
 }
 await scenario(browser,"T1","Black Hole phase, time and offline tick residual",page=>page.evaluate(()=>{
  const clock=Date.now(),original=Date.now,target={};Date.now=()=>clock;GameIntervals.stop();
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.replicanti.unl=false;player.lastUpdate=clock;
   player.blackHole[0].unlocked=true;player.blackHole[1].unlocked=false;player.blackHolePause=false;player.blackHoleAutoPauseMode=0;
   player.records.realTimePlayed=100000;player.blackHolePauseTime=0;
   const b=BlackHole(1),interval=b.interval,duration=b.duration,power=b.power,T=duration+10;
   player.blackHole[0].active=false;player.blackHole[0].phase=interval-5;player.blackHole[0].activations=0;
   const fixture=GameSaveSerializer.serialize(player),rows={};
   const integral=t=>t+Math.max(0,Math.min(duration,t-5))*(power-1);
   const expected=integral(T)*1000;
   const snap=()=>({phase:b.phase,active:b.isActive,activations:player.blackHole[0].activations,real:player.records.realTimePlayed,game:player.records.totalTimePlayed,accel:BlackHoles.unpauseAccelerationFactor,power:b.power,interval:b.interval,duration:b.duration});
   for(const mode of ["online","offline"]){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();const before=snap(),trace=[];
    EventHub.logic.on(GAME_EVENT.GAME_TICK_AFTER,()=>trace.push([Time.unscaledDeltaTime.totalMilliseconds,Time.deltaTimeMs,b.phase,b.isActive,player.blackHole[0].activations]),target);
    if(mode==="online")for(let i=0;i<Math.round(T*20);i++)gameLoop(50);
    else simulateTime(T,false,true);
    EventHub.logic.offAll(target);GameIntervals.stop();
    const after=snap();let real=0,game=0,residual=0,trans=0,active=before.active;
    for(let i=0;i<trace.length;i++){const [dt,g,,a]=trace[i];if(a!==active){trans++;active=a;}
     if(i<trace.length-1&&mode==="offline"){const remain=expected-integral(real/1000)*1000;residual=Math.max(residual,Math.abs(g*(trace.length-i)/remain-1));}
     real+=dt;game+=g;
    }
    rows[mode]={before,after,n:trace.length,real,game,residual,trans,trace:mode==="offline"?trace:trace.filter((x,i)=>i===0||i===trace.length-1||x[3]!==trace[i-1][3])};
   }
   const o=rows.online,f=rows.offline,close=(a,b)=>Math.abs(a-b)<=Math.max(1e-6,1e-12*Math.abs(b));
   return {interval,duration,power,T,expected,rows,checks:{initial:JSON.stringify(o.before)===JSON.stringify(f.before),grid:Math.abs(duration*20-Math.round(duration*20))<1e-9,
    stable:o.before.accel===1&&f.before.accel===1&&o.after.power===power&&f.after.power===power,counts:o.n===Math.round(T*20)&&f.n===50},
    comparisons:{real:[o,f].every(x=>close(x.real,T*1000)&&close(x.after.real-x.before.real,T*1000)),
     game:[o,f].every(x=>close(x.game,expected)&&close(x.after.game-x.before.game,expected)),
     phase:[o,f].every(x=>close(x.after.phase*1000,5000)&&!x.after.active&&x.after.activations===1&&x.trans===2),
     searchResidual:f.residual<1e-4}};
  }finally{GameIntervals.stop();EventHub.logic.offAll(target);Date.now=original;}
 }));
 for(const c of [{id:"R1",interval:1000,chance:.01},{id:"R2",interval:100,chance:.01}]){
 await scenario(browser,c.id,"Replication regime trace (not empirical equivalence)",page=>page.evaluate(c=>{
  const clock=Date.now(),original=Date.now,target={};Date.now=()=>clock;GameIntervals.stop();
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   player.replicanti.unl=true;player.replicanti.amount=new Decimal(10);player.replicanti.chance=c.chance;
   player.replicanti.interval=c.interval;player.replicanti.timer=0;player.replicanti.boughtGalaxyCap=0;player.replicanti.galaxies=0;
   const fixture=GameSaveSerializer.serialize(player),rows={};
   const snap=()=>({amount:Replicanti.amount.toString(),timer:player.replicanti.timer,chance:player.replicanti.chance,interval:getReplicantiInterval(false).toNumber(),
    galaxies:player.replicanti.galaxies,seed:player.reality.seed});
   for(const mode of ["online","offline"]){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();const before=snap(),trace=[];let pending;
    EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_BEFORE,()=>{
     const x=snap(),dt=Time.deltaTimeMs,events=Decimal.divide(dt+x.timer,x.interval).floor().toNumber();
     const regime=events>=100||(new Decimal(x.amount).times(x.chance).gte(10)&&events>=1)?"continuous":events>1?"batch":events===1?"single":"none";
     pending={dt,events,regime,before:x};
    },target);
    EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_AFTER,()=>trace.push({...pending,after:snap()}),target);
    if(mode==="online"){for(let i=0;i<604;i++)gameLoop(50);}
    else simulateTime(30.2,false,true);
    GameIntervals.stop();EventHub.logic.offAll(target);const after=snap();
    const counts={none:0,single:0,batch:0,continuous:0};
    for(const t of trace)counts[t.regime]++;
    rows[mode]={before,after,n:trace.length,counts,events:trace.reduce((s,t)=>s+t.events,0),sum:trace.reduce((s,t)=>s+t.dt,0),
     valid:trace.every(t=>t.before.interval===c.interval&&t.before.chance===c.chance&&t.after.seed===before.seed&&t.after.galaxies===0&&new Decimal(t.after.amount).gte(t.before.amount)),
     active:trace.filter(t=>t.events>0).map(t=>[t.events,t.regime,t.before.amount,t.after.amount,t.before.timer,t.after.timer])};
   }
   const o=rows.online,f=rows.offline;
   return {rows,checks:{sameInitial:JSON.stringify(o.before)===JSON.stringify(f.before),counts:o.n===604&&f.n===50,valid:o.valid&&f.valid,
    duration:[o,f].every(x=>Math.abs(x.sum-30200)<=1e-6)},
    comparisons:c.id==="R1"?{sameKernelTrace:[o,f].every(x=>x.counts.single===30&&x.events===30&&x.counts.batch===0&&x.counts.continuous===0),timer:[o,f].every(x=>Math.abs(x.after.timer-200)<=1e-6)}:
    {distinctRegimes:o.counts.batch===0&&f.counts.batch>0}};
  }finally{GameIntervals.stop();EventHub.logic.offAll(target);Date.now=original;}
 },c));
 }
};