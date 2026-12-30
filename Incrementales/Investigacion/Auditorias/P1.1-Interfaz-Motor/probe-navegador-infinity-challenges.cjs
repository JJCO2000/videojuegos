// N07: actual Decimal/catalog/notification/antimatter setter in disposable browser contexts.
module.exports=async function infinityBaseline(browser,scenario){
 for(const [id,kind] of [["I78","thresholds"],["I79","guards"],["I80","orderFaults"],["I81","directAndAdd"]])
 await scenario(browser,id,"N07 "+kind,async page=>page.evaluate(kind=>{
  GameIntervals.stop();Quote.clearAll();Tab.dimensions.show(true);player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(b,m)=>{if(!b)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const all=InfinityChallenges.all,thresholds=all.map(x=>x.unlockAM.toString()),D=x=>new Decimal(x),dec=x=>x.toString();
  same(thresholds.map(x=>D(x).exponent),[2000,11000,12000,14000,18000,22500,23000,28000],"catalog thresholds");
  const n=TabNotification.ICUnlock,aut=TabNotification.newAutobuyer,not=GameUI.notify,container=document.getElementById("notification-container"),icKey="challengesinfinity",autoKey="automationautobuyers",icBit=1<<n.config.id,autoBit=1<<aut.config.id,other=1<<7;
  const snap=()=>({am:dec(player.antimatter),i:dec(player.records.thisInfinity.maxAM),e:dec(player.records.thisEternity.maxAM),r:dec(player.records.thisReality.maxAM),p:dec(player.celestials.pelle.records.totalAntimatter),total:dec(player.records.totalAntimatter),noAM:player.requirementChecks.reality.noAM,bits:player.challenge.infinity.completedBits,mask:player.triggeredTabNotificationBits,highlight:[...player.tabNotifications].sort(),hidden:player.options.hiddenTabBits,sub:[...player.options.hiddenSubtabBits],unlocked:all.map(x=>x.isUnlocked),next:InfinityChallenges.nextIC?.id??null});
  const old={clear:n.clearTrigger,try:n.tryTrigger,autoClear:aut.clearTrigger,autoTry:aut.tryTrigger,notice:not.infinity,timer:window.setTimeout};
  const sentinel=Error("E sentinel");let observe=false,trace=[],timers=[],fault="",noticeCount=0;
  const emit=(type,args=[])=>{if(observe){trace.push({type,args,state:snap()});if(type==="notice")noticeCount++;if(type===fault||(fault==="notice2"&&type==="notice"&&noticeCount===2))throw sentinel;}};
  n.clearTrigger=function(...args){emit("clear");return old.clear.apply(this,args);};n.tryTrigger=function(...args){emit("try");return old.try.apply(this,args);};
  aut.clearTrigger=function(...args){emit("autoClear");return old.autoClear.apply(this,args);};aut.tryTrigger=function(...args){emit("autoTry");return old.autoTry.apply(this,args);};
  not.infinity=function(...args){ok(this===not,"notification receiver");emit("notice",args);return old.notice.apply(this,args);};
  window.setTimeout=function(fn,delay,...args){if(!observe)return old.timer.call(window,fn,delay,...args);timers.push(Number(delay));return 123;};
  const fixture=o=>{
   observe=false;container.replaceChildren();player.celestials.pelle.doomed=!!o.doomed;player.celestials.pelle.upgrades.delete(PelleUpgrade.keepInfinityChallenges.id);if(o.keep)player.celestials.pelle.upgrades.add(PelleUpgrade.keepInfinityChallenges.id);
   player.eternities=D(o.auto?7:o.eternity?1:0);player.realities=0;player.achievementBits[12]&=~4;if(o.achievement)player.achievementBits[12]|=4;
   player.antimatter=D(10);player.records.thisInfinity.maxAM=D(100);player.records.thisEternity.maxAM=o.record?all[o.record-1].unlockAM:D(100);
   player.records.thisReality.maxAM=D(1000);player.records.totalAntimatter=D(100);player.requirementChecks.reality.noAM=true;
   player.celestials.pelle.records.totalAntimatter=o.pelle?all[o.pelle-1].unlockAM:D(100);player.challenge.infinity.completedBits=o.completed||0;
   player.triggeredTabNotificationBits=icBit|autoBit|other;player.tabNotifications=new Set([icKey,autoKey,"other-audit"]);
   player.options.hiddenTabBits=1<<Tab.challenges.id;player.options.hiddenSubtabBits[Tab.challenges.id]=1<<Tab.challenges.infinity.id;
   GameCache.cheapestAntimatterAutobuyer.invalidate();
   ok(Achievement(133).isUnlocked===!!o.achievement,"achievement fixture");ok(Pelle.isDoomed===!!o.doomed,"doom fixture");
   if(o.keep)ok(PelleUpgrade.keepInfinityChallenges.canBeApplied,"keep fixture");
   if(o.auto)ok(EternityMilestone.autoIC.isReached,"auto fixture");
  };
  function action(o){
   fixture(o);trace=[];timers=[];noticeCount=0;fault=o.fault||"";
   const target=all[(o.target||1)-1].unlockAM.times(o.factor??1),before=snap(),initial=JSON.parse(JSON.stringify(player,GameSaveSerializer.jsonConverter)),amount=target.minus(player.antimatter),setValue=o.add?player.antimatter.plus(amount):target;
   const eligible=TabNotification.ICUnlock.config.condition(),autoIC=EternityMilestone.autoIC.isReached,cost=GameCache.cheapestAntimatterAutobuyer.value,ec03=!!cost&&setValue.gte(cost);
   const expectedUnlocks=all.filter((ic,i)=>{if(before.unlocked[i])return false;if(before.bits&(1<<ic.id))return false;return setValue.gte(ic.unlockAM);}).map(ic=>ic.id);
   const ids=autoIC||!before.next?[]:expectedUnlocks;
   const seq=[];for(const id of ids)seq.push(["clear"],["notice",id],["try"]);if(!o.direct&&ec03)seq.push(["autoClear"],["autoTry"]);
   let faultIndex=seq.findIndex(x=>x[0]===fault);if(fault==="notice2")faultIndex=seq.findIndex((x,i)=>x[0]==="notice"&&seq.slice(0,i).filter(t=>t[0]==="notice").length===1);
   const attempted=faultIndex<0?seq:seq.slice(0,faultIndex+1);
   let thrown=false,ret;observe=true;try{if(o.direct)ret=InfinityChallenges.notifyICUnlock(target);else if(o.add)ret=Currency.antimatter.add(amount);else Currency.antimatter.value=target;}catch(e){if(e!==sentinel)throw e;thrown=true;}finally{observe=false;}
   const after=snap();same(thrown,faultIndex>=0,"propagation");same(trace.map(x=>x.type),attempted.map(x=>x[0]),"sequence");
   for(const t of trace){same([t.state.am,t.state.i,t.state.e,t.state.r,t.state.p,t.state.bits],[before.am,before.i,before.e,before.r,before.p,before.bits],"pre-assignment at every callback");}
   const notices=attempted.filter(x=>x[0]==="notice");same(trace.filter(x=>x.type==="notice").map(x=>x.args),notices.map(x=>["You have unlocked Infinity Challenge "+x[1],7000]),"message");
   const rendered=notices.length-Number(thrown&&attempted.at(-1)[0]==="notice"),dom=[...container.children].map(n=>({text:n.textContent,classes:[...n.classList]}));
   same(dom.map(x=>x.text),notices.slice(0,rendered).map(x=>"You have unlocked Infinity Challenge "+x[1]),"DOM");ok(dom.every(x=>x.classes.includes("o-notification--infinity")),"category");same(timers,Array.from({length:rendered},()=>[500,7000]).flat(),"duration");
   let ec=before.mask,keys=new Set(before.highlight),expectedHidden=before.hidden,expectedSub=[...before.sub];
   for(let k=0;k<attempted.length;k++){let type=attempted[k][0];if(thrown&&k===attempted.length-1)break;
    if(type==="clear"){ec&=~icBit;keys.delete(icKey);}
    if(type==="try"&&eligible){ec|=icBit;keys.add(icKey);expectedHidden&=~(1<<Tab.challenges.id);expectedSub[Tab.challenges.id]&=~(1<<Tab.challenges.infinity.id);}
    if(type==="autoClear"){ec&=~autoBit;keys.delete(autoKey);}
    if(type==="autoTry"&&aut.config.condition()){ec|=autoBit;keys.add(autoKey);expectedHidden&=~(1<<Tab.automation.id);expectedSub[Tab.automation.id]&=~(1<<Tab.automation.autobuyers.id);}
   }
   same(after.mask,ec,"trigger mask");same(after.highlight,[...keys].sort(),"highlight");same(after.hidden,expectedHidden,"visibility");same(after.sub,expectedSub,"subvisibility");
   const assign=!o.direct&&!thrown;
   same([after.am,after.i,after.e,after.r,after.p],[assign?dec(setValue):before.am,assign?dec(D(before.i).max(setValue)):before.i,assign?dec(D(before.e).max(setValue)):before.e,assign?dec(D(before.r).max(setValue)):before.r,assign&&o.doomed?dec(D(before.p).max(setValue)):before.p],"resource and record exact");
   same(after.bits,before.bits,"no completed bit change");same(after.total,o.add&&assign?dec(D(before.total).add(amount)):before.total,"total produced");same(after.noAM,o.add&&assign?false:before.noAM,"noAM");
   const full=JSON.parse(JSON.stringify(player,GameSaveSerializer.jsonConverter)),changed=[];function walk(a,b,p){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==="object"&&typeof b==="object"){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+"."+k);}else changed.push({path:p,before:a,after:b});}
   walk(initial,full,"player");ok(changed.every(x=>/^player\.(antimatter$|records\.(thisInfinity\.maxAM|thisEternity\.maxAM|thisReality\.maxAM|totalAntimatter)$|celestials\.pelle\.records\.totalAntimatter$|requirementChecks\.reality\.noAM$|triggeredTabNotificationBits$|tabNotifications(\.|$)|options\.(hiddenTabBits$|hiddenSubtabBits\.))/.test(x.path)),"unexpected mutations "+JSON.stringify(changed));
   return {opt:o,thresholds,target:dec(target),autoIC,eligible,cost:String(cost),before,after,trace,dom,timers,changed,thrown,returned:ret===undefined?"undefined":ret};
  }
  try{const opts=kind==="thresholds"?[{target:1,factor:.99},{target:1},{target:1,factor:1.01},{target:2,record:1},{target:4,record:2},{target:8,record:7},{target:8,record:8},{target:8}]:
   kind==="guards"?[{target:4,auto:true},{target:4,achievement:true},{target:4,achievement:true,doomed:true},{target:5,doomed:true,keep:true,pelle:3},{target:4,completed:(1<<2)|(1<<3)},{target:4,eternity:true}]:
   kind==="orderFaults"?["clear","notice","notice2","try","autoClear","autoTry"].map(fault=>({target:3,fault})):
   [{target:2,direct:true},{target:2,direct:true,record:1},{target:2,direct:true,fault:"notice"},{target:2,add:true},{target:2,add:true,fault:"notice"}];
   return {kind,cases:opts.map(action)};
  }finally{observe=false;n.clearTrigger=old.clear;n.tryTrigger=old.try;aut.clearTrigger=old.autoClear;aut.tryTrigger=old.autoTry;not.infinity=old.notice;window.setTimeout=old.timer;container.replaceChildren();}
 },kind));
};