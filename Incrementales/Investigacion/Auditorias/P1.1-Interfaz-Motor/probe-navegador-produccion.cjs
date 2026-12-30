// Corte 6B.1: real-browser characterization on disposable synthetic saves.
// Reuse the unchanged P0.3 scenario runner; no application code is replaced.
module.exports=async function production(browser,scenario) {
 await scenario(browser,"I34","Tickspeed: guards, exact debit, tutorial and actual multipliers",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  player.challenge.normal.current=0;player.challenge.eternity.current=0;player.challenge.infinity.current=0;
  const eq=(a,b,m)=>{if(!new Decimal(a).eq(b))throw Error(m+": "+a+" != "+b);};
  const ok=(x,m)=>{if(!x)throw Error(m);};
  const snap=()=>({am:Currency.antimatter.value.toString(),bought:player.totalTickBought,free:player.totalTickGained,
   cost:Tickspeed.cost.toString(),last:player.records.thisInfinity.lastBuyTime,req:player.requirementChecks.permanent.singleTickspeed,
   chall2:player.chall2Pow,tutorial:player.tutorialActive,uiTutorial:ui.view.tutorialActive});
  await GameUI.flushPromise;
  const oldUpdate=GameUI.update,oldSubtract=Currency.antimatter.subtract,oldTutorial=Tutorial.turnOffEffect,trace=[],target={};
  GameUI.update=function(){trace.push({op:"update",state:snap()});return oldUpdate.call(this);};
  Currency.antimatter.subtract=function(cost){trace.push({op:"debit",cost:cost.toString(),state:snap()});return oldSubtract.call(this,cost);};
  Tutorial.turnOffEffect=function(state){trace.push({op:"tutorial",state:snap()});return oldTutorial.call(this,state);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push({op:"flush",state:snap()}),target);
  try {
   const guard=(name)=>{const prev=snap();trace.length=0;ok(buyTickSpeed()===false,name+" return");ok(JSON.stringify(snap())===JSON.stringify(prev),name+" state");ok(trace.length===0&&!GameUI.flushPromise,name+" effects");};
   player.totalTickBought=0;player.chall9TickspeedCostBumps=0;
   Currency.antimatter.value=Tickspeed.cost.times(2);await GameUI.flushPromise;ok(!Tickspeed.isUnlocked,"locked fixture");guard("locked");
   player.dimensions.antimatter[1].bought=1;
   ok(Tickspeed.isUnlocked,"unlock fixture");
   Currency.antimatter.value=Tickspeed.cost.minus(1);await GameUI.flushPromise;guard("insufficient");
   Currency.antimatter.value=Tickspeed.cost.times(2);player.challenge.eternity.current=9;await GameUI.flushPromise;
   ok(!Tickspeed.isAvailableForPurchase,"EC9 fixture");guard("EC9");player.challenge.eternity.current=0;
   const imaginaryBits=player.reality.imaginaryUpgradeBits,disableContinuum=player.auto.disableContinuum;
   player.reality.imaginaryUpgradeBits|=1<<15;player.auto.disableContinuum=false;
   ok(Laitela.continuumActive,"continuum fixture");guard("continuum");
   player.reality.imaginaryUpgradeBits=imaginaryBits;player.auto.disableContinuum=disableContinuum;
   player.totalTickBought=310;player.break=false;Currency.antimatter.value=Tickspeed.cost.times(2);await GameUI.flushPromise;
   ok(Tickspeed.cost.gte(Decimal.NUMBER_MAX_VALUE),"limit fixture");guard("unbroken infinity limit");
   player.totalTickBought=0;player.break=false;player.totalTickGained=2;
   player.tutorialState=TUTORIAL_STATE.TICKSPEED;ui.view.tutorialState=TUTORIAL_STATE.TICKSPEED;
   player.tutorialActive=true;ui.view.tutorialActive=true;
   player.records.thisInfinity.time=4242;player.records.thisInfinity.lastBuyTime=123;player.chall2Pow=0.75;
   const cost=Tickspeed.cost,initial=cost.times(3),base=Tickspeed.baseValue,mult=Tickspeed.multiplier;
   eq(cost,1000,"initial scale");Currency.antimatter.value=initial;await GameUI.flushPromise;trace.length=0;
   const before=snap();ok(buyTickSpeed()===true,"purchase");
   eq(Currency.antimatter.value,initial.minus(cost),"debit");eq(Tickspeed.cost,cost.times(10),"next cost");
   ok(player.totalTickBought===before.bought+1&&player.totalTickGained===before.free,"counts");
   ok(player.records.thisInfinity.lastBuyTime===4242&&player.requirementChecks.permanent.singleTickspeed===before.req+1,"records");
   ok(!player.tutorialActive&&!ui.view.tutorialActive&&player.chall2Pow===0.75,"tutorial/challenge");
   ok(Math.abs(Tickspeed.baseValue.div(base.times(mult)).toNumber()-1)<1e-12,"base multiplier relation");
   ok(Math.abs(Tickspeed.perSecond.times(Tickspeed.current).div(1000).toNumber()-1)<1e-12,"per-second inverse");
   ok(trace.map(x=>x.op).join(",")==="tutorial,debit,update","sync order");ok(trace[2].state.am===Currency.antimatter.value.toString()&&trace[2].state.bought===player.totalTickBought&&trace[2].state.last===4242,"update observes committed state");
   await GameUI.flushPromise;ok(trace.map(x=>x.op).join(",")==="tutorial,debit,update,flush","deferred order");
   return {guards:5,before,after:snap(),multiplier:mult.toString(),baseBefore:base.toString(),baseAfter:Tickspeed.baseValue.toString(),trace:trace.map(x=>x.op)};
  } finally{GameUI.update=oldUpdate;Currency.antimatter.subtract=oldSubtract;Tutorial.turnOffEffect=oldTutorial;EventHub.ui.offAll(target);}
 }));
 await scenario(browser,"I35","Tickspeed: challenges 2/9 and grouped updates",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.dimensions.antimatter[1].bought=1;
  player.challenge.infinity.current=0;player.challenge.eternity.current=0;
  const ok=(x,m)=>{if(!x)throw Error(m);};const trace=[],target={};
  const update=GameUI.update,sub=Currency.antimatter.subtract,bump=Tickspeed.multiplySameCosts;
  GameUI.update=function(){trace.push(["update",player.totalTickBought,player.chall2Pow,Currency.antimatter.value.toString()]);return update.call(this);};
  Currency.antimatter.subtract=function(cost){trace.push(["debit",cost.toString()]);return sub.call(this,cost);};
  Tickspeed.multiplySameCosts=function(){trace.push(["bump"]);return bump.call(this);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push(["flush"]),target);
  try{
   player.challenge.normal.current=2;player.chall2Pow=0.75;const c1=Tickspeed.cost;Currency.antimatter.value=c1.times(20);
   await GameUI.flushPromise;trace.length=0;const prev=Currency.antimatter.value,bought=player.totalTickBought;
   ok(buyTickSpeed()===true,"NC2 buy");const c2=Tickspeed.cost;ok(buyTickSpeed()===true,"NC2 second buy");
   ok(player.chall2Pow===0&&player.totalTickBought===bought+2&&Currency.antimatter.value.eq(prev.minus(c1).minus(c2)),"NC2 state");
   ok(trace.map(x=>x[0]).join(",")==="debit,update,debit,update","NC2 sync order");
   await GameUI.flushPromise;ok(trace.map(x=>x[0]).join(",")==="debit,update,debit,update,flush","NC2 grouped");
   const nc2=trace.slice();player.challenge.normal.current=9;player.totalTickBought=1;Currency.antimatter.value=Tickspeed.cost.times(2);await GameUI.flushPromise;trace.length=0;
   const cost=Tickspeed.cost,amount=Currency.antimatter.value;
   const dims=AntimatterDimensions.all.map(d=>({d,b:d.costBumps,matching:d.cost.e===cost.e}));
   ok(dims.some(o=>o.matching),"NC9 positive matching fixture");ok(buyTickSpeed()===true,"NC9 buy");ok(Currency.antimatter.value.eq(amount.minus(cost)),"NC9 debit");
   ok(dims.every(o=>o.d.costBumps===o.b+(o.matching?1:0)),"NC9 same-cost bumps");
   ok(trace.map(x=>x[0]).join(",")==="bump,debit,update","NC9 order");await GameUI.flushPromise;
   ok(trace.map(x=>x[0]).join(",")==="bump,debit,update,flush","NC9 deferred");
   return {nc2,nc9:trace,matchingDimensions:dims.filter(o=>o.matching).length};
  }finally{GameUI.update=update;Currency.antimatter.subtract=sub;Tickspeed.multiplySameCosts=bump;EventHub.ui.offAll(target);}
 }));
 await scenario(browser,"I36","Replicanti: manual chance, interval, galaxies, caps and EC8",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.replicanti.unl=true;
  const ok=(x,m)=>{if(!x)throw Error(m);};const out=[],trace=[],target={};
  const update=GameUI.update,sub=Currency.infinityPoints.subtract;
  const snap=u=>({ip:Currency.infinityPoints.value.toString(),base:u.baseCost.toString(),cost:u.cost.toString(),value:u.value,limit:player.eterc8repl});
  let active;
  GameUI.update=function(){trace.push({op:"update",state:snap(active)});return update.call(this);};
  Currency.infinityPoints.subtract=function(cost){trace.push({op:"debit",cost:cost.toString(),state:snap(active)});return sub.call(this,cost);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push({op:"flush"}),target);
  try{
   for(const [name,u] of Object.entries(ReplicantiUpgrade)){
    active=u;player.challenge.eternity.current=0;player.eterc8repl=40;
    Currency.infinityPoints.value=u.cost.div(10);await GameUI.flushPromise;trace.length=0;let before=snap(u);
    ok(u.purchase()===undefined&&JSON.stringify(snap(u))===JSON.stringify(before)&&trace.length===0&&!GameUI.flushPromise,name+" insufficient");
    Currency.infinityPoints.value=u.cost.times(3);player.eterc8repl=0;await GameUI.flushPromise;trace.length=0;before=snap(u);
    ok(u.purchase()===undefined&&JSON.stringify(snap(u))===JSON.stringify(before)&&trace.length===0&&!GameUI.flushPromise,name+" zero limit");
    player.challenge.eternity.current=8;player.eterc8repl=1;
    const actualCost=u.cost,base=u.baseCost,val=u.value,expectedVal=name==="chance"?Math.round((val+.01)*100)/100:name==="interval"?Math.max(val*.9,u.cap):val+1;
    const factor=name==="chance"?new Decimal("1e15"):name==="interval"?new Decimal("1e10"):Decimal.pow(10,25+5*val);
    const funds=actualCost.times(3);Currency.infinityPoints.value=funds;await GameUI.flushPromise;trace.length=0;before=snap(u);
    ok(u.purchase()===undefined,name+" return");ok(Currency.infinityPoints.value.eq(funds.minus(actualCost))&&u.baseCost.eq(base.times(factor)),name+" currency/base");
    ok(u.value===expectedVal&&player.eterc8repl===0,name+" value/EC8");ok(trace.map(x=>x.op).join(",")==="debit,update",name+" sync order");
    ok(trace[1].state.value===expectedVal&&trace[1].state.limit===0&&trace[1].state.ip===Currency.infinityPoints.value.toString(),name+" update snapshot");
    const after=snap(u);u.purchase();ok(trace.length===2&&JSON.stringify(after)===JSON.stringify(snap(u)),name+" second blocked");
    await GameUI.flushPromise;ok(trace.map(x=>x.op).join(",")==="debit,update,flush",name+" flush");out.push({name,before,after,factor:factor.toString(),trace:trace.map(x=>x.op)});
   }
   player.challenge.eternity.current=0;player.eterc8repl=40;
   for(const u of [ReplicantiUpgrade.chance,ReplicantiUpgrade.interval]){
    active=u;u.value=u.cap;Currency.infinityPoints.value=u.cost.times(4);await GameUI.flushPromise;trace.length=0;const state=snap(u);
    ok(u.isCapped&&u.purchase()===undefined&&trace.length===0&&JSON.stringify(snap(u))===JSON.stringify(state),"cap rejection");
   }
   return {manual:out,rejectionCases:11,caps:2};
  }finally{GameUI.update=update;Currency.infinityPoints.subtract=sub;EventHub.ui.offAll(target);}
 }));
 await scenario(browser,"I37","Replicanti: repeated interval autobuyer, distinct bulk chance route",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.replicanti.unl=true;player.eterc8repl=40;
  player.challenge.eternity.current=0;
  const ok=(x,m)=>{if(!x)throw Error(m);};const trace=[],target={};const update=GameUI.update,sub=Currency.infinityPoints.subtract;
  GameUI.update=function(){trace.push("update");return update.call(this);};
  Currency.infinityPoints.subtract=function(cost){trace.push("debit");return sub.call(this,cost);};
  EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push("flush"),target);
  try{
   const u=ReplicantiUpgrade.interval;u.value=100;const cost=u.cost,base=u.baseCost,second=cost.times(1e10),funds=second.times(2);
   Currency.infinityPoints.value=funds;await GameUI.flushPromise;trace.length=0;u.autobuyerTick();
   ok(u.value===81&&u.baseCost.eq(base.times(1e20))&&Currency.infinityPoints.value.eq(funds.minus(cost).minus(second)),"interval bulk exact");
   ok(trace.join(",")==="debit,update,debit,update","two sync requests");await GameUI.flushPromise;ok(trace.join(",")==="debit,update,debit,update,flush","one flush");const interval=trace.slice();
   const chance=ReplicantiUpgrade.chance;chance.value=0.99;const cc=chance.cost,cb=chance.baseCost,cf=cc.times(2);
   Currency.infinityPoints.value=cf;await GameUI.flushPromise;trace.length=0;chance.autobuyerTick();
   ok(chance.value===1&&chance.baseCost.eq(cb.times(1e15))&&Currency.infinityPoints.value.eq(cf.minus(cc)),"chance bulk exact");
   ok(trace.join(",")==="debit"&&!GameUI.flushPromise,"bulk chance no update");
   const chanceTrace=trace.slice();
   const g=ReplicantiUpgrade.galaxies;g.value=0;g.baseCost=g.baseCostAfterCount(0);
   const gc=g.cost,gf=gc.times(2);Currency.infinityPoints.value=gf;await GameUI.flushPromise;trace.length=0;g.autobuyerTick();
   ok(g.value===1&&g.baseCost.eq(g.baseCostAfterCount(1))&&Currency.infinityPoints.value.eq(gf.minus(gc)),"galaxy bulk exact");
   ok(trace.join(",")==="debit"&&!GameUI.flushPromise,"bulk galaxy no update");
   return {interval,intervalValue:u.value,intervalCost:u.baseCost.toString(),chance:chanceTrace,chanceValue:chance.value,galaxies:trace.slice(),galaxyValue:g.value};
  }finally{GameUI.update=update;Currency.infinityPoints.subtract=sub;EventHub.ui.offAll(target);}
 }));
 await scenario(browser,"I38","Replicanti: galaxy cost scaling at distant/remote and EC6",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.replicanti.unl=true;player.eterc8repl=40;
  const g=ReplicantiUpgrade.galaxies,ok=(x,m)=>{if(!x)throw Error(m);},out=[];
  const old=GameUI.update;let calls=0;GameUI.update=function(){calls++;return old.call(this);};
  try{
   for(const ec of [0,6]){
    player.challenge.eternity.current=ec;
    for(const n of [g.distantRGStart-1,g.distantRGStart,g.remoteRGStart-1,g.remoteRGStart]){
     g.value=n;g.baseCost=g.baseCostAfterCount(n);
     const factor=g.baseCostAfterCount(n+1).div(g.baseCost),expected=g.baseCostAfterCount(n+1);
     const funds=g.cost.times(2),cost=g.cost;
     Currency.infinityPoints.value=funds;await GameUI.flushPromise;calls=0;
     ok(g.purchase()===undefined&&g.value===n+1&&g.baseCost.eq(expected)&&Currency.infinityPoints.value.eq(funds.minus(cost))&&calls===1,"scaling "+ec+"/"+n);
     out.push({ec,n,cost:cost.toString(),factor:factor.toString(),next:g.baseCost.toString()});await GameUI.flushPromise;
    }
   }
   return {cases:out};
  }finally{GameUI.update=old;}
 }));
 await scenario(browser,"I39","Presentation exception: state remains committed on both purchase routes",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.dimensions.antimatter[1].bought=1;player.replicanti.unl=true;
  const ok=(x,m)=>{if(!x)throw Error(m);};
  const u=ReplicantiUpgrade.chance,c=Tickspeed.cost,rc=u.cost,am=c.times(2),ip=rc.times(2);
  Currency.antimatter.value=am;Currency.infinityPoints.value=ip;await GameUI.flushPromise;
  const b=player.totalTickBought,v=u.value,old=GameUI.update;let calls=0;
  GameUI.update=function(){calls++;throw Error("presentation sentinel");};
  const throws=f=>{try{f();}catch(e){return e.message==="presentation sentinel";}return false;};
  try{
   ok(throws(()=>buyTickSpeed())&&Currency.antimatter.value.eq(am.minus(c))&&player.totalTickBought===b+1,"tickspeed exception semantics");
   ok(throws(()=>u.purchase())&&Currency.infinityPoints.value.eq(ip.minus(rc))&&u.value===Math.round((v+.01)*100)/100,"replicanti exception semantics");
   ok(calls===2&&!GameUI.flushPromise,"no swallowed error or extra scheduling");return {calls,committed:true,propagated:true};
  }finally{GameUI.update=old;}
 }));
};
