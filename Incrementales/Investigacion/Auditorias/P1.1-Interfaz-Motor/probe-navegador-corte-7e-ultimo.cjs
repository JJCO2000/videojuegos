// 7E.1 supplementary scenarios ONLY; carry forward E701-E705 on identical runtime.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("E708","Cosmetic fallback, invalid selection, completion speedrun carryover",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.newUI=true;
  const cosmetics=player.reality.glyphs.cosmetics;const initial=[...cosmetics.unlockedFromNG];const locked=GlyphAppearanceHandler.lockedSets.slice();
  if(!locked.length)throw Error("no locked cosmetics");GlyphAppearanceHandler.chosenFromModal={id:"invalid-7e"};GlyphAppearanceHandler.unlockSet();
  if(JSON.stringify(initial)!==JSON.stringify(cosmetics.unlockedFromNG))throw Error("invalid cosmetic mutated");
  cosmetics.unlockedFromNG=Object.keys(GameDatabase.reality.glyphCosmeticSets);const all=cosmetics.unlockedFromNG.length;GlyphAppearanceHandler.chosenFromModal=null;GlyphAppearanceHandler.unlockSet();
  if(cosmetics.unlockedFromNG.length!==all)throw Error("no locked sets mutated");
  cosmetics.unlockedFromNG=[...initial];GlyphAppearanceHandler.chosenFromModal=null;
  player.speedrun.isActive=true;player.speedrun.isUnlocked=true;player.speedrun.name="7E fixture";player.records.fullGameCompletions=3;
  const original=GlyphAppearanceHandler.unlockSet;GlyphAppearanceHandler.unlockSet=function(...a){const rng=Math.random;try{Math.random=()=>0;return original.apply(this,a)}finally{Math.random=rng}};
  try{NG.startNewGame();GameIntervals.stop();}finally{GlyphAppearanceHandler.unlockSet=original}
  const retained=player.reality.glyphs.cosmetics.unlockedFromNG,record=player.speedrun.previousRuns[4];
  if(player.records.fullGameCompletions!==4||retained.length!==initial.length+1||!retained.includes(locked[0])||record?.name!=="7E fixture")throw Error("fallback or speedrun "+JSON.stringify({retained,record,completions:player.records.fullGameCompletions}));
  return {invalidSelectionNoMutation:true,allUnlockedNoMutation:true,fallback:locked[0],speedrunRecord:record.name,completions:4};
 });
};