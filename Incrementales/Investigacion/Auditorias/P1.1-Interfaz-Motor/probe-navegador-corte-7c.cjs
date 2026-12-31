// Corte 7C.1: real browser, actual modal provider / Vue controls / engine consumers.
// Disposable save for each scenario, no external requests or production saves.
module.exports=async function modalFamily(browser,scenario){
 const click=async(page,text)=>{const button=page.getByRole("button",{name:text,exact:true});await button.waitFor({state:"visible",timeout:10000});await button.click();};
 await scenario(browser,"I106","7C glyph delete cancellation and confirmation",async page=>{
  const before=await page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.options.confirmations.glyphSacrifice=true;
   const glyph={...GlyphGenerator.cursedGlyph(),type:"power",effects:1,level:10,rawLevel:10,strength:1,id:777,idx:0};
   player.reality.glyphs.inventory=[glyph];player.reality.glyphs.active=[];player.reality.glyphs.protectedRows=0;
   Glyphs.refresh();GameCache.glyphInventorySpace.invalidate();Glyphs.validate();
   // Drain the real inventory refresh events before opening a dialog which closes on GLYPHS_CHANGED.
   GameUI.update();await GameUI.flushPromise;Modal.hideAll();
   const g=Glyphs.inventory[0];GlyphSacrificeHandler.deleteGlyph(g,false);
   if(!Modal.glyphDelete.isOpen||Modal.glyphDelete.props.idx!==0)throw Error("glyph modal/payload");
   GameUI.update();await GameUI.flushPromise;return {id:g.id,inventory:player.reality.glyphs.inventory.map(x=>x.id)};
  });
  try {await click(page,"Cancel");} catch(e){throw Error("glyph Cancel missing: "+JSON.stringify(await page.evaluate(()=>({current:ui.view.modal.current?.component?.name,open:Modal.glyphDelete.isOpen,queue:ui.view.modal.queue.length,text:[...document.querySelectorAll(".c-modal-message")].map(x=>x.textContent.slice(0,300))})))+" "+e.message);}
  await page.waitForFunction(()=>!Modal.glyphDelete.isOpen);
  const cancelled=await page.evaluate(async()=>{const ids=player.reality.glyphs.inventory.map(x=>x.id);if(!ids.includes(777))throw Error("Cancel deleted glyph");GlyphSacrificeHandler.deleteGlyph(Glyphs.inventory[0],false);GameUI.update();await GameUI.flushPromise;return ids;});
  // The actual confirmation text can differ from the generic Confirm button.
  await page.locator(".c-modal__confirm-btn").last().click();
  await page.waitForFunction(()=>!player.reality.glyphs.inventory.some(x=>x.id===777));
  return {before,cancelled,accepted:await page.evaluate(()=>player.reality.glyphs.inventory.map(x=>x.id))};
 });
 await scenario(browser,"I107","7C Normal Challenge actual cancel and accept",async page=>{
  const before=await page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();
   player.infinities=new Decimal(1);player.options.confirmations.challenges=true;player.challenge.normal.current=0;
   if(!Tab.challenges.isUnlocked)throw Error("challenge fixture not unlocked");
   NormalChallenge(2).requestStart();if(!Modal.startNormalChallenge.isOpen||Modal.startNormalChallenge.props.id!==2)throw Error("challenge modal");
   GameUI.update();await GameUI.flushPromise;return {challenge:player.challenge.normal.current,am:player.antimatter.toString()};
  });
  await click(page,"Cancel");await page.waitForFunction(()=>!Modal.startNormalChallenge.isOpen);
  const cancelled=await page.evaluate(async()=>{const x={challenge:player.challenge.normal.current,am:player.antimatter.toString()};if(x.challenge!==0)throw Error("cancel started challenge");NormalChallenge(2).requestStart();GameUI.update();await GameUI.flushPromise;return x;});
  if(JSON.stringify(cancelled)!==JSON.stringify(before))throw Error("Cancel mutated progress");
  await page.locator(".c-modal__confirm-btn").last().click();
  await page.waitForFunction(()=>player.challenge.normal.current===2);
  return {before,cancelled,accepted:await page.evaluate(()=>({challenge:player.challenge.normal.current,am:player.antimatter.toString()}))};
 });
 await scenario(browser,"I108","7C report: Speedrun unlock and actual modal queue priority",async page=>page.evaluate(async()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;Quote.clearAll();Modal.hideAll();player.speedrun.isUnlocked=false;
  Speedrun.unlock();if(!player.speedrun.isUnlocked||!Modal.message.isOpen||Modal.message.currPriority!==3)throw Error("speedrun unlock");
  const first=Modal.message.message;Speedrun.unlock();if(Modal.message.message!==first)throw Error("duplicate");
  Modal.hideAll();Modal.message.show("first",{},1);Modal.message.show("lower",{},0);if(Modal.message.message!=="first")throw Error("lower priority");
  Modal.message.show("higher",{},3);if(Modal.message.currPriority!==1)throw Error("legacy priority");
  Modal.message.show("middle",{},2);if(Modal.message.message!=="middle")throw Error("legacy priority replacement");
  GameUI.update();await GameUI.flushPromise;const snap={unlock:player.speedrun.isUnlocked,priority:Modal.message.currPriority,final:Modal.message.message};
  Modal.hideAll();if(ui.view.modal.queue.length!==0)throw Error("hide all");return snap;
 }));
};
