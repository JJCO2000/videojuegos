// P1.2.4: real browser, synthetic saves, fixed wall clock only; no RNG replacement.
// checks = fixture integrity; comparisons = original acceptance assertions (may expose defects).
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("C201","C02 replay and online/offline identical partition, exact Decimal trajectory",()=>{
  GameIntervals.stop();const realNow=Date.now, clock=realNow();
  Date.now=()=>clock;
  const target={};
  try {
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   player.reality.seed=123456789;player.reality.initialSeed=123456789;player.reality.secondGaussian=1e6;
   player.reality.musicSeed=987654321;player.reality.musicSecondGaussian=1e6;
   player.replicanti.unl=false;player.lastUpdate=clock;
   Currency.antimatter.value=new Decimal(90);
   AntimatterDimension(1).bought=10;AntimatterDimension(1).amount=new Decimal(10);
   AntimatterDimension(2).bought=1;AntimatterDimension(2).amount=new Decimal(1);
   const fixture=GameSaveSerializer.serialize(player);
   const dec=x=>[x.m,x.e,x.toString()];
   const snap=()=>({am:dec(Currency.antimatter.value),ip:dec(Currency.infinityPoints.value),
    ep:dec(Currency.eternityPoints.value),inf:dec(Currency.infinities.value),et:dec(Currency.eternities.value),
    ad:AntimatterDimensions.all.map(d=>[d.bought,dec(d.amount),d.costBumps]),
    real:player.records.realTimePlayed,game:player.records.totalTimePlayed,
    infTime:player.records.thisInfinity.time,infReal:player.records.thisInfinity.realTime,
    etTime:player.records.thisEternity.time,etReal:player.records.thisEternity.realTime,
    realityTime:player.records.thisReality.time,realityReal:player.records.thisReality.realTime,
    backup:player.backupTimer,rep:[dec(player.replicanti.amount),player.replicanti.timer],
    seed:[player.reality.seed,player.reality.secondGaussian,player.reality.musicSeed,player.reality.musicSecondGaussian],
    lastUpdate:player.lastUpdate});
   const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   const cases={};
   for(const kind of ["onlineA","onlineB","offlineSame"]){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
    const initial=snap(),trajectory=[];
    EventHub.logic.on(GAME_EVENT.GAME_TICK_AFTER,()=>trajectory.push({dt:Time.unscaledDeltaTime.totalMilliseconds,state:snap()}),target);
    if(kind==="offlineSame")simulateTime(2.5,false,true);
    else {let remaining=2.5;for(let i=50;i>0;i--){const diff=remaining/i;gameLoop(1000*diff);remaining-=diff;}}
    EventHub.logic.offAll(target);GameIntervals.stop();
    cases[kind]={initial,trajectory,final:snap()};
   }
   const a=cases.onlineA,b=cases.onlineB,c=cases.offlineSame;
   const mismatch=(x,y)=>x.trajectory.findIndex((v,i)=>!same(v,y.trajectory[i]));
   const checks={sameInitial:same(a.initial,b.initial)&&same(a.initial,c.initial),
    ticks:[a,b,c].every(x=>x.trajectory.length===50),
    identicalPartition:same(a.trajectory.map(x=>x.dt),c.trajectory.map(x=>x.dt)),
    positive:[a,b,c].every(x=>new Decimal(x.final.am[2]).gt(x.initial.am[2]))};
   const compact=Object.fromEntries(Object.entries(cases).map(([k,v])=>[k,{initial:v.initial,final:v.final,
    trace:v.trajectory.map(t=>[t.dt,t.state.am[2],t.state.ad[0][1][2],t.state.infTime,t.state.seed[0]])}]));
   const ri=mismatch(a,b),oi=mismatch(a,c);
   return {clock,cases:compact,firstMismatch:{replay:ri,offline:oi},
    mismatchDetails:{replay:ri<0?null:[a.trajectory[ri],b.trajectory[ri]],offline:oi<0?null:[a.trajectory[oi],c.trajectory[oi]]},checks,
    comparisons:{replayExact:same(a.trajectory,b.trajectory)&&same(a.final,b.final),
     offlineTickExact:same(a.trajectory,c.trajectory),offlineFinalExact:same(a.final,c.final)}};
  } finally {EventHub.logic.offAll(target);GameIntervals.stop();Date.now=realNow;}
 });
 await run("C202","C02/C05 stochastic Replicanti: identical serialized state, seed and wall clock, actual binomial path",()=>{
  GameIntervals.stop();const realNow=Date.now,clock=realNow();Date.now=()=>clock;
  const target={};
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   player.reality.seed=123456789;player.reality.secondGaussian=1e6;
   player.reality.musicSeed=987654321;player.reality.musicSecondGaussian=1e6;
   player.replicanti.unl=true;player.replicanti.amount=new Decimal(10);
   player.replicanti.chance=0.5;player.replicanti.interval=1000;player.replicanti.timer=0;
   player.replicanti.boughtGalaxyCap=0;player.replicanti.galaxies=0;
   const fixture=GameSaveSerializer.serialize(player),rows=[];
   let observed=0;
   EventHub.logic.on(GAME_EVENT.REPLICANTI_TICK_AFTER,()=>observed++,target);
   for(let i=0;i<16;i++){
    GameStorage.loadPlayerObject(GameSaveSerializer.deserialize(fixture));GameIntervals.stop();
    const interval=getReplicantiInterval(false).toNumber();
    const before={amount:Replicanti.amount.toString(),chance:player.replicanti.chance,interval,timer:player.replicanti.timer,
     seed:player.reality.seed,gaussian:player.reality.secondGaussian,time:player.lastUpdate};
    const count=observed;gameLoop(interval);
    const after={amount:Replicanti.amount.toString(),timer:player.replicanti.timer,seed:player.reality.seed,gaussian:player.reality.secondGaussian};
    rows.push({before,after,ticks:observed-count});
   }
   const distinct=[...new Set(rows.map(r=>r.after.amount))];
   return {clock,rows,distinct,checks:{identicalInputs:rows.every(r=>JSON.stringify(r.before)===JSON.stringify(rows[0].before)),
    actualTicks:rows.every(r=>r.ticks===1),lowExpected:rows.every(r=>r.before.amount==="10"&&r.before.chance===0.5&&r.before.timer===0),
    amountsValid:rows.every(r=>new Decimal(r.after.amount).gte(10)&&new Decimal(r.after.amount).lte(20)),
    playerSeedUnchanged:rows.every(r=>r.before.seed===r.after.seed&&r.before.gaussian===r.after.gaussian)},
    comparisons:{sameSerializedStateTrajectory:distinct.length===1}};
  } finally{EventHub.logic.offAll(target);GameIntervals.stop();Date.now=realNow;}
 });
 await run("C203","C05 real glyph RNG checkpoint, pending Gaussian, actual save/load and fake/music isolation",()=>{
  GameIntervals.stop();const realNow=Date.now,clock=realNow();Date.now=()=>clock;
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   player.reality.initialSeed=123456789;player.reality.seed=123456789;player.reality.secondGaussian=1e6;
   player.reality.musicSeed=987654321;player.reality.musicSecondGaussian=1e6;
   GlyphGenerator.fakeSeed=314159265;GlyphGenerator.fakeSecondGaussian=1e6;
   player.records.bestReality.glyphLevel=100;
   const state=()=>({initial:player.reality.initialSeed,real:player.reality.seed,gaussian:player.reality.secondGaussian,
    music:player.reality.musicSeed,musicGaussian:player.reality.musicSecondGaussian});
   const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   const level={actualLevel:100,rawLevel:100};
   const prefix=new GlyphGenerator.RealGlyphRNG();const first=prefix.normal();prefix.finalize();
   const prefixMusic=new GlyphGenerator.MusicGlyphRNG();const musicFirst=prefixMusic.normal();prefixMusic.finalize();
   const checkpoint=state();
   GameStorage.save(true);GameIntervals.stop();
   const root=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey));
   const saved=root.saves[root.current].reality;
   const savedState={initial:saved.initialSeed,real:saved.seed,gaussian:saved.secondGaussian,music:saved.musicSeed,musicGaussian:saved.musicSecondGaussian};
   function continuation(){
    const rng=new GlyphGenerator.RealGlyphRNG();
    const vals=[rng.normal(),rng.uniform(),rng.normal(),rng.uniform(),rng.normal()];rng.finalize();
    const glyph=GlyphGenerator.randomGlyph(level);
    return {vals,glyph,final:state()};
   }
   function musicContinuation(){
    const rng=new GlyphGenerator.MusicGlyphRNG();
    const vals=[rng.normal(),rng.uniform(),rng.normal()];rng.finalize();
    return {vals,final:state()};
   }
   const a=continuation(),musicA=musicContinuation();
   GameStorage.load();GameIntervals.stop();const restored=state();
   const b=continuation(),musicB=musicContinuation();
   GameStorage.load();GameIntervals.stop();const beforeCos=state();
   const fakeBefore=[GlyphGenerator.fakeSeed,GlyphGenerator.fakeSecondGaussian];
   const fake=new GlyphGenerator.FakeGlyphRNG();
   const fakeGlyph=GlyphGenerator.randomGlyph(level,fake);fake.finalize();
   const afterFake=state(),fakeAfter=[GlyphGenerator.fakeSeed,GlyphGenerator.fakeSecondGaussian];
   const musicGlyph=GlyphGenerator.musicGlyph(),afterMusic=state();
   const c=continuation();
   const domain=x=>[x.initial,x.real,x.gaussian];
   return {clock,first,musicFirst,checkpoint,savedState,restored,a,b,musicA,musicB,
    beforeCos,afterFake,afterMusic,fakeBefore,fakeAfter,fakeGlyph,musicGlyph,c,
    checks:{pendingGaussian:checkpoint.gaussian!==1e6&&checkpoint.musicGaussian!==1e6,
     localSaveExists:!!saved,realGlyphFinite:Number.isFinite(a.glyph.strength),fakeConsumed:!same(fakeBefore,fakeAfter),
     musicConsumed:!same([beforeCos.music,beforeCos.musicGaussian],[afterMusic.music,afterMusic.musicGaussian])},
    comparisons:{serializedAllSeeds:same(checkpoint,savedState),restoredAllSeeds:same(checkpoint,restored),
     exactRealContinuation:same(a,b),exactMusicContinuation:same(musicA,musicB),
     fakeDoesNotTouchPersistedRNG:same(beforeCos,afterFake),musicDoesNotTouchReal:same(domain(beforeCos),domain(afterMusic)),
     cosmeticDoesNotChangeDomainSequence:same(a.vals,c.vals)&&same(a.glyph,c.glyph)&&same(domain(a.final),domain(c.final))}};
  }finally{GameIntervals.stop();Date.now=realNow;}
 });
 await run("C204","C08 persistent, transient and derived load invariants plus real Eternity reset",()=>{
  GameIntervals.stop();const realNow=Date.now,clock=realNow();Date.now=()=>clock;
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   player.options.updateRate=40;player.reality.seed=123456789;player.reality.secondGaussian=0.25;
   player.reality.musicSeed=987654321;player.reality.musicSecondGaussian=-0.5;
   player.challenge.normal.bestTimes=player.challenge.normal.bestTimes.map((_,i)=>1000*(i+1));
   player.records.recentEternities.forEach(r=>{r[1]=2000;});
   player.records.recentInfinities.forEach(r=>{r[0]=60000;r[2]=new Decimal(7);});
   Currency.eternityPoints.value=new Decimal(123);
   Currency.infinityPoints.value=new Decimal(456);
   AntimatterDimension(1).bought=10;AntimatterDimension(1).amount=new Decimal(10);
   const dec=x=>[x.m,x.e,x.toString()];
   const persistent=()=>({seed:player.reality.seed,g:player.reality.secondGaussian,music:player.reality.musicSeed,mg:player.reality.musicSecondGaussian,
    ep:dec(Currency.eternityPoints.value),ip:dec(Currency.infinityPoints.value),bought:AntimatterDimension(1).bought,
    bestTimes:[...player.challenge.normal.bestTimes],recent:player.records.recentInfinities.map(r=>[r[0],r[2].toString()]),updateRate:player.options.updateRate});
   const derived=()=>({worst:GameCache.worstChallengeTime.value,sum:GameCache.challengeTimeSum.value,
    avg:GameCache.averageRealTimePerEternity.value,rate:GameCache.bestRunIPPM.value.toString()});
   const independent=()=>({worst:Math.max(...player.challenge.normal.bestTimes),sum:player.challenge.normal.bestTimes.reduce((a,b)=>a+b,0),
    avg:player.records.recentEternities.reduce((a,r)=>a+r[1],0)/(1000*player.records.recentEternities.length),
    rate:player.records.recentInfinities.map(r=>ratePerMinute(r[2],r[0])).reduce((a,b)=>Decimal.max(a,b)).toString()});
   const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   const checkpoint=persistent();
   GameStorage.save(true);GameIntervals.stop();
   // Warm deliberately different cached values from a different in-memory state.
   player.challenge.normal.bestTimes=player.challenge.normal.bestTimes.map(()=>90000);
   player.records.recentEternities.forEach(r=>{r[1]=9000;});
   player.records.recentInfinities.forEach(r=>{r[0]=60000;r[2]=new Decimal(99);});
   Lazy.invalidateAll();const warm=derived();
   Enslaved.boostReality=true;Enslaved.nextTickDiff=999;
   GameStorage.ignoreBackupTimer=true;Glyphs.unseen=[123];Glyphs.unequipped=[456];
   const dirty={boost:Enslaved.boostReality,next:Enslaved.nextTickDiff,ignore:GameStorage.ignoreBackupTimer,unseen:Glyphs.unseen.length,unequipped:Glyphs.unequipped.length};
   GameStorage.load();GameIntervals.stop();
   const loaded=persistent(),cache=derived(),oracle=independent();
   const trans={boost:Enslaved.boostReality,next:Enslaved.nextTickDiff,ignore:GameStorage.ignoreBackupTimer,unseen:Glyphs.unseen.length,unequipped:Glyphs.unequipped.length};
   // Forced Eternity is a documented reset path without rewards; not a repeat of I05 Crunch.
   const beforeReset=persistent(),beforeCache=derived();player.records.thisInfinity.time=1234;player.records.thisInfinity.realTime=1234;
   const res=eternity(true,true);
   const afterReset=persistent(),afterCache=derived(),resetOracle=independent();
   return {checkpoint,warm,dirty,loaded,cache,oracle,trans,beforeReset,beforeCache,afterReset,afterCache,resetOracle,res,
    checks:{dirtyFixture:dirty.boost&&dirty.next===999&&dirty.ignore&&dirty.unseen===1&&dirty.unequipped===1,
    cacheFixture:!same(warm,oracle),resetRan:res===true},
    comparisons:{persistentRestored:same(checkpoint,loaded),transientsReinitialized:trans.boost===false&&trans.next===40&&!trans.ignore&&trans.unseen===0&&trans.unequipped===0,
    derivedRestored:same(cache,oracle)&&!same(warm,cache),resetPreservesSeedsAndEP:beforeReset.seed===afterReset.seed&&beforeReset.g===afterReset.g&&beforeReset.music===afterReset.music&&beforeReset.mg===afterReset.mg&&same(beforeReset.ep,afterReset.ep),
    resetClearsEconomy:afterReset.bought===0&&new Decimal(afterReset.ip[2]).eq(0)&&player.records.thisInfinity.time===0&&player.records.thisInfinity.realTime===0,
    resetInvalidatesHistoryRate:afterCache.rate===resetOracle.rate&&afterCache.rate!==beforeCache.rate,derivedAfterReset:same(afterCache,resetOracle)}};
  }finally{GameIntervals.stop();Date.now=realNow;}
 });
 await run("C205","C08 legacy 21→25 synthetic migration, RNG persisted vs documented sentinel reseed",()=>{
  GameIntervals.stop();const realNow=Date.now,clock=realNow();Date.now=()=>clock;
  try{
   player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.lastUpdate=clock;
   const base=GameSaveSerializer.serialize(player),rows=[];
   for(const [name,seed] of [["ordinary",123456789],["legacySentinel",1]]){
    const f=GameSaveSerializer.deserialize(base);f.version=21;f.options.perkLayout=3;f.options.showRecentRate=true;
    f.records.recentRealities=f.records.recentRealities.map(r=>r.slice(0,6));
    f.reality.seed=seed;f.reality.initialSeed=seed;f.reality.secondGaussian=0.25;
    f.reality.musicSeed=987654321;f.reality.musicSecondGaussian=-0.5;f.lastUpdate=clock;
    GameStorage.loadPlayerObject(f);GameIntervals.stop();
    const actual={version:player.version,layout:player.options.perkLayout,stat:player.options.statTabResources,historyLengths:player.records.recentRealities.map(r=>r.length),
     seed:player.reality.seed,initialSeed:player.reality.initialSeed,g:player.reality.secondGaussian,music:player.reality.musicSeed,mg:player.reality.musicSecondGaussian};
    rows.push({name,seed,actual});
   }
   const a=rows[0].actual,b=rows[1].actual;
   return {rows,checks:{twoFixtures:rows.length===2},comparisons:{migratedShape:rows.every(r=>r.actual.version===25&&r.actual.layout===6&&r.actual.stat===1&&r.actual.historyLengths.every(x=>x===7)),
    ordinarySeeds:a.seed===123456789&&a.initialSeed===123456789,legacySentinelReseed:b.seed!==1&&b.seed===b.initialSeed&&Number.isFinite(b.seed),
    gaussiansAndMusicPreserved:rows.every(r=>r.actual.g===0.25&&r.actual.music===987654321&&r.actual.mg===-0.5)}};
  }finally{GameIntervals.stop();Date.now=realNow;}
 });
};
