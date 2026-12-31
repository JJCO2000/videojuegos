// I1 real-browser baseline: isolated disposable contexts, synthetic state, no persisted user saves.
module.exports=async function i1(browser,scenario){
 await scenario(browser,"I99","I1 R02 Infinity transition and presentation ordering",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));};
  const undo=[];function overlay(o,k,v){const d=Object.getOwnPropertyDescriptor(o,k);Object.defineProperty(o,k,{configurable:true,value:v,writable:true});undo.push(()=>d?Object.defineProperty(o,k,d):delete o[k]);}
  let trace=[],fault=false;const originalUI=GameUI.update,originalDispatch=EventHub.dispatch,sentinel=Error("I1 UI sentinel");
  const cases=[],b=Autobuyer.bigCrunch;let maxed=true,challenge=false;
  const bdesc=Object.getOwnPropertyDescriptor(b,"hasMaxedInterval"),originalChallenge=player.challenge.infinity.current;
  Object.defineProperty(b,"hasMaxedInterval",{configurable:true,get:()=>maxed});undo.push(()=>bdesc?Object.defineProperty(b,"hasMaxedInterval",bdesc):delete b.hasMaxedInterval);
  undo.push(()=>{player.challenge.infinity.current=originalChallenge;});
  overlay(GameUI,"update",function(...a){trace.push(["ui",player.break]);if(fault)throw sentinel;return originalUI.apply(this,a)});
  overlay(EventHub,"dispatch",function(e,...a){if(e===GAME_EVENT.BREAK_INFINITY||e===GAME_EVENT.FIX_INFINITY)trace.push(["transition",player.break]);return originalDispatch.call(this,e,...a)});
  try{
   for(const [start,m,c,fail] of [[false,false,false,false],[true,true,true,false],[false,true,false,false],[true,true,false,false],[false,true,false,true]]){
    await GameUI.flushPromise;player.break=start;maxed=m;challenge=c;player.challenge.infinity.current=c?1:0;eq(InfinityChallenge.isRunning,c,"real challenge guard");trace=[];fault=fail;let error=null;const before={break:player.break,am:Currency.antimatter.value.toString(),ip:Currency.infinityPoints.value.toString()};
    try{breakInfinity()}catch(e){if(e!==sentinel)throw e;error=e.message}
    const after={break:player.break,am:Currency.antimatter.value.toString(),ip:Currency.infinityPoints.value.toString()};
    eq(after.break,m&&!c?!start:start,"break state");eq(after.am,before.am,"AM unchanged");eq(after.ip,before.ip,"IP unchanged");
    const relevant=trace.filter(x=>x[0]==="transition"||x[0]==="ui");if(m&&!c){eq(relevant.at(-2),["transition",!start],"event before update");eq(relevant.at(-1),["ui",!start],"UI state")}else eq(relevant,[],"blocked transition");
    eq(error,fail?sentinel.message:null,"sync error");cases.push({start,maxed:m,challenge:c,fail,before,after,trace:relevant,error});fault=false;
   }return {cases};
  }finally{fault=false;undo.reverse().forEach(f=>f());GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I100","I1 R03 real time storage and R04 pause paths",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));};
  const original={ui:GameUI.update,dispatch:EventHub.dispatch,paused:Speedrun.isPausedAtStart,now:Date.now};
  const restore=[];function overlay(o,k,v){const d=Object.getOwnPropertyDescriptor(o,k);Object.defineProperty(o,k,{configurable:true,value:v,writable:true});restore.push(()=>d?Object.defineProperty(o,k,d):delete o[k]);}
  let paused=false,credits=false,storing=false,trace=[],fault=false;const sentinel=Error("I1 UI sentinel");
  function getter(o,k,fn){const d=Object.getOwnPropertyDescriptor(o,k);Object.defineProperty(o,k,{configurable:true,get:fn});restore.push(()=>d?Object.defineProperty(o,k,d):delete o[k]);}
  getter(GameEnd,"creditsEverClosed",()=>credits);getter(Enslaved,"isStoringRealTime",()=>storing);
  overlay(Speedrun,"isPausedAtStart",()=>paused);
  const snap=()=>({am:Currency.antimatter.value.toString(),ip:Currency.infinityPoints.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,inf:player.records.thisInfinity.realTime,et:player.records.thisEternity.realTime,re:player.records.thisReality.realTime,last:player.lastUpdate,backup:player.backupTimer,stored:player.celestials.enslaved.storedReal});
  overlay(GameUI,"update",function(...a){trace.push({stage:"ui",state:snap()});if(fault)throw sentinel;return original.ui.apply(this,a)});
  overlay(EventHub,"dispatch",function(e,...a){if(e===GAME_EVENT.GAME_TICK_BEFORE||e===GAME_EVENT.GAME_TICK_AFTER)trace.push({stage:e===GAME_EVENT.GAME_TICK_BEFORE?"before":"after",state:snap()});return original.dispatch.call(this,e,...a)});
  const cases=[];try{
   for(const [p,c,s,fail] of [[true,false,false,false],[false,true,false,false],[true,true,true,false],[false,false,true,false],[false,false,true,true],[true,false,false,true]]){
    await GameUI.flushPromise;paused=p;credits=c;storing=s;fault=fail;player.lastUpdate=1000;player.backupTimer=0;player.celestials.enslaved.storedReal=0;Date.now=()=>2000;trace=[];
    const before=snap();let error=null;try{gameLoop(50)}catch(e){if(e!==sentinel)throw e;error=e.message}finally{fault=false;Date.now=original.now;}
    const after=snap();eq(trace[0].stage,"before","before event");
    eq(trace.at(-1).stage,"ui","early UI");eq(trace.some(t=>t.stage==="after"),false,"no after event on early return");eq(after.last,!p&&!c&&s?2000:before.last,"lastUpdate: storeRealTime owns its timestamp "+[p,c,s,fail]);eq(after.stored,!p&&!c&&s?700:before.stored,"storedReal gain at 70% of 1000ms");
    eq(after.am,before.am,"no AM production");eq(after.ip,before.ip,"no IP production");eq(after.total,before.total,"no game time");eq(after.real-before.real,p||c?0:50,"real elapsed");eq(after.inf-before.inf,p||c?0:50,"infinity elapsed");eq(error,fail?sentinel.message:null,"exception");
    cases.push({paused:p,credits:c,storing:s,fail,before:{...before,real:0,inf:0,et:0,re:0,total:0},delta:{real:after.real-before.real,inf:after.inf-before.inf,et:after.et-before.et,re:after.re-before.re,total:after.total-before.total,backup:after.backup-before.backup,stored:after.stored-before.stored},last:after.last,stages:trace.map(t=>t.stage),uiLast:trace.at(-1).state.last,error});
   }return {cases};
  }finally{fault=false;Date.now=original.now;restore.reverse().forEach(f=>f());GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I101","I1 R05 regular tick economy and exact synchronous tail",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.antimatter=new Decimal(100);if(!buyOneDimension(1))throw Error("fixture purchase");
  const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));};
  await GameUI.flushPromise;const original={ui:GameUI.update,dispatch:EventHub.dispatch,now:Date.now},cases=[];let trace=[],fault=false;const sentinel=Error("I1 UI sentinel");
  const snap=()=>({am:Currency.antimatter.value.toString(),ip:Currency.infinityPoints.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,last:player.lastUpdate,bought:AntimatterDimension(1).bought,backup:player.backupTimer});
  GameUI.update=function(...a){trace.push({stage:"ui",state:snap()});if(fault)throw sentinel;return original.ui.apply(this,a)};
  EventHub.dispatch=function(e,...a){if(e===GAME_EVENT.GAME_TICK_BEFORE||e===GAME_EVENT.GAME_TICK_AFTER)trace.push({stage:e===GAME_EVENT.GAME_TICK_BEFORE?"before":"after",state:snap()});return original.dispatch.call(this,e,...a)};
  try{
   for(const [diff,fail] of [[50,false],[200,false],[100,true]]){
    await GameUI.flushPromise;player.lastUpdate=1000;player.backupTimer=0;Date.now=()=>2000;trace=[];fault=fail;const before=snap();let error=null;
    try{gameLoop(diff)}catch(e){if(e!==sentinel)throw e;error=e.message}finally{fault=false;Date.now=original.now;}
    const after=snap(),tail=trace.slice(-2);eq(tail.map(x=>x.stage),["after","ui"],"tick tail");eq(tail[0].state.am,after.am,"production precedes AFTER");eq(tail[1].state.last,1000,"timestamp after update");eq(after.last,fail?1000:2000,"timestamp result");eq(after.bought,before.bought,"purchase unchanged");eq(after.ip,before.ip,"IP unchanged");eq(after.real-before.real,diff,"real delta");if(!new Decimal(after.am).gt(before.am))throw Error("production absent");eq(error,fail?sentinel.message:null,"sync exception");
    cases.push({diff,fail,am:[before.am,after.am],ip:after.ip,bought:after.bought,realDelta:after.real-before.real,totalDelta:after.total-before.total,backupDelta:after.backup-before.backup,last:after.last,stages:trace.map(t=>t.stage),uiLast:tail[1].state.last,error});
   }return {cases};
  }finally{fault=false;Date.now=original.now;GameUI.update=original.ui;EventHub.dispatch=original.dispatch;GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I102","I1 fast offline simulation with actual game ticks and notification guard",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=true;player.auto.autobuyersOn=false;player.antimatter=new Decimal(100);if(!buyOneDimension(1))throw Error("fixture purchase");await GameUI.flushPromise;
  const base={dispatch:EventHub.dispatch,ui:GameUI.update,now:Date.now};let trace=[],observed=[];const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(m+" "+JSON.stringify(a)+" != "+JSON.stringify(b))};
  EventHub.dispatch=function(e,...a){if(e===GAME_EVENT.OFFLINE_CURRENCY_GAINED||e===GAME_EVENT.GAME_TICK_BEFORE||e===GAME_EVENT.GAME_TICK_AFTER)trace.push([e===GAME_EVENT.OFFLINE_CURRENCY_GAINED?"offline":e===GAME_EVENT.GAME_TICK_BEFORE?"before":"after",GameUI.notify.showBlackHoles]);return base.dispatch.call(this,e,...a)};
  GameUI.update=function(...a){observed.push(GameUI.notify.showBlackHoles);return base.ui.apply(this,a)};
  const before={am:Currency.antimatter.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,ip:Currency.infinityPoints.value.toString(),flag:GameUI.notify.showBlackHoles,bought:AntimatterDimension(1).bought};
  try{
   GameUI.notify.showBlackHoles=true;Date.now=()=>2000;simulateTime(2,false,true);GameIntervals.stop();Date.now=base.now;
   const after={am:Currency.antimatter.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,ip:Currency.infinityPoints.value.toString(),flag:GameUI.notify.showBlackHoles,bought:AntimatterDimension(1).bought};
   const ticks=trace.filter(t=>t[0]==="before"),ends=trace.filter(t=>t[0]==="after");
   eq(trace[0],["offline",false],"offline before ticks");eq(ticks.length,50,"fast tick count");eq(ends.length,50,"completion count");if(ticks.some(x=>x[1]!==false)||ends.some(x=>x[1]!==false))throw Error("notification guard during ticks");
   eq(after.flag,true,"guard restored");eq(after.bought,before.bought,"purchase retained");if(Math.abs(after.real-before.real-2000)>1e-6||!new Decimal(after.am).gt(before.am))throw Error("offline production/time");
   return {cases:[{label:"fast 2 seconds",am:[before.am,after.am],bought:after.bought,realDelta:Math.round(after.real-before.real),totalDelta:Math.round(after.total-before.total),ip:after.ip,ticks:ticks.length,ends:ends.length,uiWhileSuppressed:observed.filter(x=>!x).length,flagAfter:after.flag,first:trace[0]}]};
  }finally{Date.now=base.now;EventHub.dispatch=base.dispatch;GameUI.update=base.ui;GameIntervals.stop();await GameUI.flushPromise;}
 }));
 await scenario(browser,"I103","I1 non-fast offline simulation and protected guard",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=true;player.auto.autobuyersOn=false;player.antimatter=new Decimal(100);if(!buyOneDimension(1))throw Error("fixture purchase");await GameUI.flushPromise;
  const dispatch=EventHub.dispatch,update=GameUI.update;let trace=[],observed=[];const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(m+" "+JSON.stringify(a)+" != "+JSON.stringify(b))};
  EventHub.dispatch=function(e,...a){if(e===GAME_EVENT.OFFLINE_CURRENCY_GAINED||e===GAME_EVENT.GAME_TICK_BEFORE||e===GAME_EVENT.GAME_TICK_AFTER)trace.push([e===GAME_EVENT.OFFLINE_CURRENCY_GAINED?"offline":e===GAME_EVENT.GAME_TICK_BEFORE?"before":"after",GameUI.notify.showBlackHoles]);return dispatch.call(this,e,...a)};
  GameUI.update=function(...a){observed.push(GameUI.notify.showBlackHoles);return update.apply(this,a)};
  const before={am:Currency.antimatter.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,bought:AntimatterDimension(1).bought};try{
   GameUI.notify.showBlackHoles=true;simulateTime(-1,false,false);eq(trace,[],"negative no-op");eq(GameUI.notify.showBlackHoles,true,"negative guard");simulateTime(1,false,false);
   for(let i=0;i<300&&!GameUI.notify.showBlackHoles;i++)await new Promise(r=>setTimeout(r,10));GameIntervals.stop();
   const after={am:Currency.antimatter.value.toString(),real:player.records.realTimePlayed,total:player.records.totalTimePlayed,bought:AntimatterDimension(1).bought};
   const ticks=trace.filter(x=>x[0]==="before"),ends=trace.filter(x=>x[0]==="after");eq(trace[0],["offline",false],"offline before ticks");eq(ticks.length,20,"async tick count");eq(ends.length,20,"async completion");if(ticks.some(x=>x[1]!==false)||ends.some(x=>x[1]!==false))throw Error("notification guard during ticks");
   eq(GameUI.notify.showBlackHoles,true,"guard restored");eq(after.bought,before.bought,"purchase retained");if(Math.abs(after.real-before.real-1000)>1e-6||!new Decimal(after.am).gt(before.am))throw Error("offline production/time");
   return {cases:[{label:"negative no-op",ticks:0,guard:true},{label:"non-fast 1 second",am:[before.am,after.am],realDelta:Math.round(after.real-before.real),totalDelta:Math.round(after.total-before.total),bought:after.bought,ticks:ticks.length,ends:ends.length,uiWhileSuppressed:observed.filter(x=>!x).length,flagAfter:GameUI.notify.showBlackHoles,first:trace[0]}]};
  }finally{EventHub.dispatch=dispatch;GameUI.update=update;GameIntervals.stop();await GameUI.flushPromise;}
 }));
};
