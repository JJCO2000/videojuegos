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
 const AD={
  selector:".c-antimatter-dim-row:not(.c-antimatter-prestige-row):visible button:visible",key:"1",
  setup:()=>{player.buyUntil10=true;Currency.antimatter.value=new Decimal(1000);Tab.dimensions.antimatter.show();},
  api:()=>buyManyDimension(1),
  snap:()=>({am:Currency.antimatter.value.toString(),bought:AntimatterDimension(1).bought,amount:AntimatterDimension(1).amount.toString(),cost:AntimatterDimension(1).cost.toString()}),
  positive:(a,b)=>a.bought===10&&Number(a.am)<Number(b.am)
 };
 // The classic view has two buttons; modern has one contextual button.
 await scenario(browser,"B201","AD full initial group: DOM, digit hotkey and public operation",async page=>{
   const cfg={...AD,selector:".c-antimatter-dim-row:not(.c-antimatter-prestige-row):visible:nth-of-type(1) .l-dim-row-multi-button-container button:visible"};
   // Resolve actual selected row and the last visible button (classic Buy until 10, modern current mode).
   const rows={},issues={};
   for(const route of ["api","button","key"]){try{
    await refresh(page);await common(page);await page.evaluate(cfg.setup);await show(page);const before=await page.evaluate(cfg.snap);
    if(route==="button"){const row=page.locator(".c-antimatter-dim-row:not(.c-antimatter-prestige-row):visible").first();await row.locator("button:visible").last().click({timeout:3500});}
    else await act(page,route,cfg);
    await page.evaluate(async()=>{await GameUI.flushPromise});rows[route]={before,after:await page.evaluate(cfg.snap)};
   }catch(e){issues[route]=e.message.slice(0,1500)}}
   return {rows,issues,checks:{button:!!rows.api&&eq(rows.button,rows.api),key:!!rows.api&&eq(rows.key,rows.api),positive:!!rows.api&&cfg.positive(rows.api.after,rows.api.before)}};
 });
 const boost={
  selector:".dimboost button:visible, button.o-primary-btn--dimboost:visible",key:"d",
  setup:()=>{NormalChallenge(10).complete();player.options.confirmations.dimensionBoost=false;Currency.antimatter.value=new Decimal(1000);
   const r=DimBoost.requirement;AntimatterDimension(r.tier).amount=new Decimal(r.amount);Tab.dimensions.antimatter.show();if(!r.isSatisfied||!DimBoost.canBeBought)throw Error("boost fixture");},
  api:()=>manualRequestDimensionBoost(true),
  auto:()=>{const a=Autobuyer.dimboost;for(const b of Autobuyers.all)if(b.isActive)b.isActive=false;a.limitDimBoosts=false;a.isActive=true;player.records.realTimePlayed=1e7;a.data.lastTick=0;player.auto.autobuyersOn=true;if(!a.canTick)throw Error("dimboost scheduler ineligible");if(Autobuyers.all.some(b=>b!==a&&b.canTick))throw Error("other eligible auto");Autobuyers.tick();},
  snap:()=>({am:Currency.antimatter.value.toString(),boost:player.dimensionBoosts,galaxy:player.galaxies,amounts:AntimatterDimensions.all.map(d=>d.amount.toString())}),
  positive:(a,b)=>a.boost===b.boost+1
 };
 const galaxy={
  selector:".galaxy button:visible, button.o-primary-btn--galaxy:visible",key:"g",
  setup:()=>{NormalChallenge(11).complete();player.options.confirmations.antimatterGalaxy=false;player.dimensionBoosts=4;
   Currency.antimatter.value=new Decimal(1000);const r=Galaxy.requirement;AntimatterDimension(r.tier).amount=new Decimal(r.amount);
   Tab.dimensions.antimatter.show();if(!Galaxy.canBeBought||!r.isSatisfied)throw Error("galaxy fixture");},
  api:()=>manualRequestGalaxyReset(true),
  auto:()=>{const a=Autobuyer.galaxy;for(const b of Autobuyers.all)if(b.isActive)b.isActive=false;a.limitGalaxies=false;a.isActive=true;player.records.realTimePlayed=1e7;a.data.lastTick=0;player.auto.autobuyersOn=true;if(!a.canTick)throw Error("galaxy scheduler ineligible");if(Autobuyers.all.some(b=>b!==a&&b.canTick))throw Error("other eligible auto");Autobuyers.tick();},
  snap:()=>({am:Currency.antimatter.value.toString(),boost:player.dimensionBoosts,galaxy:player.galaxies,amounts:AntimatterDimensions.all.map(d=>d.amount.toString())}),
  positive:(a,b)=>a.galaxy===b.galaxy+1
 };
 async function stale(page,cfg,kind){
  await refresh(page);await common(page);await page.evaluate(cfg.setup);
  await page.evaluate(kind=>{player.options.confirmations[kind]=true},kind);
  await show(page);await page.locator(cfg.selector).first().click({timeout:3500});
  const opened=await page.evaluate(kind=>Modal[kind].isOpen,kind);
  const pre=await page.evaluate(cfg.snap);
  await page.locator(".c-modal-message button:visible").filter({hasText:"Cancel"}).first().click({timeout:3500});
  await show(page);const cancelled=await page.evaluate(cfg.snap);
  await page.locator(cfg.selector).first().click({timeout:3500});await show(page);
  await page.evaluate(kind=>{const r=kind==="dimensionBoost"?DimBoost.requirement:Galaxy.requirement;AntimatterDimension(r.tier).amount=new Decimal(0)},kind);
  const before=await page.evaluate(cfg.snap);
  await page.locator(".c-modal__confirm-btn:visible").first().click({timeout:3500});
  await page.evaluate(async()=>{await GameUI.flushPromise});const after=await page.evaluate(cfg.snap);
  return {opened,pre,cancelled,before,after,checks:{cancel:opened&&eq(pre,cancelled),stale:opened&&eq(before,after)}};
 }
 await scenario(browser,"B202","Dimension Boost route equality plus cancel and stale confirmation",async page=>{
  const r=await compare(page,boost);try{const s=await stale(page,boost,"dimensionBoost");return {...r,stale:s,checks:{...r.checks,...s.checks}}}catch(e){return {...r,staleError:e.message,checks:{...r.checks,stale:false}}}
 });
 await scenario(browser,"B203","Galaxy route equality plus cancel and stale confirmation",async page=>{
  const r=await compare(page,galaxy);try{const s=await stale(page,galaxy,"antimatterGalaxy");return {...r,stale:s,checks:{...r.checks,...s.checks}}}catch(e){return {...r,staleError:e.message,checks:{...r.checks,stale:false}}}
 });
 await scenario(browser,"B204","Sacrifice matched button, key and API",async page=>compare(page,{
   selector:"button.o-primary-btn--sacrifice:visible",key:"s",
   setup:()=>{Achievement(18).unlock();Modal.hideAll();player.dimensionBoosts=5;player.options.confirmations.sacrifice=false;
    AntimatterDimension(1).amount=new Decimal("1e40");AntimatterDimension(8).amount=new Decimal(10);Tab.dimensions.antimatter.show();
    if(!Sacrifice.canSacrifice||!Sacrifice.isVisible)throw Error("sacrifice fixture");},
   api:()=>sacrificeBtnClick(),
   snap:()=>({sacrificed:player.sacrificed.toString(),am:Currency.antimatter.value.toString(),dims:AntimatterDimensions.all.map(d=>d.amount.toString())}),
   positive:(a,b)=>a.sacrificed!==b.sacrificed
 }));
 await scenario(browser,"B205","Eternity actual DOM, hotkey, API and matched auto execution",async page=>compare(page,{
   selector:'button[onclick="eternityResetRequest()"]:visible',key:"e",
   setup:()=>{Currency.eternities.value=new Decimal(100);Currency.eternityPoints.value=new Decimal(0);
    player.options.confirmations.eternity=false;player.options.animations.eternity=false;
    Currency.infinityPoints.value=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisEternity.maxIP=new Decimal(Decimal.NUMBER_MAX_VALUE);
    player.records.thisEternity.time=12345;player.records.thisEternity.realTime=12345;Tab.dimensions.antimatter.show();if(!Player.canEternity)throw Error("eternity fixture");},
   api:()=>eternityResetRequest(),
   auto:()=>{const a=Autobuyer.eternity;a.mode=AUTO_ETERNITY_MODE.AMOUNT;a.amount=new Decimal(0);if(!a.willEternity)throw Error("auto eternity predicate");a.tick()},
   snap:()=>({ep:Currency.eternityPoints.value.toString(),eternities:Currency.eternities.value.toString(),ip:Currency.infinityPoints.value.toString(),can:Player.canEternity}),
   positive:(a,b)=>Number(a.ep)>Number(b.ep)&&Number(a.eternities)>Number(b.eternities)&&!a.can
 }));
 await scenario(browser,"B206","Dilation entry request, actual DOM and key, cancellation without mutation",async page=>compare(page,{
   selector:"button.o-dilation-btn:visible",key:"l",cancel:true,
   setup:()=>{player.dilation.studies=[1];player.options.confirmations.dilation=true;player.options.animations.dilation=false;Currency.eternities.value=new Decimal(100);Tab.eternity.dilation.show();if(!PlayerProgress.dilationUnlocked())throw Error("dilation fixture");},
   api:()=>startDilatedEternityRequest(),
   snap:()=>({open:Modal.enterDilation.isOpen,active:player.dilation.active,eternities:Currency.eternities.value.toString(),ep:Currency.eternityPoints.value.toString(),dt:Currency.dilatedTime.value.toString()}),
   positive:(a,b)=>a.open&&!a.active&&a.eternities===b.eternities&&a.ep===b.ep&&a.dt===b.dt
 }));
 await scenario(browser,"B207","Reality selection confirmation DOM/hotkey/API, no unwanted prestige",async page=>compare(page,{
   selector:"button.c-reality-button:visible, .c-reality-button:visible",key:"y",
   setup:()=>{player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");player.records.thisReality.maxEP=new Decimal("1e4000");player.options.animations.reality=false;player.options.confirmations.glyphSelection=true;Tab.reality.glyphs.show();if(!isRealityAvailable())throw Error("reality fixture");},
   api:()=>requestManualReality(),
   snap:()=>({open:Modal.reality.isOpen,active:GlyphSelection.active,realities:player.realities,rm:Currency.realityMachines.value.toString(),ep:Currency.eternityPoints.value.toString(),inventory:Glyphs.inventoryList.length}),
   positive:(a,b)=>a.open&&a.active&&a.realities===b.realities&&a.rm===b.rm&&a.ep===b.ep&&a.inventory===b.inventory
 }));
 await scenario(browser,"B208","Replicanti Galaxy button/key/API and matched autobuyer",async page=>compare(page,{
   selector:".o-primary-btn--replicanti-galaxy:visible",key:"r",
   setup:()=>{Currency.eternities.value=new Decimal(100);player.replicanti.unl=true;player.replicanti.boughtGalaxyCap=2;player.replicanti.galaxies=0;player.replicanti.timer=42;Replicanti.amount=new Decimal(Decimal.NUMBER_MAX_VALUE);player.options.confirmations.replicantiGalaxy=false;Tab.infinity.replicanti.show();if(!Replicanti.galaxies.canBuyMore)throw Error("replicanti fixture");},
   api:()=>replicantiGalaxyRequest(),
   auto:()=>{if(!Autobuyer.replicantiGalaxy.isEnabled)throw Error("replicanti auto disabled");Autobuyer.replicantiGalaxy.tick()},
   snap:()=>({rg:player.replicanti.galaxies,amount:Replicanti.amount.toString(),timer:player.replicanti.timer,galaxies:player.galaxies}),
   positive:(a,b)=>a.rg>b.rg&&a.timer===0
 }));
 await scenario(browser,"B209","Black Hole header button, real hotkey and manual API",async page=>compare(page,{
   selector:'button[onclick="BlackHoles.togglePause()"]:visible',key:"b",
   setup:()=>{player.blackHole[0].unlocked=true;player.blackHolePause=false;player.blackHoleNegative=1;Enslaved.setAutoRelease(true);Tab.dimensions.antimatter.show();},
   api:()=>BlackHoles.togglePause(),
   snap:()=>({paused:BlackHoles.arePaused,release:player.celestials.enslaved.isAutoReleasing}),
   positive:(a,b)=>a.paused&&!a.release&&b.release
 }));
 await scenario(browser,"B210","Real DMD scheduler: eligible tick and denied tick",async page=>page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.reality.imaginaryUpgradeBits|=1<<15;Currency.singularities.value=30;
   const d=DarkMatterDimension(1),a=Autobuyer.darkMatterDims;const orig={...d.data};const funds=new Decimal(1000000);
   const snap=()=>({balance:Currency.darkMatter.value.toString(),interval:d.data.intervalUpgrades,dm:d.data.powerDMUpgrades,de:d.data.powerDEUpgrades});
   const reset=()=>{Object.assign(d.data,orig);Currency.darkMatter.value=funds;};
   const maxTier=SingularityMilestone.darkDimensionAutobuyers.effectValue;if(maxTier!==1||!a.isUnlocked||!d.isUnlocked)throw Error("DMD scheduler fixture "+maxTier);
   reset();Laitela.maxAllDMDimensions(maxTier);const manual=snap();
   reset();for(const b of Autobuyers.all)if(b.isActive)b.isActive=false;
   player.records.realTimePlayed=1e7;a.data.lastTick=0;a.isActive=true;
   const deniedBefore=snap(),deniedEligibility=a.canTick;Autobuyers.tick();const deniedAfter=snap();
   player.auto.autobuyersOn=true;const eligible=a.canTick;
   if(!eligible)throw Error("DMD canTick false");
   const others=Autobuyers.all.filter(b=>b!==a&&b.canTick).map(b=>b.name);if(others.length)throw Error("unexpected autobuyers "+others.join(","));
   Autobuyers.tick();const auto=snap();const immediately=a.canTick;
   return {maxTier,manual,auto,deniedEligibility,eligible,immediately,checks:{denied:!deniedEligibility&&JSON.stringify(deniedBefore)===JSON.stringify(deniedAfter),matched:JSON.stringify(manual)===JSON.stringify(auto),interval:!immediately}};
 }));
 await scenario(browser,"B211","Scheduler AD single: eligibility, global switch and insufficiency",async page=>page.evaluate(()=>{
   GameIntervals.stop();player.options.offlineProgress=false;const d=AntimatterDimension(1),a=Autobuyer.antimatterDimension(1);
   const reset=()=>{d.bought=0;d.amount=new Decimal(0);d.costBumps=0;Currency.antimatter.value=new Decimal(1000)};
   const snap=()=>({am:Currency.antimatter.value.toString(),bought:d.bought,amount:d.amount.toString(),next:d.cost.toString()});
   NormalChallenge(1).complete();reset();buyOneDimension(1);const manual=snap();
   reset();for(const b of Autobuyers.all)if(b.isActive)b.isActive=false;
   a.data.isBought=true;a.mode=AUTOBUYER_MODE.BUY_SINGLE;a.isActive=true;Autobuyer.antimatterDimension.isActive=true;
   player.records.realTimePlayed=1e7;a.data.lastTick=0;player.auto.autobuyersOn=false;const before=snap(),denied=a.canTick;Autobuyers.tick();const after=snap();
   player.auto.autobuyersOn=true;const eligible=a.canTick;if(!eligible)throw Error("AD canTick false");
   const others=Autobuyers.all.filter(b=>b!==a&&b.canTick).map(b=>b.name);if(others.length)throw Error("unexpected autobuyers "+others.join(","));
   Autobuyers.tick();const auto=snap();
   a.data.lastTick=0;Currency.antimatter.value=new Decimal(0);const lowBefore=snap(),lowCan=a.canTick;Autobuyers.tick();const lowAfter=snap();
   return {manual,auto,eligible,denied,lowCan,checks:{globalSwitch:!denied&&JSON.stringify(before)===JSON.stringify(after),matched:JSON.stringify(manual)===JSON.stringify(auto),insufficient:!lowCan&&JSON.stringify(lowBefore)===JSON.stringify(lowAfter)}};
 }));
};
