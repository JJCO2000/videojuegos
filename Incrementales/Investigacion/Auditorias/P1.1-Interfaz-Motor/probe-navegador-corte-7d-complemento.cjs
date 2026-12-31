// 7D.1 complementary real-browser scenarios; disposable fixture saves only.
// Observers delegate to original methods. No consumer code changes.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("I112","Infinity dimension unlock, navigation and rejection",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  const d=InfinityDimension(1);player.options.automaticTabSwitching=true;
  Tab.dimensions.antimatter.show(true);
  if(d.isUnlocked||d.unlock()!==false)throw Error("locked fixture");
  player.infinities=new Decimal(1);player.records.thisEternity.maxAM=new Decimal(d.amRequirement);Currency.infinityPoints.value=new Decimal(d.ipRequirement);
  const before=Currency.infinityPoints.value.toString();
  if(!d.canUnlock||d.unlock()!==true||!d.isUnlocked||!Tab.dimensions.infinity.isOpen)throw Error("unlock/navigation");
  if(Currency.infinityPoints.value.toString()!==before)throw Error("unexpected unlock debit");
  Tab.dimensions.antimatter.show(true);if(!d.unlock()||!Tab.dimensions.antimatter.isOpen)throw Error("repeat navigated");
  return {unlocked:true,ipUnchanged:true,repeatNoNavigation:true};
 });
 await run("I113","Crunch and Infinity Challenge real transitions",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.options.confirmations.challenges=false;
  const calls=[],target={};EventHub.logic.on(GAME_EVENT.TAB_CHANGED,()=>calls.push([ui.view.tab,ui.view.subtab]),target);
  try{
   Tab.options.show(true);calls.length=0;
   player.records.thisInfinity.time=120000;player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisInfinity.maxAM=player.antimatter;
   if(!Player.canCrunch)throw Error("crunch fixture");
   bigCrunchReset();if(!Currency.infinities.value.gt(0)||!Currency.infinityPoints.value.gt(0))throw Error("crunch reward");
   const crunch=calls.slice();if(!crunch.length)throw Error("no first crunch navigation");
   const c=InfinityChallenge(1);player.records.thisEternity.maxAM=new Decimal(c.unlockAM);if(!c.isUnlocked)throw Error("IC fixture");
   Tab.options.show(true);calls.length=0;c.start();
   if(!c.isRunning||!player.break||!Tab.dimensions.antimatter.isOpen)throw Error("IC start");
   Tab.options.show(true);calls.length=0;c.exit();
   if(c.isRunning||!Tab.dimensions.antimatter.isOpen)throw Error("IC exit");
   return {firstCrunchEvents:crunch,icStart:true,icExit:true};
  }finally{EventHub.logic.offAll(target);}
 });
 await run("I114","EC study, manual/automatic purchase and respec",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.eternities=new Decimal(1);
  const ec=TimeStudy.eternityChallenge(1),cases=[];
  for(const auto of [false,true]){
   player.timestudy.studies=[ec.config.requirement[0]];player.challenge.eternity.unlocked=0;
   player.challenge.eternity.requirementBits|=1<<ec.id;Currency.timeTheorems.value=new Decimal(100000);
   GameCache.timeStudies.invalidate();GameCache.currentStudyTree.invalidate();
   Tab.dimensions.antimatter.show(true);const before=Currency.timeTheorems.value;
   if(!ec.canBeBought||!ec.purchase(auto)||player.challenge.eternity.unlocked!==1||!Currency.timeTheorems.value.eq(before.minus(ec.cost)))throw Error("EC purchase "+auto);
   if(auto?!Tab.dimensions.antimatter.isOpen:!Tab.challenges.eternity.isOpen)throw Error("EC navigation "+auto);
   const purchased=[ui.view.tab,ui.view.subtab];respecTimeStudies(auto);
   if(player.challenge.eternity.unlocked!==0||player.timestudy.studies.length||(!auto&&!Tab.eternity.studies.isOpen))throw Error("respec "+auto);
   cases.push({auto,purchased,respec:[ui.view.tab,ui.view.subtab]});
  }return {cases};
 });
 await run("I115","Dilation and reality studies actual purchase ordering",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.eternities=new Decimal(1);
  const study=TimeStudy.dilation;
  player.eternityChalls.eterc11=5;player.eternityChalls.eterc12=5;player.timestudy.studies=[231];GameCache.timeStudies.invalidate();GameCache.currentStudyTree.invalidate();Currency.timeTheorems.add(new Decimal(1000000));
  const events=[],target={};EventHub.logic.on(GAME_EVENT.TAB_CHANGED,()=>events.push({tab:ui.view.tab,subtab:ui.view.subtab,dilation:study.isBought,reality:TimeStudy.reality.isBought}),target);
  try{
   Tab.dimensions.antimatter.show(true);events.length=0;
   if(!study.canBeBought)throw Error("dilation fixture requirement "+study.config.requirement.toString());
   const before=Currency.timeTheorems.value;
   if(!study.purchase(false)||!study.isBought||!Currency.timeTheorems.value.eq(before.minus(study.cost)))throw Error("dilation purchase");
   if(events.length!==1||events[0].dilation)throw Error("dilation event ordering "+JSON.stringify(events));
   const dilation=events.slice();player.dilation.studies=[];Currency.timeTheorems.value=new Decimal(1000000);
   Tab.dimensions.antimatter.show(true);events.length=0;
   if(!study.purchase(true)||!study.isBought||events.length)throw Error("quiet dilation");
   player.realities=1;player.dilation.studies=[1,2,3,4,5];Currency.eternityPoints.value=new Decimal("1e8000");player.records.thisReality.maxEP=new Decimal("1e8000");player.reality.perks.add(Perk.firstPerk.id);Currency.timeTheorems.value=new Decimal(1000000);
   const reality=TimeStudy.reality;events.length=0;
   if(!reality.canBeBought)throw Error("reality study fixture requirement "+reality.config.requirement.toString());
   if(!reality.purchase(false)||!reality.isBought||!Tab.reality.glyphs.isOpen||events.length!==1||events[0].reality)throw Error("reality study navigation "+JSON.stringify(events));
   return {dilation,quietNoNavigation:true,reality:events};
  }finally{EventHub.logic.offAll(target);}
 });
 await run("I116","First Eternity and Reality reset navigation",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.options.retryCelestial=false;
  player.infinities=new Decimal(1);for(const d of InfinityDimensions.all)d.isUnlocked=true;
  Currency.infinityPoints.value=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisEternity.maxIP=Currency.infinityPoints.value;
  Tab.options.show(true);
  const trace=[],target={};EventHub.logic.on(GAME_EVENT.TAB_CHANGED,()=>trace.push({tab:ui.view.tab,subtab:ui.view.subtab,eternities:Currency.eternities.value.toString()}),target);
  try{
   if(!Player.canEternity||!eternity(false,false)||!Currency.eternities.value.gt(0))throw Error("eternity fixture/reward");
   if(trace.length!==1||trace[0].eternities!=="0")throw Error("first eternity event ordering "+JSON.stringify(trace));
   const first=trace.slice();player.realities=1;Tab.options.show(true);trace.length=0;
   finishProcessReality(getRealityProps(true));
   if(!Tab.dimensions.antimatter.isOpen||!trace.length)throw Error("reality reset without RU10");
   const reset=trace.slice();player.reality.upgradeBits|=1<<10;Tab.options.show(true);trace.length=0;
   finishProcessReality(getRealityProps(true));
   if(trace.some(x=>x.tab==="dimensions"&&x.subtab==="antimatter"))throw Error("RU10 unexpectedly navigated");
   return {first,reset,withRU10:trace};
  }finally{EventHub.logic.offAll(target);}
 });
 await run("I117","Game loop contingency using real visibility provider",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=false;player.eternities=new Decimal(1);player.infinities=new Decimal(1);
  const tabs=Tabs.all.slice(),subs=Tab.dimensions.subtabs.slice(),original=new Map([...tabs,...subs].map(t=>[t,t.config.hideAt]));
  const restore=()=>{for(const [t,v] of original)t.config.hideAt=v;Tabs.all.splice(0,Tabs.all.length,...tabs);};
  try{
   Tab.options.show(true);const order=tabs.map(t=>t.id);Tab.options.config.hideAt=-1;
   for(const t of tabs)if(t!==Tab.dimensions&&t!==Tab.shop)t.config.hideAt=-1;
   gameLoop(1);if(!Tab.dimensions.isOpen||JSON.stringify(Tabs.all.map(t=>t.id))!==JSON.stringify(order.slice().reverse()))throw Error("fallback/reversal");
   restore();Tab.options.show(true);for(const t of tabs)if(t!==Tab.shop)t.config.hideAt=-1;
   gameLoop(1);if(!Tab.dimensions.time.isOpen)throw Error("no-tab fallback "+ui.view.subtab);
   restore();Tab.dimensions.time.show(true);Tab.dimensions.time.config.hideAt=-1;
   gameLoop(1);if(!Tab.dimensions.infinity.isOpen||JSON.stringify(Tabs.all.map(t=>t.id))!==JSON.stringify(order))throw Error("subtab fallback");
   return {tabFallback:true,allHiddenExceptShop:true,subtabFallback:true,reverseMutation:true,fixture:"transient hideAt thresholds; real gameLoop"};
  }finally{restore();}
 });
 await run("I118","Enslaved exit hidden tab/subtab and Effarig initialization",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.realities=1;Achievement(147).unlock();EffarigUnlock.eternity.unlock();
  const q=Enslaved.quotes.initial;player.celestials.enslaved.quoteBits|=1<<q.id;Quote.clearAll();
  const trace=[],target={};EventHub.logic.on(GAME_EVENT.TAB_CHANGED,()=>trace.push({tab:ui.view.tab,subtab:ui.view.subtab,running:Enslaved.isRunning}),target);
  try{
   for(const mode of ["tab","sub","visible"]){
    player.celestials.enslaved.run=true;Tab.dimensions.antimatter.show(true);
    player.options.hiddenTabBits=mode==="tab"?1<<Tab.dimensions.id:0;
    player.options.hiddenSubtabBits[Tab.dimensions.id]=mode==="sub"?1<<Tab.dimensions.antimatter.id:0;
    trace.length=0;const runs=clearCelestialRuns();
    if(!runs.enslaved||Enslaved.isRunning)throw Error("run flag");
    if(mode==="visible"?trace.length:(!Tab.celestials.enslaved.isOpen||trace.length!==1||trace[0].running))throw Error("hidden exit "+mode+" "+JSON.stringify(trace));
   }
   player.options.hiddenTabBits=0;player.options.hiddenSubtabBits[Tab.dimensions.id]=0;Tab.options.show(true);trace.length=0;
   Effarig.initializeRun();if(!Effarig.isRunning||!Tab.reality.glyphs.isOpen||trace.length!==1)throw Error("Effarig initialize");
   return {hiddenTab:true,hiddenSubtab:true,visibleNoNavigation:true,effarig:true};
  }finally{EventHub.logic.offAll(target);}
 });
 await run("I119","EC request gate and Enslaved combination",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.options.confirmations.challenges=false;player.eternities=new Decimal(1);
  const ec=EternityChallenge(6);ec.requestStart();if(ec.isRunning)throw Error("locked EC request");
  player.challenge.eternity.unlocked=6;player.celestials.enslaved.run=true;EnslavedProgress.challengeCombo.giveProgress();Quote.clearAll();
  Tab.options.show(true);ec.requestStart();
  if(!ec.isRunning||!Tab.challenges.normal.isOpen)throw Error("EC manual combo navigation");
  return {lockedRejected:true,comboNavigation:true};
 });
 await run("I120","Pelle strike navigation and actual event",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
  player.options.automaticTabSwitching=true;player.realities=1;player.reality.imaginaryUpgradeBits|=1<<25;Achievement(147).unlock();player.celestials.pelle.doomed=true;Quote.clearAll();
  let count=0;const target={};EventHub.logic.on(GAME_EVENT.PELLE_STRIKE_UNLOCKED,()=>count++,target);
  try{
   const strike=PelleStrikes.infinity;Tab.dimensions.antimatter.show(true);strike.trigger();
   if(!strike.hasStrike||!Tab.celestials.pelle.isOpen||count!==1||player.celestials.pelle.collapsed.rifts)throw Error("strike transition");
   strike.trigger();if(count!==1)throw Error("duplicate strike");
   return {strike:true,once:true};
  }finally{EventHub.logic.offAll(target);}
 });
 for(const [id,key] of [["I121","teresa"],["I122","effarig"],["I123","enslaved"],["I124","v"],["I125","ra"],["I126","laitela"]]){
  await scenario(browser,id,"Quote through actual unlocked subtab: "+key,page=>page.evaluate(key=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.realities=1;Achievement(147).unlock();
   if(key==="effarig"){Teresa.pouredAmount=TeresaUnlocks.effarig.price;Teresa.checkForUnlocks();}
   if(key==="enslaved"){Teresa.pouredAmount=TeresaUnlocks.effarig.price;Teresa.checkForUnlocks();EffarigUnlock.eternity.unlock();}
   if(key==="v"||key==="ra"){Achievement(151).unlock();}
   if(key==="ra"){player.celestials.v.runUnlocks.fill(6,0,6);V.updateTotalRunUnlocks();V.checkForUnlocks();}
   if(key==="laitela"){const u=ImaginaryUpgrade(15);player.reality.imaginaryUpgReqs|=1<<15;player.reality.iMCap=Number(u.cost)+100;Currency.imaginaryMachines.value=Number(u.cost)+100;if(!u.purchase()&&!u.isBought)throw Error("IM purchase fixture "+JSON.stringify({cost:u.cost,im:Currency.imaginaryMachines.value,available:u.isAvailableForPurchase,canBuy:u.canBeBought,cap:player.reality.iMCap,imUnlocked:MachineHandler.isIMUnlocked}));}
   Quote.clearAll();Modal.hideAll();
   const t=Tab.celestials[key],q=Quotes[key][key==="ra"||key==="laitela"?"unlock":"initial"];
   if(!Tab.celestials.isUnlocked||!t.isUnlocked)throw Error("progression gate "+key);
   player.celestials[key].quoteBits&=~(1<<q.id);Tab.dimensions.antimatter.show(true);
   if(q.isUnlocked)throw Error("quote pre-open");
   t.show(true);
   if(!t.isOpen||!q.isUnlocked||ui.view.quotes.current!==q)throw Error("quote natural entry "+key+" "+ui.view.subtab);
   Quote.clearAll();Tab.dimensions.antimatter.show(true);t.show(true);
   if(!t.isOpen||Quote.isOpen||!q.isUnlocked)throw Error("duplicate quote "+key);
   return {key,realTabShow:true,actualQuoteBit:true,deduplicated:true,fixture:"synthetic progression prerequisites, no direct view coordinates"};
  },key));
 }
};
