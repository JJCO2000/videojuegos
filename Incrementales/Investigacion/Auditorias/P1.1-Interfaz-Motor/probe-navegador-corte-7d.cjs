// Focal integration, each scenario on a disposable save. No changes to consumers.
module.exports=async function(browser,scenario){
 await scenario(browser,"I109","7D challenge authority and automatic navigation",async page=>page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.options.confirmations.challenges=false;player.options.automaticTabSwitching=true;
   player.infinities=new Decimal(0);player.challenge.normal.current=0;
   if(Tab.challenges.isUnlocked)throw Error("fresh fixture unexpectedly unlocked challenges");
   NormalChallenge(2).requestStart();NormalChallenge(2).start();
   if(player.challenge.normal.current!==0)throw Error("locked challenge started");
   player.infinities=new Decimal(1);
   if(!Tab.challenges.isUnlocked)throw Error("challenge fixture not unlocked");
   Tab.challenges.normal.show(true);NormalChallenge(2).requestStart();
   if(player.challenge.normal.current!==2||!Tab.dimensions.antimatter.isOpen)throw Error("challenge navigation or start");
   Tab.challenges.normal.show(true);player.options.automaticTabSwitching=false;NormalChallenge(2).exit();
   if(player.challenge.normal.current!==0||!Tab.challenges.normal.isOpen)throw Error("exit with navigation disabled");
   return {lockedRejected:true,started:2,exit:player.challenge.normal.current,tab:ui.view.tab,subtab:ui.view.subtab};
 }));
 await scenario(browser,"I110","7D real provider manual, automatic and notifications",async page=>page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.options.automaticTabSwitching=false;Tab.dimensions.antimatter.show(true);
   const before=[ui.view.tab,ui.view.subtab];Tab.options.show(false);
   if(JSON.stringify(before)!==JSON.stringify([ui.view.tab,ui.view.subtab]))throw Error("disabled automatic navigation");
   Tab.options.show(true);if(!Tab.options.isOpen)throw Error("manual navigation failed");
   player.options.automaticTabSwitching=true;
   const notification=Tab.dimensions.key+Tab.dimensions.antimatter.key;player.tabNotifications.add(notification);
   Tab.dimensions.antimatter.show(false);
   if(!Tab.dimensions.antimatter.isOpen||player.tabNotifications.has(notification))throw Error("auto navigation/notification");
   if(player.options.lastOpenTab!==Tab.dimensions.id||player.options.lastOpenSubtab[Tab.dimensions.id]!==Tab.dimensions.antimatter.id)throw Error("last tab persistence");
   return {before,after:[ui.view.tab,ui.view.subtab],notificationCleared:true,lastTab:player.options.lastOpenTab};
 }));
 await scenario(browser,"I111","7D actual TAB_CHANGED quote callback routing",async page=>page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   // Observe delegated calls, not a replacement for the real quote implementation.
   const entries=[[Teresa.quotes.initial,Tab.celestials.teresa],[Effarig.quotes.initial,Tab.celestials.effarig],[Enslaved.quotes.initial,Tab.celestials.enslaved],[V.quotes.initial,Tab.celestials.v],[Ra.quotes.unlock,Tab.celestials.ra],[Laitela.quotes.unlock,Tab.celestials.laitela]];
   const calls=[],restores=[];
   try {
     for(const [q,t] of entries){const original=q.show;const own=Object.getOwnPropertyDescriptor(q,"show");Object.defineProperty(q,"show",{configurable:true,value:function(...args){calls.push(t.key);return original.apply(this,args);}});restores.push(()=>own?Object.defineProperty(q,"show",own):delete q.show);}
     Tab.dimensions.antimatter.show(true);if(calls.length)throw Error("quote on unrelated tab");
     // Set view coordinates directly to exercise registered event routing independently of progression unlocks.
     for(const [,t] of entries){Quote.clearAll();ui.view.tab=Tab.celestials.key;ui.view.subtab=t.key;const count=calls.length;EventHub.dispatch(GAME_EVENT.TAB_CHANGED,Tab.celestials,t);if(calls.length!==count+1||calls.at(-1)!==t.key)throw Error("quote routing "+t.key);}
     return {calls,syntheticViewCoordinates:true,realQuoteMethods:true};
   } finally {for(const restore of restores.reverse())restore();Quote.clearAll();}
 }));
};
