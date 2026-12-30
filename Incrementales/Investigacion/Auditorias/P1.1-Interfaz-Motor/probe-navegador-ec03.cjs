// This probe is called by the diagnostic browser runner in a disposable CI checkout.
// No application source is changed; each scenario owns a fresh browser context and synthetic save.
const assert=require("node:assert/strict");
module.exports=async function ec03(browser,scenario,ready) {
 await scenario(browser,"I28","EC03: Decimal real, umbral, orden y máscaras",async page=>page.evaluate(()=>{
  GameIntervals.stop();Quote.clearAll();Tab.dimensions.show(true);player.auto.autobuyersOn=false;
  const cache=GameCache.cheapestAntimatterAutobuyer;cache.invalidate();
  const cost=cache.value;if(!Number.isFinite(cost)||cost<=0)throw Error("Initial threshold fixture");
  const t=new Decimal(cost),n=TabNotification.newAutobuyer,key="automationautobuyers",bit=1<<12;
  const tab=Tab.automation,sub=tab.autobuyers,tabBit=1<<tab.id,subBit=1<<sub.id,otherTab=1<<9,otherSub=1<<1,otherNotif=1<<7;
  Currency.antimatter.value=t.div(100);
  player.records.thisInfinity.maxAM=t.div(10);player.records.thisEternity.maxAM=t.times(2);player.records.thisReality.maxAM=t.div(2);
  player.triggeredTabNotificationBits=bit|otherNotif;player.tabNotifications=new Set([key,"other-audit"]);
  player.options.hiddenTabBits=tabBit|otherTab;player.options.hiddenSubtabBits[tab.id]=subBit|otherSub;
  const events=[],clear=n.clearTrigger,trigger=n.tryTrigger;
  const observe=name=>events.push([name,player.antimatter.toString(),player.records.thisInfinity.maxAM.toString()]);
  n.clearTrigger=function(){observe("clear");return clear.call(this);};n.tryTrigger=function(){observe("try");return trigger.call(this);};
  try {
   Currency.antimatter.value=t.div(10);
   if(events.length||!player.tabNotifications.has(key)||!(player.triggeredTabNotificationBits&bit)||player.options.hiddenTabBits!==(tabBit|otherTab))throw Error("Below threshold mutated notification");
   const previous=player.antimatter.toString(),record=player.records.thisInfinity.maxAM.toString();
   Currency.antimatter.value=t;
   if(JSON.stringify(events)!==JSON.stringify([["clear",previous,record],["try",previous,record]]))throw Error("Pre-assignment order");
   if(!player.antimatter.eq(t)||!player.records.thisInfinity.maxAM.eq(t)||!player.records.thisEternity.maxAM.eq(t.times(2))||!player.records.thisReality.maxAM.eq(t))throw Error("Balances/maxima");
   if(player.triggeredTabNotificationBits!==(bit|otherNotif)||!player.tabNotifications.has(key)||!player.tabNotifications.has("other-audit")||player.options.hiddenTabBits!==otherTab||player.options.hiddenSubtabBits[tab.id]!==otherSub)throw Error("Mask preservation");
   events.length=0;Currency.antimatter.value=t;Currency.antimatter.value=t.times(10);
   if(events.map(e=>e[0]).join(",")!=="clear,try,clear,try"||!player.antimatter.eq(t.times(10)))throw Error("Repeated assignment/above");
   return {threshold:t.toString(),belowPreserved:true,order:true,exactDecimal:true,unrelatedMasks:true,repeated:true};
  } finally {n.clearTrigger=clear;n.tryTrigger=trigger;}
 }));
 await scenario(browser,"I29","EC03: navegación real, entrar y salir",async page=>page.evaluate(()=>{
  GameIntervals.stop();Quote.clearAll();Tab.dimensions.show(true);
  const cache=GameCache.cheapestAntimatterAutobuyer;cache.invalidate();const t=new Decimal(cache.value),key="automationautobuyers",bit=1<<12;
  if(!t.gt(0))throw Error("Threshold fixture");player.records.totalAntimatter=t.times(10);
  Currency.antimatter.value=t;
  if(!player.tabNotifications.has(key))throw Error("Initial highlight");
  Tab.automation.autobuyers.show(true);
  if(Tabs.current!==Tab.automation||Tabs.current._currentSubtab!==Tab.automation.autobuyers||player.tabNotifications.has(key))throw Error("Real entering must clear highlight");
  Currency.antimatter.value=t;
  if(player.tabNotifications.has(key)||!(player.triggeredTabNotificationBits&bit))throw Error("Suppression on exact target");
  Tab.dimensions.show(true);
  Currency.antimatter.value=t;
  if(!player.tabNotifications.has(key)||!(player.triggeredTabNotificationBits&bit))throw Error("Reactivation after leaving");
  return {entered:true,suppressed:true,left:true,retriggered:true};
 }));
 await scenario(browser,"I30","EC03: caché real sin automatizadores elegibles",async page=>page.evaluate(()=>{
  GameIntervals.stop();const cache=GameCache.cheapestAntimatterAutobuyer;cache.invalidate();const before=cache.value;
  if(!Number.isFinite(before)||before<=0)throw Error("Initial threshold fixture");
  const all=Autobuyer.antimatterDimension.zeroIndexed.concat(Autobuyer.tickspeed);
  for(const a of all)a.data.isBought=true;
  cache.invalidate();const empty=cache.value;
  if(Number.isFinite(empty)&&empty>0)throw Error("Unexpected eligible threshold");
  const n=TabNotification.newAutobuyer,key="automationautobuyers",bit=1<<12,clear=n.clearTrigger,trigger=n.tryTrigger;
  let calls=0;n.clearTrigger=function(){calls++;return clear.call(this);};n.tryTrigger=function(){calls++;return trigger.call(this);};
  player.triggeredTabNotificationBits|=bit;player.tabNotifications.add(key);
  try{
   Currency.antimatter.value=new Decimal(before).times(10);
   if(calls||!player.tabNotifications.has(key)||!(player.triggeredTabNotificationBits&bit))throw Error("Empty threshold triggered");
   return {eligibleBefore:String(before),emptyThreshold:String(empty),bought:all.length,calls};
  }finally{n.clearTrigger=clear;n.tryTrigger=trigger;}
 }));
 await scenario(browser,"I31","EC03: exclusión real de Pelle y récord",async page=>page.evaluate(()=>{
  GameIntervals.stop();Quote.clearAll();Tab.dimensions.show(true);
  const cache=GameCache.cheapestAntimatterAutobuyer,prior=player.celestials.pelle.doomed,n=TabNotification.newAutobuyer,key="automationautobuyers",bit=1<<12,tab=Tab.automation,sub=tab.autobuyers;
  try{
   player.celestials.pelle.doomed=true;cache.invalidate();const cost=cache.value;
   if(!Number.isFinite(cost)||cost<=0||!Pelle.isDoomed)throw Error("Doomed fixture");
   const t=new Decimal(cost);player.celestials.pelle.records.totalAntimatter=t.div(10);
   player.triggeredTabNotificationBits|=bit;player.tabNotifications.add(key);
   player.options.hiddenTabBits|=1<<tab.id;player.options.hiddenSubtabBits[tab.id]|=1<<sub.id;
   Currency.antimatter.value=t;
   if(player.triggeredTabNotificationBits&bit||player.tabNotifications.has(key)||!(player.options.hiddenTabBits&(1<<tab.id))||!(player.options.hiddenSubtabBits[tab.id]&(1<<sub.id)))throw Error("Doomed clear/suppress");
   if(!player.antimatter.eq(t)||!player.celestials.pelle.records.totalAntimatter.eq(t))throw Error("Doomed resource record");
   return {cleared:true,suppressed:true,visibilityPreserved:true,record:true,condition:n.config.condition()};
  }finally{player.celestials.pelle.doomed=prior;cache.invalidate();}
 }));
 await scenario(browser,"I32","EC03: serialización y recarga de notificación real",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Tab.dimensions.show(true);
   const cache=GameCache.cheapestAntimatterAutobuyer;cache.invalidate();const t=new Decimal(cache.value),tab=Tab.automation,key="automationautobuyers",bit=1<<12;
   if(!t.gt(0))throw Error("Threshold fixture");
   player.records.totalAntimatter=t.times(10);
   player.options.hiddenTabBits|=1<<tab.id;player.options.hiddenSubtabBits[tab.id]|=1<<tab.autobuyers.id;
   Currency.antimatter.value=t;
   if(!player.tabNotifications.has(key)||!(player.triggeredTabNotificationBits&bit))throw Error("Pre-save state");
   GameStorage.save(true);GameIntervals.stop();
   const s=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey)).saves[0];
   if(!s.tabNotifications.includes(key)||!(s.triggeredTabNotificationBits&bit)||s.options.hiddenTabBits&(1<<tab.id)||s.options.hiddenSubtabBits[tab.id]&(1<<tab.autobuyers.id))throw Error("Serialized state");
   return {highlight:true,trigger:true,hiddenTab:false,hiddenSubtab:false};
  });
  await ready(page);
  const after=await page.evaluate(()=>{const tab=Tab.automation;return {highlight:player.tabNotifications.has("automationautobuyers"),trigger:!!(player.triggeredTabNotificationBits&(1<<12)),hiddenTab:!!(player.options.hiddenTabBits&(1<<tab.id)),hiddenSubtab:!!(player.options.hiddenSubtabBits[tab.id]&(1<<tab.autobuyers.id))};});
  assert.deepEqual(after,before);return {before,after,reload:true};
 });
 await scenario(browser,"I33","EC03: cruce real de umbral durante progreso offline",async page=>{
  const before=await page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=true;player.auto.autobuyersOn=false;Quote.clearAll();Tab.dimensions.show(true);
   const cache=GameCache.cheapestAntimatterAutobuyer;cache.invalidate();const cost=cache.value;
   if(!Number.isFinite(cost)||cost<=0)throw Error("Threshold fixture");
   const t=new Decimal(cost);Currency.antimatter.value=t.div(10);
   player.dimensions.antimatter[0].amount=t.times(100);player.dimensions.antimatter[0].bought=1;
   TabNotification.newAutobuyer.clearTrigger();
   if(player.tabNotifications.has("automationautobuyers")||!player.antimatter.lt(t))throw Error("Before offline");
   if(!AntimatterDimension(1).productionPerSecond.gt(t))throw Error("Offline production fixture");
   const data={threshold:t.toString(),before:player.antimatter.toString(),time:player.speedrun.offlineTimeUsed};
   player.lastUpdate=Date.now()-20000;GameStorage.save(true);GameIntervals.stop();return data;
  });
  await ready(page);
  const after=await page.evaluate(t=>({above:player.antimatter.gte(new Decimal(t)),highlight:player.tabNotifications.has("automationautobuyers"),bit:!!(player.triggeredTabNotificationBits&(1<<12)),amount:player.antimatter.toString(),time:player.speedrun.offlineTimeUsed}),before.threshold);
  assert(after.above);assert(after.highlight);assert(after.bit);assert(after.time-before.time>=10000);
  return {before,after,offlineThresholdCrossing:true};
 });
};
