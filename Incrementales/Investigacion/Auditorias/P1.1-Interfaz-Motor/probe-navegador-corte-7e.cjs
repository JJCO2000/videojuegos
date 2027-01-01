// Focal 7E.1 scenarios in actual disposable laboratory runtime; not player saves.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("E701","Galaxy resets, emoji, initialization and bulk limit",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.confirmations.antimatterGalaxy=false;
  const cases=[];player.eternities=new Decimal(1e6);
  function prepare(){player.dimensions.antimatter[7].amount=new Decimal(1e6);player.records.thisInfinity.maxAM=new Decimal(10);player.dimensionBoosts=0;
   if(!Galaxy.canBeBought||!Galaxy.requirement.isSatisfied)throw Error("galaxy fixture "+JSON.stringify({req:Galaxy.requirement.amount,amount:AntimatterDimension(8).totalAmount.toString(),can:Galaxy.canBeBought}));}
  for(const [emoji,bulk,manual] of [[true,false,true],[false,false,false],[true,true,false],[false,true,false]]){
   (emoji?Notation.emoji:Notation.scientific).setAsCurrent(true);prepare();
   const old=player.galaxies,count=player.requirementChecks.permanent.emojiGalaxies,limit=old+3;
   if(bulk&&!EternityMilestone.autobuyMaxGalaxies.isReached)throw Error("bulk milestone");
   if(manual)manualRequestGalaxyReset(false);else if(!requestGalaxyReset(bulk,limit))throw Error("request rejected");
   const gained=player.galaxies-old,delta=player.requirementChecks.permanent.emojiGalaxies-count;
   if(gained!==(bulk?3:1)||delta!==(emoji?gained+(bulk?1:0):0))throw Error("galaxy/emoji "+JSON.stringify({emoji,bulk,gained,delta}));
   cases.push({emoji,bulk,manual,gained,delta});
  }
  prepare();Notation.emoji.setAsCurrent(true);const old=player.galaxies,count=player.requirementChecks.permanent.emojiGalaxies;
  if(requestGalaxyReset(false,old)!==false||player.galaxies!==old||player.requirementChecks.permanent.emojiGalaxies!==count)throw Error("limit rejection");
  return {cases,rejected:true};
 });
 await run("E702","New Game actual carryover and reset, cosmetic chosen",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const chosen=GlyphAppearanceHandler.lockedSets[0];if(!chosen)throw Error("no cosmetic fixture");
  GlyphAppearanceHandler.chosenFromModal={id:chosen};
  player.records.fullGameCompletions=4;player.records.previousRunRealTime=50;player.records.realTimePlayed=25;
  player.reality.automator.constants={};player.reality.automator.constantSortOrder=[];
  player.speedrun.isActive=false;player.speedrun.isUnlocked=true;
  player.options.newUI=true;player.options.news.enabled=false;player.options.themeModern="Normal";Notation.emoji.setAsCurrent(true);
  player.options.confirmations.glyphSelection=false;
  Modal.message.show("7E fixture");Quote.addToQueue(Enslaved.quotes.initial);if(!Modal.isOpen&&!Modal.message.isOpen)throw Error("modal fixture");
  let trace=[];const wrap=(o,k,label)=>{const original=o[k];o[k]=function(...a){trace.push(label);return original.apply(this,a)};return()=>{o[k]=original}};
  const restores=[wrap(GlyphAppearanceHandler,"unlockSet","cosmetic"),wrap(Modal,"hideAll","modal"),wrap(Quote,"clearAll","quote"),wrap(GameStorage,"hardReset","reset")];
  try{NG.startNewGame();GameIntervals.stop();}finally{restores.reverse().forEach(f=>f())}
  if(player.records.fullGameCompletions!==5||player.records.previousRunRealTime!==75||!player.reality.glyphs.cosmetics.unlockedFromNG.includes(chosen))throw Error("carryover "+JSON.stringify({completions:player.records.fullGameCompletions,time:player.records.previousRunRealTime,sets:player.reality.glyphs.cosmetics.unlockedFromNG}));
  if(player.options.notation!==Notation.emoji.name||ui.notationName!==Notation.emoji.name||ui.view.newUI!==true||ui.view.news!==false||!player.options.confirmations.glyphSelection||Theme.currentName()!=="Normal"||Quote.isOpen)throw Error("restore options");
  if(JSON.stringify(trace.slice(0,4))!==JSON.stringify(["cosmetic","modal","quote","reset"]))throw Error("reset order "+JSON.stringify(trace));
  return {chosen,completions:5,previousRunRealTime:75,notification:player.reality.glyphs.cosmetics.glowNotification,notation:player.options.notation,theme:Theme.currentName(),trace,modalQueue:ui.view.modal.queue.length};
 });
 await run("E703","Carryover without completion and classic theme",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  player.records.fullGameCompletions=2;player.records.previousRunRealTime=10;player.records.realTimePlayed=20;
  player.options.newUI=false;player.options.themeClassic="Normal";player.options.news.enabled=true;Notation.scientific.setAsCurrent();
  const sets=[...player.reality.glyphs.cosmetics.unlockedFromNG];NG.restartWithCarryover();GameIntervals.stop();
  if(player.records.fullGameCompletions!==2||player.records.previousRunRealTime!==30||JSON.stringify(sets)!==JSON.stringify(player.reality.glyphs.cosmetics.unlockedFromNG)||ui.view.newUI!==false||ui.view.news!==true||player.options.notation!==Notation.scientific.name)throw Error("non-completion carryover");
  return {completions:2,previousRunRealTime:30,sets,theme:Theme.currentName(),notation:player.options.notation};
 });
 await run("E704","Reality animation with real DOM and controlled media/time",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;const video=document.getElementById("realityanimbg"),uiEl=document.getElementById("ui");if(!video||!uiEl)throw Error("animation elements");
  const originalTimeout=window.setTimeout,originalPlay=video.play;const cases=[];
  try{for(const dark of [true,false]){
   player.options.newUI=dark;player.options[dark?"themeModern":"themeClassic"]="Normal";let timers=[],plays=0;
   window.setTimeout=(fn,ms,...args)=>{timers.push({fn,ms,args});return 1};video.play=()=>{plays++;return Promise.resolve()};
   runRealityAnimation();const filter=video.style.filter;if(filter!==(dark?"invert(1)":"")||video.style.display!=="block"||uiEl.style.userSelect!=="none")throw Error("animation immediate");
   if(JSON.stringify(timers.map(t=>t.ms))!==JSON.stringify([2000,10000]))throw Error("animation timing");
   for(const t of timers)t.fn(...t.args);
   if(video.style.display!=="none"||uiEl.style.userSelect!=="auto"||plays!==2)throw Error("animation cleanup");
   cases.push({dark,filter,timers:timers.map(t=>t.ms),plays});
  }}finally{window.setTimeout=originalTimeout;video.play=originalPlay}
  return {cases};
 });
 await run("E705","Manual Reality actual progression and perk refresh",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.animations.reality=false;
  player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");player.records.thisReality.maxEP=new Decimal("1e4000");player.realities=0;
  // The 154 achievement grants a stochastic 10% extra Reality on a <=5-second run.
  // This scenario measures ordinary manual Reality and perk refresh, not this reward.
  player.records.thisReality.time=6000;player.records.thisReality.realTime=6000;
  if(Time.thisReality.totalSeconds<=5||Achievement(154).isUnlocked||simulatedRealityCount(false)!==0)throw Error("E705 ordinary Reality fixture");
  const original=PerkNetwork.updatePerkColor,trace=[];PerkNetwork.updatePerkColor=function(...a){trace.push(player.realities);return original.apply(this,a)};
  try{processManualReality(false,undefined);GameIntervals.stop();}finally{PerkNetwork.updatePerkColor=original}
  if(player.realities!==1||!trace.includes(1))throw Error("Reality/perk "+JSON.stringify({realities:player.realities,trace}));
  return {realities:player.realities,trace,glyphs:Glyphs.allGlyphs.length};
 });
};
