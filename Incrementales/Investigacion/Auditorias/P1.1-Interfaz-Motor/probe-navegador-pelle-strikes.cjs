// N20 baseline on disposable, real browser state. No production code changes.
module.exports=async function pelleStrikeBaseline(browser,scenario,ready){
 for(const [id,kind] of [["I87","guards"],["I88","faults"],["I89","dilationResources"]]){
  await scenario(browser,id,"G1 Pelle strikes "+kind,async page=>page.evaluate(async kind=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   const all=PelleStrikes.all, C=player.celestials.pelle, r=C.records, n=GameUI.notify, tab=Tab.celestials.pelle, ep=Currency.eternityPoints, container=document.getElementById("notification-container");
   const ok=(b,m)=>{if(!b)throw Error(m);}, same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+" "+JSON.stringify(a)+" != "+JSON.stringify(b));
   same(all.map(s=>s.id),[1,2,3,4,5],"catalog IDs");
   const old={notice:n.strike,reset:Pelle.resetResourcesForDilation,tab:tab.show,dispatch:EventHub.dispatch,timer:window.setTimeout};
   let watch=false,inside=false,trace=[],timers=[],fault="";const sentinel=Error("G1 sentinel"),target={};
   const snap=()=>({bits:C.progressBits,collapsed:C.collapsed.rifts,doomed:Pelle.isDoomed,am:r.totalAntimatter.toString(),ip:r.totalInfinityPoints.toString(),epRecord:r.totalEternityPoints.toString(),ep:ep.value.toString(),maxEP:player.records.thisReality.maxEP.toString(),tabOpen:tab.isOpen,quoteBits:C.quoteBits,unlocked:all.map(x=>x.hasStrike)});
   const mark=(stage,args=[])=>{if(watch){trace.push({stage,args,state:snap()});if(stage===fault)throw sentinel;}};
   n.strike=function(...args){ok(this===n,"receiver");mark("notice",args);inside=true;try{return old.notice.apply(this,args);}finally{inside=false;}};
   Pelle.resetResourcesForDilation=function(...a){mark("reset",a);return old.reset.apply(this,a);};
   tab.show=function(...a){mark("tab",a);return old.tab.apply(this,a);};
   EventHub.dispatch=function(event,...a){if(event===GAME_EVENT.PELLE_STRIKE_UNLOCKED)mark("event",[event,...a]);return old.dispatch.call(this,event,...a);};
   EventHub.logic.on(GAME_EVENT.PELLE_STRIKE_UNLOCKED,()=>mark("logic"),target);
   window.setTimeout=function(fn,delay,...a){if(watch&&inside){timers.push(Number(delay));return 123;}return old.timer.call(window,fn,delay,...a);};
   const fixture=(s,doomed,already,existing=0)=>{
    watch=false;fault="";Quote.clearAll();C.doomed=doomed;C.progressBits=existing|(already?1<<s.id:0);
    C.collapsed.rifts=true;C.quoteBits=0;Tab.dimensions.show(true);
    ep.value=new Decimal("1e1200");r.totalAntimatter=new Decimal("1e190000");r.totalInfinityPoints=new Decimal("1e65000");r.totalEternityPoints=new Decimal("1e1300");
    player.records.thisReality.maxEP=new Decimal("1e1400");
    container.replaceChildren();trace=[];timers=[];watch=true;
   };
   const actions=[];
   const run=(s,label,faultStage="")=>{
    fault=faultStage;const before=snap(),eligible=s.canBeUnlocked,req=s.requirement,expectedEP=ep.startingValue.toString();
    let error=null;try{s.trigger();}catch(e){ok(e===sentinel,"same exception");error=e.message;}
    const after=snap(),stages=trace.map(x=>x.stage),desired=eligible?["notice",...(s.id===5?["reset"]:[]),"tab","event","logic"]:[];
    const cut=desired.indexOf(faultStage),expected=cut>=0?desired.slice(0,cut+1):desired;
    same(stages,expected,label+" stages");same(error,cut>=0?sentinel.message:null,label+" exception");
    same(after.bits,eligible?before.bits|(1<<s.id):before.bits,label+" bit");
    if(eligible){same(trace[0].state.bits,after.bits,label+" bit before notice");same(trace[0].state.collapsed,true,label+" collapsed at notice");same(trace[0].args,["You encountered a Pelle Strike: "+req],label+" message");}
    same(after.collapsed,eligible&&faultStage!=="notice"?false:true,label+" expand");
    const didReset=eligible&&s.id===5&&faultStage!=="notice"&&faultStage!=="reset";
    if(didReset){same(after.am,new Decimal("1e180000").toString(),label+" AM record");same(after.ip,new Decimal("1e60000").toString(),label+" IP record");same(after.epRecord,new Decimal("1e1050").toString(),label+" EP record");same(after.ep,expectedEP,label+" EP reset");same(after.maxEP,expectedEP,label+" maxEP reset");}
    else for(const k of ["am","ip","epRecord","ep","maxEP"])same(after[k],before[k],label+" unchanged "+k);
    const displayed=eligible&&faultStage!=="notice";
    const dom=[...container.querySelectorAll(".o-notification--strike")].map(x=>x.textContent);
    same(dom,displayed?["You encountered a Pelle Strike: "+req]:[],label+" DOM");
    same(timers.filter(x=>x===2000).length,displayed?1:0,label+" duration");
    const result={label,id:s.id,requirement:req,eligible,before,after,trace:[...trace],timers:[...timers],dom,error};
    trace=[];timers=[];fault="";s.trigger();same(trace,[],label+" repeat suppressed");same(snap(),after,label+" retry no change");
    result.retry={after:snap(),trace:[...trace]};actions.push(result);
   };
   try{
    if(kind==="guards")for(const s of all){fixture(s,false,false);run(s,"not doomed");fixture(s,true,true);run(s,"already obtained");fixture(s,true,false,1<<7);run(s,"eligible, unrelated bit");}
    if(kind==="faults")for(const s of [all[0],all[4]])for(const f of ["notice","reset","tab","event"].filter(f=>s.id===5||f!=="reset")){fixture(s,true,false);run(s,"fault "+f,f);}
    if(kind==="dilationResources"){const s=all[4];fixture(s,true,false,(1<<1)|(1<<2)|(1<<3)|(1<<4));run(s,"fifth strike after earlier strikes");fixture(s,true,true,(1<<1)|(1<<2)|(1<<3)|(1<<4));run(s,"fifth strike duplicate");}
    return {cases:actions};
   }finally{watch=false;n.strike=old.notice;Pelle.resetResourcesForDilation=old.reset;tab.show=old.tab;EventHub.dispatch=old.dispatch;window.setTimeout=old.timer;EventHub.logic.offAll(target);Quote.clearAll();GameIntervals.stop();await GameUI.flushPromise;}
  },kind));
 }
 await scenario(browser,"I90","G1 Pelle strike save and reload",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
   const C=player.celestials.pelle;C.doomed=true;C.progressBits=0;C.collapsed.rifts=true;
   PelleStrikes.infinity.trigger();Quote.clearAll();GameStorage.save(true);GameIntervals.stop();
   return {bits:C.progressBits,collapsed:C.collapsed.rifts,hasStrike:PelleStrikes.infinity.hasStrike,ep:Currency.eternityPoints.value.toString()};
  });
  await ready(page);
  const after=await page.evaluate(()=>{const C=player.celestials.pelle;return {bits:C.progressBits,collapsed:C.collapsed.rifts,hasStrike:PelleStrikes.infinity.hasStrike,ep:Currency.eternityPoints.value.toString()};});
  if(JSON.stringify(before)!==JSON.stringify(after)||!after.hasStrike)throw Error("persisted strike mismatch "+JSON.stringify({before,after}));
  return {cases:[{label:"actual save and reload",before,after}]};
 });
};
