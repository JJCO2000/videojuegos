// H/J focal browser baseline. Synthetic isolated saves, actual methods and presentation providers.
module.exports=async function hj(browser,scenario,ready){
 await scenario(browser,"I91","H Speedrun milestones: gates, rounding, duplicate and errors",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const ok=(x,m)=>{if(!x)throw Error(m)},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const subject=SpeedrunMilestones(6),notice=GameUI.notify,container=document.getElementById("notification-container");
  const orig=notice.success,timer=window.setTimeout,sentinel=Error("HJ notice sentinel");
  let trace=[],timers=[],fault=false,inside=false;
  const snap=()=>({record:player.speedrun.records[subject.id],other:player.speedrun.records[1],reached:subject.isReached,active:player.speedrun.isActive,time:player.records.realTimePlayed,break:player.break,ip:Currency.infinityPoints.value.toString()});
  notice.success=function(...a){ok(this===notice,"notice receiver");trace.push({args:a,state:snap()});if(fault)throw sentinel;inside=true;try{return orig.apply(this,a)}finally{inside=false;}};
  window.setTimeout=function(fn,delay,...a){if(inside){timers.push(Number(delay));return 123;}return timer.call(window,fn,delay,...a)};
  const cases=[];
  try{
   for(const [label,active,requirement,record,time,fail] of [
    ["inactive",false,true,0,25,false],["requirement false",true,false,0,25,false],
    ["already",true,true,777,25,false],["whole rounding",true,true,0,1234.875,false],
    ["half boundary",true,true,0,0.5,false],["zero sentinel",true,true,0,0.49,false],
    ["notice fault",true,true,0,1234.875,true]]){
     player.speedrun.isActive=active;player.break=requirement;player.speedrun.records[subject.id]=record;player.speedrun.records[1]=99;player.records.realTimePlayed=time;
     const action=()=>{container.replaceChildren();trace=[];timers=[];const before=snap();let error=null;try{subject.tryComplete();}catch(e){ok(e===sentinel,"same error");error=e.message;}
      const eligible=active&&requirement&&before.record===0,after=snap(),expected=eligible?Math.round(time):before.record;
      same(after.record,expected,label+" record");same(after.other,99,label+" unrelated");same(after.ip,before.ip,label+" no IP");same(after.reached,expected!==0,label+" reached");
      same(trace.map(t=>t.args),eligible?[["Speedrun Milestone Reached: "+subject.name]]:[],label+" notice arguments");
      if(eligible)same(trace[0].state.record,expected,label+" record before notice");
      same(error,eligible&&fault?sentinel.message:null,label+" error");
      const dom=[...container.querySelectorAll(".o-notification--success")].map(n=>n.textContent);
      same(dom,eligible&&!fault?["Speedrun Milestone Reached: "+subject.name]:[],label+" DOM");
      same(timers,eligible&&!fault?[500,2000]:[],label+" duration");
      return {before,after,trace:[...trace],timers:[...timers],dom,error};};
     fault=fail;const first=action();fault=false;const retry=action();cases.push({label,first,retry});
   }
   // Actual registered event, no manual call to milestone.
   player.speedrun.isActive=true;player.break=true;player.speedrun.records[subject.id]=0;player.records.realTimePlayed=2345.6;
   container.replaceChildren();trace=[];timers=[];EventHub.logic.dispatch(GAME_EVENT.BREAK_INFINITY,[]);
   same(player.speedrun.records[subject.id],2346,"event records");const focal=trace.filter(x=>x.args[0]==="Speedrun Milestone Reached: "+subject.name);
   same(focal.length,1,"event notice");cases.push({label:"registered break event",after:snap(),trace:focal});
   return {cases};
  }finally{notice.success=orig;window.setTimeout=timer;GameIntervals.stop();await GameUI.flushPromise;}
 }));
 for(const [id,kind] of [["I92","bulk"],["I93","interval"]])await scenario(browser,id,"J autobuyer "+kind+" guards and economic order",async page=>page.evaluate(async kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.speedrun.isActive=false;
  const ok=(x,m)=>{if(!x)throw Error(m)},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const all=Autobuyer.antimatterDimension.zeroIndexed,actor=all[0],ip=Currency.infinityPoints,container=document.getElementById("notification-container");
  const achievements=[52,53,61].map(i=>Achievement(i)),oldTry=achievements.map(a=>a.tryUnlock);
  const old={update:GameUI.update,purchase:ip.purchase,success:GameUI.notify.success,timer:window.setTimeout};
  const sentinel=Error("HJ purchase sentinel"),target={};let watch=false,trace=[],fault="",timers=[],inside=false;
  const snap=()=>({ip:ip.value.toString(),maxIP:player.records.thisEternity.maxIP.toString(),bulk:actor.data.bulk,effectiveBulk:actor.bulk,interval:actor.data.interval,effectiveInterval:actor.interval,cost:actor.cost,achievements:achievements.map(a=>a.isUnlocked),other:all.slice(1).map(a=>[a.data.bulk,a.data.interval,a.data.cost])});
  const mark=(stage,args=[])=>{if(watch){trace.push({stage,args,state:snap()});if(stage===fault)throw sentinel;}};
  ip.purchase=function(cost){ok(this===ip,"purchase receiver");mark("purchase",[cost.toString()]);return old.purchase.call(this,cost);};
  GameUI.update=function(...args){ok(this===GameUI,"update receiver");mark("update",args);return old.update.apply(this,args);};
  achievements.forEach((a,i)=>a.tryUnlock=function(...args){ok(this===a,"achievement receiver");mark("achievement"+a.id);return oldTry[i].apply(this,args);});
  GameUI.notify.success=function(...a){mark("success",a);inside=true;try{return old.success.apply(this,a);}finally{inside=false;}};
  window.setTimeout=function(fn,delay,...a){if(watch&&inside){timers.push(Number(delay));return 123;}return old.timer.call(window,fn,delay,...a);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>mark("flush"),target);
  const cases=[];
  const fixture=async({value=1,balance=20,others=false,unlimited=false})=>{
   watch=false;fault="";await GameUI.flushPromise;
   for(const a of achievements)a.lock();
   if(unlimited)Achievement(61).unlock();
   for(const a of all){a.data.bulk=others?512:1;a.data.interval=others?100:1000;a.data.cost=9;}
   if(kind==="interval"){
    player.challenge.normal.completedBits=0x1fff;
    for(const a of Autobuyers.upgradeable){a.data.interval=others?100:1000;}
   }
   actor.data.cost=3;if(kind==="bulk")actor.data.bulk=value;else actor.data.interval=value;
   ip.value=new Decimal(balance);await GameUI.flushPromise;
   container.replaceChildren();trace=[];timers=[];watch=true;
  };
  const run=async(label,f,{free=false,failure="",repeat=false}={})=>{
    await fixture(f);fault=failure;const before=snap();let error=null;
    const capped=kind==="bulk"?actor.hasMaxedBulk:actor.hasMaxedInterval;
    const affordable=free||ip.value.gte(actor.cost);
    const eligible=!capped&&affordable;
    let calls=0;try{if(repeat)actor.maxIntervalForFree();else if(kind==="bulk")actor.upgradeBulk();else actor.upgradeInterval(free);}catch(e){ok(e===sentinel,"same exception");error=e.message;}
    const sync=trace.map(t=>t.stage);const atReturn=snap();const pending=!!GameUI.flushPromise;
    if(GameUI.flushPromise)await GameUI.flushPromise;
    watch=false;const after=snap();same(after,atReturn,label+" no economic mutation in flush");
    const expectedError=(!capped&&failure==="purchase"&&!free)||eligible&&["achievement52","achievement61","update"].includes(failure);
    same(error,expectedError?sentinel.message:null,label+" error");
    if(repeat){
     same(after.interval,100,"repeated cap");same(after.ip,before.ip,"free IP");calls=sync.filter(x=>x==="update").length;
     ok(calls>1&&after.cost===before.cost*2**calls,"free cost doubles each time");same(trace.filter(t=>t.stage==="flush").length,1,"coalesced flush");
    }else{
     const committed=eligible&&failure!=="purchase";
     const expectedIP=committed&&!free?new Decimal(before.ip).minus(before.cost).toString():before.ip;
     same(after.ip,expectedIP,label+" IP exact");
     same(after.cost,committed?(kind==="bulk"?Math.ceil(before.cost*2.4):before.cost*2):before.cost,label+" cost");
     same(after.bulk,kind==="bulk"&&committed?Math.min(before.bulk*2,512):before.bulk,label+" bulk");
     same(after.interval,kind==="interval"&&committed?Math.max(before.interval*0.6,100):before.interval,label+" interval");
     same(after.other,before.other,label+" unrelated autobuyer data");
     const principal=sync.filter(x=>x==="purchase"||x.startsWith("achievement")||x==="update");
     let expected=[];if(!capped&&!free)expected.push("purchase");
     if(committed){expected.push(kind==="bulk"?"achievement61":"achievement52");if(kind==="interval"&&failure!=="achievement52")expected.push("achievement53");if(!failure.startsWith("achievement"))expected.push("update");}
     same(principal,expected,label+" principal order");
     if(committed&&!failure){ok(pending,label+" update queued");same(trace.filter(t=>t.stage==="flush").length,1,label+" flush");}
     if(!committed)same(after.achievements,before.achievements,label+" no achievement");
     if(committed&&kind==="bulk"&&f.others&&after.bulk===512&&!failure)ok(after.achievements[2],label+" real achievement61");
     if(committed&&kind==="interval"&&f.others&&after.interval===100&&!failure)ok(after.achievements[0]&&after.achievements[1],label+" real achievements52/53");
    }
    const dom=[...container.querySelectorAll(".o-notification--success")].map(x=>x.textContent);
    cases.push({label,before,atReturn,after,sync,trace:[...trace],timers:[...timers],dom,error,pending,calls});
  };
  try{
   if(kind==="bulk"){
    await run("maxed",{value:512});await run("unlimited",{value:1,unlimited:true});
    await run("insufficient",{value:1,balance:2});await run("exact IP",{value:1,balance:3});
    await run("cap with achievement",{value:300,others:true});
    await run("purchase exception",{value:1},{failure:"purchase"});
    await run("achievement exception",{value:1},{failure:"achievement61"});
    await run("update exception after debit",{value:1},{failure:"update"});
   }else{
    await run("maxed",{value:100});await run("insufficient",{value:1000,balance:2});
    await run("exact IP",{value:1000,balance:3});await run("free no IP",{value:1000,balance:0},{free:true});
    await run("cap with achievements",{value:101,others:true});
    await run("purchase exception",{value:1000},{failure:"purchase"});
    await run("achievement exception",{value:1000},{failure:"achievement52"});
    await run("update exception after debit",{value:1000},{failure:"update"});
    await run("max interval free loop",{value:1000,balance:0},{free:true,repeat:true});
   }
   return {cases};
  }finally{watch=false;ip.purchase=old.purchase;GameUI.update=old.update;GameUI.notify.success=old.success;window.setTimeout=old.timer;achievements.forEach((a,i)=>a.tryUnlock=oldTry[i]);EventHub.ui.offAll(target);GameIntervals.stop();await GameUI.flushPromise;}
 },kind));
 await scenario(browser,"I94","H/J persist actual record and autobuyer upgrade state",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.speedrun.isActive=true;
   player.break=true;player.speedrun.hasStarted=true;player.speedrun.records[6]=0;player.records.realTimePlayed=2345.6;SpeedrunMilestones(6).tryComplete();
   const a=Autobuyer.antimatterDimension(1);Achievement(61).lock();a.data.bulk=1;a.data.cost=3;a.data.interval=1000;
   Currency.infinityPoints.value=new Decimal(100);a.upgradeBulk();a.upgradeInterval(true);GameStorage.save(true);GameIntervals.stop();
   return {record:player.speedrun.records[6],bulk:a.data.bulk,cost:a.data.cost,interval:a.data.interval,ip:Currency.infinityPoints.value.toString()};
  });
  await ready(page);
  const after=await page.evaluate(()=>{const a=Autobuyer.antimatterDimension(1);return {record:player.speedrun.records[6],bulk:a.data.bulk,cost:a.data.cost,interval:a.data.interval,ip:Currency.infinityPoints.value.toString()}});
  if(JSON.stringify(before)!==JSON.stringify(after))throw Error("save/reload "+JSON.stringify({before,after}));
  return {cases:[{label:"actual save/reload",before,after}]};
 });
};
