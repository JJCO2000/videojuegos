// 7E.1 supplementary scenarios ONLY; carry forward E701-E705 on identical runtime.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("E706","Actual galaxy autobuyer and uninitialized notation fallback",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.confirmations.antimatterGalaxy=false;
  player.eternities=new Decimal(1e6);Notation.emoji.setAsCurrent(true);
  function prepare(){player.dimensions.antimatter[7].amount=new Decimal(1e6);player.records.thisInfinity.maxAM=new Decimal(10);if(!Galaxy.canBeBought||!Galaxy.requirement.isSatisfied)throw Error("galaxy fixture");}
  prepare();const before=player.galaxies,c=player.requirementChecks.permanent.emojiGalaxies;
  const oldInit=GameUI.initialized;try{GameUI.initialized=false;if(Notations.current!==Notation.mixedScientific)throw Error("initial fallback");if(!requestGalaxyReset(false))throw Error("uninitialized reset");}finally{GameUI.initialized=oldInit;}
  if(player.galaxies!==before+1||player.requirementChecks.permanent.emojiGalaxies!==c)throw Error("uninitialized counter");
  prepare();const old=player.galaxies,n=player.requirementChecks.permanent.emojiGalaxies;const a=Autobuyer.galaxy;
  a.limitGalaxies=true;a.maxGalaxies=old+2;if(!a.isBuyMaxUnlocked)throw Error("bulk fixture");
  a.tick();const gained=player.galaxies-old,delta=player.requirementChecks.permanent.emojiGalaxies-n;
  if(gained!==2||delta!==3)throw Error("autobuyer counter "+JSON.stringify({gained,delta}));
  return {uninitialized:{gained:1,emojiDelta:0},autobuyer:{gained,delta}};
 });
 await run("E707","Invalid saved notation normalizes on actual load, direct invalid runtime exception",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const fixture=GameSaveSerializer.deserialize(GameSaveSerializer.serialize(player));fixture.options.notation="7E invalid notation";
  GameStorage.loadPlayerObject(fixture);GameIntervals.stop();
  if(player.options.notation!==Notation.mixedScientific.name||ui.notationName!==Notation.mixedScientific.name)throw Error("invalid save not normalized");
  const normalized=player.options.notation;NG.restartWithCarryover();GameIntervals.stop();if(player.options.notation!==normalized)throw Error("normalized restart");
  player.options.notation="7E invalid runtime";let error=null;try{NG.restartWithCarryover();}catch(e){error=e.name+": "+e.message}finally{GameIntervals.stop();}
  if(!error?.includes("setAsCurrent"))throw Error("direct invalid runtime exception "+error);
  return {normalized,loadedAndRestarted:true,directRuntimeException:error,classification:"normal loader repairs invalid name; direct in-memory mutation required in this probe"};
 });
 await run("E708","Cosmetic fallback, invalid selection, completion speedrun carryover",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.newUI=true;
  const cosmetics=player.reality.glyphs.cosmetics;const initial=[...cosmetics.unlockedFromNG];const locked=GlyphAppearanceHandler.lockedSets.slice();
  if(!locked.length)throw Error("no locked cosmetics");GlyphAppearanceHandler.chosenFromModal={id:"invalid-7e"};GlyphAppearanceHandler.unlockSet();
  if(JSON.stringify(initial)!==JSON.stringify(cosmetics.unlockedFromNG))throw Error("invalid cosmetic mutated");
  cosmetics.unlockedFromNG=Object.keys(GameDatabase.reality.glyphCosmeticSets);const all=cosmetics.unlockedFromNG.length;GlyphAppearanceHandler.chosenFromModal=null;GlyphAppearanceHandler.unlockSet();
  if(cosmetics.unlockedFromNG.length!==all)throw Error("no locked sets mutated");
  cosmetics.unlockedFromNG=initial;GlyphAppearanceHandler.chosenFromModal=null;
  player.speedrun.isActive=true;player.speedrun.isUnlocked=true;player.speedrun.name="7E fixture";player.records.fullGameCompletions=3;
  const original=GlyphAppearanceHandler.unlockSet;GlyphAppearanceHandler.unlockSet=function(...a){const rng=Math.random;try{Math.random=()=>0;return original.apply(this,a)}finally{Math.random=rng}};
  try{NG.startNewGame();GameIntervals.stop();}finally{GlyphAppearanceHandler.unlockSet=original}
  const retained=player.reality.glyphs.cosmetics.unlockedFromNG,record=player.speedrun.previousRuns[4];
  if(player.records.fullGameCompletions!==4||retained.length!==initial.length+1||!retained.includes(locked[0])||record?.name!=="7E fixture")throw Error("fallback or speedrun "+JSON.stringify({retained,record,completions:player.records.fullGameCompletions}));
  return {invalidSelectionNoMutation:true,allUnlockedNoMutation:true,fallback:locked[0],speedrunRecord:record.name,completions:4};
 });
};