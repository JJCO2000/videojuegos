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
 await scenario(browser,"B213R","Automator pause/resume real DOM and keyboard; cold-start policy separate",async page=>{
  const rows={},issues={};
  for(const route of ["api","button","key"]){try{
   await refresh(page);await common(page);
   await page.evaluate(()=>{
    player.realities=1;player.records.totalAntimatter=new Decimal("1e40");player.reality.automator.forceUnlock=true;player.reality.automator.type=AUTOMATOR_TYPE.TEXT;
    const script=AutomatorBackend.newScript();script.persistent.content="pause 1 s\nstop";AutomatorData.selectEditorScript(script.id);ui.view.tabs.reality.automator.editorScriptID=script.id;
    Tab.automation.automator.show();AutomatorBackend.start(script.id);if(!AutomatorBackend.isRunning)throw Error("automator script not running");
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
};
