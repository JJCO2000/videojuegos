// G101:116 exclusively. Real engine; disposable saves; observers delegate.
module.exports=async function(browser,scenario,ready){
 for(const [id,ms] of [["I127",30000],["I128",120000]]){
  await scenario(browser,id,"G101 canonical first Crunch "+ms,page=>page.evaluate(ms=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.options.automaticTabSwitching=true;
   if(!Currency.infinities.value.eq(0)||PlayerProgress.infinityUnlocked()||Object.hasOwn(player,"infinitied"))throw Error("not canonical fresh fixture");
   Tab.options.show(true);
   player.records.thisInfinity.time=ms;player.records.thisInfinity.realTime=ms;
   player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisInfinity.maxAM=player.antimatter;
   const gain=gainedInfinities().round().toString(),trace=[],restore=[];
   const observe=(obj,key,fn)=>{const own=Object.getOwnPropertyDescriptor(obj,key),original=obj[key];Object.defineProperty(obj,key,{configurable:true,writable:true,value:function(...a){return fn.call(this,original,a);}});restore.push(()=>own?Object.defineProperty(obj,key,own):delete obj[key]);};
   observe(Currency.infinities,"add",function(orig,a){const before=this.value.toString();const ret=orig.apply(this,a);trace.push({event:"add",before,gain:a[0].toString(),after:this.value.toString()});return ret;});
   observe(PlayerProgress,"infinityUnlocked",function(orig,a){const value=orig.apply(this,a);trace.push({event:"unlocked",value,infinities:Currency.infinities.value.toString()});return value;});
   observe(Tab.infinity.upgrades,"show",function(orig,a){trace.push({event:"upgrades"});return orig.apply(this,a);});
   observe(Tab.dimensions.antimatter,"show",function(orig,a){trace.push({event:"am"});return orig.apply(this,a);});
   try{
    if(!Player.canCrunch)throw Error("threshold");
    bigCrunchReset();
    const add=trace.findIndex(x=>x.event==="add"),gate=trace.findIndex((x,i)=>i>add&&x.event==="unlocked");
    if(add<0||gate<=add||!trace[gate].value||!Currency.infinities.value.gt(0)||trace.some(x=>x.event==="upgrades"))throw Error("canonical contradicts expected sequence "+JSON.stringify(trace));
    if((ms>60000)!==trace.some(x=>x.event==="am"))throw Error("fallback mismatch "+JSON.stringify(trace));
    return {ms,gain,trace,tab:ui.view.tab,subtab:ui.view.subtab};
   }finally{restore.reverse().forEach(f=>f());}
  },ms));
 }
 for(const [id,legacy] of [["I129","0"],["I130",0]]){
  await scenario(browser,id,"G101 persisted current-format save with legacy field "+typeof legacy,async page=>{
   await page.evaluate(legacy=>{
    GameIntervals.stop();player.options.offlineProgress=false;
    const fixture=GameSaveSerializer.deserialize(GameSaveSerializer.serialize(player));
    fixture.infinitied=legacy;
    localStorage.setItem(GameStorage.localStorageKey,GameSaveSerializer.serialize(fixture));
   },legacy);
   await ready(page);
   return page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();player.options.automaticTabSwitching=true;
    const loaded={version:player.version,legacyOwn:Object.hasOwn(player,"infinitied"),legacyType:typeof player.infinitied,legacyValue:String(player.infinitied),infinities:Currency.infinities.value.toString(),unlocked:PlayerProgress.infinityUnlocked()};
    Tab.options.show(true);
    player.records.thisInfinity.time=30000;player.records.thisInfinity.realTime=30000;
    player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisInfinity.maxAM=player.antimatter;
    const calls=[],orig=Tab.infinity.upgrades.show,own=Object.getOwnPropertyDescriptor(Tab.infinity.upgrades,"show");
    Object.defineProperty(Tab.infinity.upgrades,"show",{configurable:true,writable:true,value:function(...a){calls.push({infinities:Currency.infinities.value.toString(),unlocked:PlayerProgress.infinityUnlocked(),legacy:String(player.infinitied)});return orig.apply(this,a);}});
    let exception=null;
    try{if(!Player.canCrunch)throw Error("threshold");bigCrunchReset();}
    catch(e){exception=String(e);}
    finally{if(own)Object.defineProperty(Tab.infinity.upgrades,"show",own);else delete Tab.infinity.upgrades.show;}
    const after={infinities:Currency.infinities.value.toString(),unlocked:PlayerProgress.infinityUnlocked(),tab:ui.view.tab,subtab:ui.view.subtab};
    if(!Currency.infinities.value.gt(0))throw Error("no reward "+exception);
    if(calls.length>1||calls.some(x=>x.unlocked))throw Error("unexpected branch state");
    if(Boolean(calls.length)===after.unlocked)throw Error("branch predicate mismatch "+JSON.stringify({loaded,calls,after,exception}));
    // A retained truthy legacy zero could expose a real defect; record (do not conceal) a caught navigation exception.
    if(exception&&!calls.length)throw Error(exception);
    return {loaded,calls,after,exception,classification:calls.length?"reachable via loaded noncanonical save":"not reached after loading this fixture"};
   });
  });
 }
};
