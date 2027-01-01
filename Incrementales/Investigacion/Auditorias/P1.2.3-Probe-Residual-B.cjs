// Tests against the existing disposable browser runtime only. No game code changed.
// Distinguishes route equality, conditional-policy exclusions and controlled rejection.
module.exports=async function(browser,scenario,ready){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const refresh=async page=>{await page.evaluate(()=>{GameIntervals.stop();localStorage.clear()});await ready(page)};
 const common=async page=>page.evaluate(()=>{GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.hotkeys=true;Modal.hideAll();});
 const show=async page=>page.evaluate(async()=>{GameUI.update();await GameUI.flushPromise;await new Promise(r=>setTimeout(r,60));document.activeElement.blur()});
 const act=async(page,route,cfg)=>{
  if(route==="button")await page.locator(cfg.selector).first().click({timeout:3500});
  else if(route==="key")await page.keyboard.press(cfg.key);
  else if(route==="auto")await page.evaluate(cfg.auto);
  else await page.evaluate(cfg.api);
  await page.evaluate(async()=>{GameIntervals.stop();await GameUI.flushPromise});
 };
 // Independent fresh synthetic save per route; actual keyboard events, browser clicks, public request API.
 async function compare(page,cfg){
  const rows={},issues={};
  for(const route of cfg.auto?["api","button","key","auto"]:["api","button","key"]){
   try{
    await refresh(page);await common(page);await page.evaluate(cfg.setup);await show(page);
    const before=await page.evaluate(cfg.snap);await act(page,route,cfg);
    const after=await page.evaluate(cfg.snap);rows[route]={before,after};
    if(cfg.cancel){await page.locator(".c-modal-message button:visible").filter({hasText:"Cancel"}).first().click({timeout:3500});await show(page);rows[route].cancelled=await page.evaluate(cfg.snap);}
   }catch(e){issues[route]=e.message.slice(0,1500)}
  }
  const reference=rows.api?.after, initial=rows.api?.before;
  const checks={};for(const route of ["button","key",...(cfg.auto?["auto"]:[])]){
   checks[route]=!!reference&&!!rows[route]&&eq(initial,rows[route].before)&&eq(reference,rows[route].after);
  }
  checks.positive=!!reference&&cfg.positive(reference,initial);
  if(cfg.cancel)for(const route of ["api","button","key"])checks["cancel_"+route]=!!rows[route]?.cancelled&&eq(rows[route].before,rows[route].cancelled);
  return {rows,issues,checks};
 }
 await scenario(browser,"B212","Max All: DOM, key and API equivalence only, inherited pricing untouched",async page=>compare(page,{
  selector:".o-primary-btn--buy-max:visible, .modes-container button:visible:has-text('Max All')",key:"m",
  setup:()=>{Currency.antimatter.value=new Decimal(200000);player.dimensions.antimatter[1].bought=1;player.dimensions.antimatter[1].amount=new Decimal(1);Tab.dimensions.antimatter.show();},
  api:()=>maxAll(),
  snap:()=>({am:Currency.antimatter.value.toString(),dims:AntimatterDimensions.all.map(d=>({bought:d.bought,amount:d.amount.toString()})),tick:player.totalTickBought,flag:player.requirementChecks.infinity.maxAll}),
  positive:(a,b)=>a.flag&&a.dims.reduce((s,d)=>s+d.bought,0)>b.dims.reduce((s,d)=>s+d.bought,0)
 }));
 await scenario(browser,"B213","Automator pause/resume real DOM and keyboard; cold-start policy separate",async page=>{
  const rows={},issues={};
  for(const route of ["api","button","key"]){try{
   await refresh(page);await common(page);
   await page.evaluate(()=>{
    player.reality.automator.forceUnlock=true;player.reality.automator.type=AUTOMATOR_TYPE.TEXT;
    const script=AutomatorBackend.newScript();script.persistent.content="pause 1 s\nstop";AutomatorData.selectEditorScript(script.id);ui.view.tabs.reality.automator.editorScriptID=script.id;
    Tab.reality.automator.show();AutomatorBackend.start(script.id);if(!AutomatorBackend.isRunning)throw Error("automator script not running");
   });await show(page);
   const snapshot=()=>page.evaluate(()=>({running:AutomatorBackend.isRunning,on:AutomatorBackend.isOn,mode:AutomatorBackend.mode,line:AutomatorBackend.currentLineNumber,script:AutomatorBackend.scriptName}));
   const before=await snapshot();
   if(route==="button")await page.locator(".c-automator__controls .fa-pause:visible").first().click({timeout:3500});
   else if(route==="key")await page.keyboard.press("u");
   else await page.evaluate(()=>AutomatorBackend.pause());
   await show(page);const paused=await snapshot();
   if(route==="button")await page.locator(".c-automator__controls .fa-play:visible, .c-automator__controls .fa-play-circle:visible, .c-automator__controls .fa-eject:visible").first().click({timeout:3500});
   else if(route==="key")await page.keyboard.press("u");
   else await page.evaluate(()=>{AutomatorBackend.mode=AUTOMATOR_MODE.RUN});
   await show(page);const resumed=await snapshot();rows[route]={before,paused,resumed};
  }catch(e){issues[route]=e.message.slice(0,1500)}}
  return {rows,issues,checks:{button:!!rows.api&&eq(rows.button,rows.api),key:!!rows.api&&eq(rows.key,rows.api),positive:!!rows.api&&rows.api.before.running&&!rows.api.paused.running&&rows.api.paused.on&&rows.api.resumed.running&&rows.api.before.line===rows.api.resumed.line}};
 });
 await scenario(browser,"B214","Dilation actual entry with confirmation disabled: DOM/key/request",async page=>compare(page,{
  selector:"button.o-dilation-btn:visible",key:"l",
  setup:()=>{player.dilation.studies=[1];Currency.eternities.value=new Decimal(100);player.options.confirmations.dilation=false;player.options.animations.dilation=false;
   Currency.infinityPoints.value=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisEternity.maxIP=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisEternity.time=1234;player.records.thisEternity.realTime=1234;Tab.eternity.dilation.show();},
  api:()=>startDilatedEternityRequest(),
  snap:()=>({active:player.dilation.active,eternities:Currency.eternities.value.toString(),ep:Currency.eternityPoints.value.toString(),tp:Currency.tachyonParticles.value.toString(),dt:Currency.dilatedTime.value.toString()}),
  positive:(a,b)=>!b.active&&a.active
 }));
 await scenario(browser,"B215","Big Crunch actual scheduler against existing manual public request",async page=>{
  const rows={},issues={};
  for(const route of ["api","auto"]){try{
   await refresh(page);await common(page);
   await page.evaluate(()=>{NormalChallenge(12).complete();player.options.confirmations.bigCrunch=false;player.options.animations.bigCrunch=false;player.break=false;
    Currency.infinities.value=new Decimal(1);Currency.infinityPoints.value=new Decimal(0);player.records.thisInfinity.time=1234;player.records.thisInfinity.realTime=1234;
    Currency.antimatter.value=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisInfinity.maxAM=new Decimal(Decimal.NUMBER_MAX_VALUE);
    if(!Player.canCrunch)throw Error("crunch fixture");});
   const snap=()=>page.evaluate(()=>({ip:Currency.infinityPoints.value.toString(),infinities:Currency.infinities.value.toString(),bought:player.dimensions.antimatter[0].bought,canCrunch:Player.canCrunch}));
   const before=await snap();let eligible=null;
   if(route==="api")await page.evaluate(()=>manualBigCrunchResetRequest());
   else eligible=await page.evaluate(()=>{const a=Autobuyer.bigCrunch;for(const b of Autobuyers.all)if(b.isActive)b.isActive=false;a.isActive=true;player.records.realTimePlayed=1e7;a.data.lastTick=0;player.auto.autobuyersOn=true;if(!a.canTick||!a.willInfinity)throw Error("crunch ineligible");if(Autobuyers.all.some(b=>b!==a&&b.canTick))throw Error("other eligible auto");Autobuyers.tick();return true});
   await show(page);rows[route]={before,after:await snap(),eligible};
  }catch(e){issues[route]=e.message.slice(0,1500)}}
  return {rows,issues,checks:{eligible:rows.auto?.eligible===true,matched:!!rows.api&&!!rows.auto&&eq(rows.api.before,rows.auto.before)&&eq(rows.api.after,rows.auto.after),positive:!!rows.api&&Number(rows.api.after.ip)>0&&!rows.api.after.canCrunch}};
 });
 await scenario(browser,"B216","Sacrifice stale real modal: reject when eighth dimension disappears",async page=>{
  await common(page);await page.evaluate(()=>{Achievement(18).unlock();Modal.hideAll();player.dimensionBoosts=5;player.options.confirmations.sacrifice=true;AntimatterDimension(1).amount=new Decimal("1e40");AntimatterDimension(8).amount=new Decimal(10);Tab.dimensions.antimatter.show();if(!Sacrifice.canSacrifice)throw Error("sacrifice fixture")});
  await show(page);await page.locator("button.o-primary-btn--sacrifice:visible").first().click({timeout:3500});await show(page);
  const opened=await page.evaluate(()=>Modal.sacrifice.isOpen);await page.evaluate(()=>{AntimatterDimension(8).amount=new Decimal(0);if(Sacrifice.canSacrifice)throw Error("stale sacrifice eligible")});
  const snap=()=>page.evaluate(()=>({sacrificed:player.sacrificed.toString(),am:Currency.antimatter.value.toString(),dims:AntimatterDimensions.all.map(d=>d.amount.toString()),noSacrifice:player.requirementChecks.infinity.noSacrifice}));
  const before=await snap();await page.locator(".c-modal__confirm-btn:visible").first().click({timeout:3500});await show(page);const after=await snap();
  return {opened,before,after,checks:{stale:opened&&eq(before,after)}};
 });
};
