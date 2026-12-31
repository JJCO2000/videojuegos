// Disposable characterization of N17/N18; no execution code is changed.
module.exports=async function singularityBaseline(browser,scenario,ready){
 for(const [id,kind] of [["I82","counts"],["I83","loadAndFailure"],["I84","perform"],["I85","offlineGate"]]){
  await scenario(browser,id,"F1 Singularity "+kind,async page=>page.evaluate(async kind=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   const M=SingularityMilestones,S=Singularity,cur=Currency.singularities,de=Currency.darkEnergy,L=player.celestials.laitela,notify=GameUI.notify;
   const ok=(condition,message)=>{if(!condition)throw Error(message);};
   const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
   const original=notify.blackHole, originalTimer=window.setTimeout, originalFlag=notify.showBlackHoles, target={}, sentinel=Error("F1 sentinel");
   const container=document.getElementById("notification-container");let trace=[],timers=[],fault=false,watch=false,insideNotify=false;
   const snap=()=>({singularities:cur.value,darkEnergy:de.value,lastNotified:M.lastNotified,lastChecked:L.lastCheckedMilestones,unseen:[...M.unseenMilestones],unnotified:[...M.unnotifiedMilestones]});
   const record=(type,args=[])=>{if(watch)trace.push({type,args,state:snap()});};
   notify.blackHole=function(...args){ok(this===notify,"receiver");record("notice",args);if(fault)throw sentinel;insideNotify=true;try{return original.apply(this,args);}finally{insideNotify=false;}};
   window.setTimeout=function(fn,delay,...args){if(watch&&insideNotify){timers.push(Number(delay));return 123;}return originalTimer.call(window,fn,delay,...args);};
   EventHub.logic.on(GAME_EVENT.SINGULARITY_RESET_BEFORE,()=>record("before"),target);
   EventHub.logic.on(GAME_EVENT.SINGULARITY_RESET_AFTER,()=>record("after"),target);
   const reset=(last,value,energy=0,checked=0)=>{watch=false;fault=false;container.replaceChildren();cur.value=value;de.value=energy;M.lastNotified=last;L.lastCheckedMilestones=checked;trace=[];timers=[];watch=true;};
   const emit=()=>EventHub.dispatch(GAME_EVENT.SINGULARITY_RESET_AFTER);
   const out=(label,before,error=null)=>({label,before,after:snap(),trace:[...trace],timers:[...timers],dom:[...container.querySelectorAll(".o-notification--black-hole")].map(x=>x.textContent),error});
   const cases=[];
   const individual=()=>trace.filter(x=>x.type==="notice");
   const expectedMessage=n=>n===1?"You reached a Singularity milestone!":"You reached "+formatInt(n)+" Singularity milestones!";
   const check=(n,before,m)=>{const notices=individual();same(notices.length,n?1:0,m+" notice count");if(n){same(notices[0].args,[expectedMessage(n)],m+" exact args");same(notices[0].state.lastNotified,before.lastNotified,m+" order");same(M.lastNotified,cur.value,m+" marker");same(timers.filter(x=>x===2000).length,1,m+" duration");same(container.querySelectorAll(".o-notification--black-hole").length,1,m+" DOM");}else same(M.lastNotified,before.lastNotified,m+" no marker write");same(L.lastCheckedMilestones,before.lastChecked,m+" unread unchanged");};
   try{
    if(kind==="counts"){
     for(const [last,value,expected] of [[0,0,0],[0,1,1],[1,2,1],[0,4,4],[4,4,0],[4,2,0],[2,3,1],[0,10,null],[10,100,null],[100,1000000,null],[0,1e99,null]]){
      reset(last,value,0,0);const before=snap(),n=before.unnotified.length;if(expected!==null)same(n,expected,"threshold count");emit();check(n,before,"threshold "+last+"/"+value);cases.push(out("threshold "+last+"/"+value,before));
     }
    }else if(kind==="loadAndFailure"){
     reset(0,4,0,0);let before=snap();EventHub.dispatch(GAME_EVENT.GAME_LOAD);same(M.lastNotified,4,"load marker");same(individual().length,0,"load silent");same(L.lastCheckedMilestones,0,"unseen independent");cases.push(out("load event",before));
     reset(4,4,0,0);before=snap();emit();check(0,before,"no repeat");cases.push(out("after load",before));
     for(const [last,value] of [[0,1],[0,4]]){
      reset(last,value,0,0);before=snap();fault=true;let err=null;try{emit();}catch(e){ok(e===sentinel,"same thrown object");err=e.message;}same(err,sentinel.message,"failure propagated");same(M.lastNotified,last,"marker not committed on fault");same(container.querySelectorAll(".o-notification--black-hole").length,0,"no DOM");cases.push(out("fault "+value,before,err));
      fault=false;trace=[];timers=[];before=snap();emit();check(before.unnotified.length,before,"retry");cases.push(out("retry "+value,before));
      reset(value,value,0,0);before=snap();emit();check(0,before,"no duplicate");cases.push(out("no duplicate "+value,before));
     }
    }else if(kind==="perform"){
     for(const [label,value,energy,capInc,doomed] of [["insufficient",0,199,0,false],["exact",0,200,0,false],["multiple",0,2000,1,false],["doomed",0,200,0,true]]){
      L.singularityCapIncreases=capInc;player.celestials.pelle.doomed=doomed;reset(value,value,energy,0);const before=snap(),gain=S.singularitiesGained,eligible=S.capIsReached&&!Pelle.isDoomed;S.perform();
      same(cur.value,eligible?value+gain:value,label+" exact credit");same(de.value,eligible?0:energy,label+" debit");
      if(eligible){same(trace[0].type,"before",label+" before event");same(trace[0].state.darkEnergy,energy,label+" before reset");const notices=individual();if(notices.length){same(notices[0].state.singularities,value+gain,label+" credit before notice");same(notices[0].state.darkEnergy,0,label+" reset before notice");same(notices[0].state.lastNotified,value,label+" marker after notice");}same(trace.at(-1).type,"after",label+" after event");}
      else same(trace.length,0,label+" no events");
      cases.push({...out(label,before),gain,cap:S.cap,eligible});
     }
     player.celestials.pelle.doomed=false;
    }else{
     // Explicit offline gate characterization, not a simulated passage of time.
     for(const flag of [true,false]){
      notify.showBlackHoles=flag;reset(0,4);let before=snap();emit();check(before.unnotified.length,before,"gate "+flag);cases.push({...out("showBlackHoles="+flag,before),showBlackHoles:flag});
     }
     // Invoke the real auto-condense consumer with the existing offline gate disabled.
     notify.showBlackHoles=false;L.singularityCapIncreases=0;reset(9,9,S.cap*2,0);let before=snap(),gain=S.singularitiesGained;
     ok(Autobuyer.singularity.isUnlocked,"auto-condense unlock fixture");Autobuyer.singularity.tick();
     same(cur.value,9+gain,"auto exact credit");same(de.value,0,"auto reset");ok(individual().length===1,"auto notice during gate");
     cases.push({...out("automatic condensation with offline gate",before),gain,showBlackHoles:false});
    }
    return {cases};
   }finally{watch=false;notify.blackHole=original;notify.showBlackHoles=originalFlag;window.setTimeout=originalTimer;EventHub.logic.offAll(target);GameIntervals.stop();await GameUI.flushPromise;}
  },kind));
 }
 await scenario(browser,"I86","F1 Singularity save and reload",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   Currency.singularities.value=4;player.celestials.laitela.lastCheckedMilestones=1;SingularityMilestones.lastNotified=0;
   GameStorage.save(true);GameIntervals.stop();
   return {value:Currency.singularities.value,checked:player.celestials.laitela.lastCheckedMilestones,notified:SingularityMilestones.lastNotified};
  });
  await ready(page);
  const after=await page.evaluate(()=>({value:Currency.singularities.value,checked:player.celestials.laitela.lastCheckedMilestones,notified:SingularityMilestones.lastNotified,unnotified:SingularityMilestones.unnotifiedMilestones.length,unseen:SingularityMilestones.unseenMilestones.length}));
  if(before.value!==after.value||before.checked!==after.checked||after.notified!==4||after.unnotified!==0||after.unseen!==3)throw Error("Actual reload mismatch "+JSON.stringify({before,after}));
  return {cases:[{label:"actual save and reload",before,after}]};
 });
};
