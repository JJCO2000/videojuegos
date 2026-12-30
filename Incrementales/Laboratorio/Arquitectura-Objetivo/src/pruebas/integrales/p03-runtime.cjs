// P0.3: real-browser integration of authorized laboratory code. No real user saves,
// no external services, no media retrieval, and no playable artifact is delivered.
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.P03_PLAYWRIGHT);
const paths = require("../../adaptadores/plataforma/configuracion/build/rutas-build.cjs");
const dist = paths.dist;
assert(process.env.GITHUB_ACTIONS === "true" && process.env.CI === "true");
const mime = { ".html":"text/html", ".js":"application/javascript", ".css":"text/css", ".json":"application/json" };
const server = http.createServer((req,res) => {
  try {
    const rel = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname).replace(/^\/+/, "") || "index.html";
    const file = path.resolve(dist, rel);
    if (!file.startsWith(dist + path.sep) || !fs.statSync(file).isFile()) throw Error("not found");
    res.setHeader("Content-Type", mime[path.extname(file)] || "application/octet-stream");
    res.end(fs.readFileSync(file));
  } catch {res.writeHead(404);res.end();}
});
function start() { return new Promise(resolve=>server.listen(0,"127.0.0.1",resolve)); }
const results=[];
const errors=[];
let blockedExternal=0, blockedMedia=0;
async function ready(page) {
  await page.goto(url,{waitUntil:"load",timeout:30000});
  await page.waitForFunction(()=>window.GameStorage && window.GameIntervals && window.player &&
     window.GameUI?.initialized && GameIntervals.gameLoop.isStarted, undefined, {timeout:30000});
  await page.evaluate(()=>{GameIntervals.stop();});
}
let url;
async function scenario(browser,id,title,fn) {
  const context=await browser.newContext({serviceWorkers:"block"});
  await context.route("**/*",route=>{
    const request=route.request(), parsed=new URL(request.url());
    if (parsed.origin!==url.slice(0,-1)) {blockedExternal++;return route.abort();}
    if (request.resourceType()==="media" || /\.(mp3|wav|ogg|m4a|flac|webm|mp4)(?:$|\?)/i.test(parsed.pathname)) {
      blockedMedia++;return route.abort();
    }
    return route.continue();
  });
  const page=await context.newPage();
  page.on("pageerror",e=>errors.push({id,message:e.message}));
  try {await ready(page);} catch(e) {
    results.push({id,title,status:"BLOCKED",reason:"Startup: "+e.message});
    await context.close();return;
  }
  try {const detail=await fn(page);results.push({id,title,status:"PASS",detail});}
  catch(e){results.push({id,title,status:"FAIL",reason:e.message});}
  finally{await context.close();}
}
(async()=>{
 await start();url="http://127.0.0.1:"+server.address().port+"/";
 const browser=await chromium.launch({headless:true,args:["--mute-audio"]});
 try {
  await scenario(browser,"I01","Compra, tick real, serialización y recarga",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;
    const d=AntimatterDimension(1), bought=d.bought, cost=d.cost;
    const funds=player.antimatter;
    if(!buyOneDimension(1))throw Error("First purchase rejected");
    if(d.bought!==bought+1||!player.antimatter.eq(funds.minus(cost)))throw Error("Purchase state/currency mismatch");
    const start=player.antimatter;gameLoop(1000);
    if(!player.antimatter.gt(start))throw Error("Real gameLoop did not produce currency");
    GameStorage.save(true);GameIntervals.stop();
    const saved=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey));
    if(saved.saves[0].dimensions.antimatter[0].bought!==d.bought)throw Error("Serialized purchase missing");
    return {bought:d.bought,amount:player.antimatter.toString(),version:saved.saves[0].version};
   });
   await ready(page);
   const after=await page.evaluate(()=>({bought:AntimatterDimension(1).bought,amount:player.antimatter.toString()}));
   assert.equal(after.bought,before.bought);assert(Number(after.amount)>=Number(before.amount));
   return {before,after};
  });
  await scenario(browser,"I02","Separación de slots y recuperación de respaldo",async page=>page.evaluate(()=>{
   GameIntervals.stop(); player.options.offlineProgress=false;
   if(!buyOneDimension(1))throw Error("slot0 purchase");
   GameStorage.save(true);GameIntervals.stop();
   GameStorage.loadSlot(1);GameIntervals.stop();player.options.offlineProgress=false;
   if(AntimatterDimension(1).bought!==0)throw Error("New slot contains other slot data");
   player.antimatter=new Decimal(100);
   if(!buyOneDimension(1)||!buyOneDimension(1))throw Error("slot1 purchases rejected");
   GameStorage.saveToBackup(1,player.backupTimer);
   const savedBackup=GameStorage.loadFromBackup(1);
   if(savedBackup.dimensions.antimatter[0].bought!==2)throw Error("Backup mismatch");
   GameStorage.save(true);GameIntervals.stop();GameStorage.loadSlot(0);GameIntervals.stop();
   if(AntimatterDimension(1).bought!==1)throw Error("Slot0 lost its progress");
   GameStorage.loadSlot(1);GameIntervals.stop();
   if(AntimatterDimension(1).bought!==2)throw Error("Slot1 lost its progress");
   return {slot0:1,slot1:2,backup:2};
  }));
  await scenario(browser,"I03","Carga de formato raíz antiguo y migración sintética 24→25",async page=>{
   await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;
    if(!buyOneDimension(1))throw Error("fixture purchase");
    const fixture=GameSaveSerializer.deserialize(GameSaveSerializer.serialize(player));fixture.version=24;
    localStorage.setItem(GameStorage.localStorageKey,GameSaveSerializer.serialize(fixture));
   });
   await ready(page);
   return page.evaluate(()=>{
    if(player.version!==25||AntimatterDimension(1).bought!==1||GameStorage.currentSlot!==0)throw Error("Migration or progress mismatch");
    const root=GameSaveSerializer.deserialize(localStorage.getItem(GameStorage.localStorageKey));
    if(root.current!==0||!root.saves)throw Error("Root migration not persisted");
    if(GameSaveSerializer.deserialize("invalid-save!")!==undefined)throw Error("Malformed save accepted");
    return {version:player.version,bought:1,rootMigrated:true,malformedRejected:true};
   });
  });
  await scenario(browser,"I04","Progreso offline por fecha sintética de última actualización",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=true;
    if(!buyOneDimension(1))throw Error("fixture purchase");
    const amount=player.antimatter.toString(),time=player.speedrun.offlineTimeUsed;
    player.lastUpdate=Date.now()-20000;GameStorage.save(true);GameIntervals.stop();
    return {amount,time};
   });
   await ready(page);
   const after=await page.evaluate(()=>({amount:player.antimatter.toString(),time:player.speedrun.offlineTimeUsed,bought:AntimatterDimension(1).bought}));
   assert(Number(after.amount)>Number(before.amount));assert(after.time-before.time>=10000);assert.equal(after.bought,1);
   return {before,after};
  });
  await scenario(browser,"I05","Prestigio: transición real con umbral sintético",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   if(!buyOneDimension(1))throw Error("fixture purchase");
   gameLoop(1000);
   const ip=Currency.infinityPoints.value, infinities=Currency.infinities.value;
   player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);
   player.records.thisInfinity.maxAM=new Decimal(Decimal.NUMBER_MAX_VALUE);
   if(!Player.canCrunch)throw Error("Prestige condition not met");
   bigCrunchReset();
   if(!Currency.infinityPoints.value.gt(ip)||!Currency.infinities.value.gt(infinities)||AntimatterDimension(1).bought!==0)
      throw Error("Prestige reward or reset mismatch");
   return {infinityPoints:Currency.infinityPoints.value.toString(),infinities:Currency.infinities.value.toString(),reset:true};
  }));
  await scenario(browser,"I06","P1.1: cardinalidad real de estado, accesores y automatizadores",async page=>page.evaluate(()=>{
   const groups = [
    ["antimatter",AntimatterDimensions.all,Autobuyer.antimatterDimension,player.auto.antimatterDims.all],
    ["infinity",InfinityDimensions.all,Autobuyer.infinityDimension,player.auto.infinityDims.all],
    ["time",TimeDimensions.all,Autobuyer.timeDimension,player.auto.timeDims.all]
   ];
   const result={};
   for(const [key,all,auto,autoData] of groups){
    const sizes=[player.dimensions[key].length,all.length,auto.entryCount,autoData.length];
    if(sizes.some(n=>n!==8)||all.some((d,i)=>d.tier!==i+1))throw Error("Cardinality mismatch: "+key);
    result[key]=sizes;
   }
   const dark=[player.celestials.laitela.dimensions.length,DarkMatterDimensions.all.length];
   if(dark.some(n=>n!==4)||DarkMatterDimensions.all.some((d,i)=>d.tier!==i+1))throw Error("Dark Matter cardinality mismatch");
   return {...result,dark};
  }));
  await scenario(browser,"I07","P1.1: autoridad real de pausa y política automática",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   player.blackHole[0].unlocked=true;
   player.blackHolePause=false;
   player.blackHoleNegative=1;
   Enslaved.setAutoRelease(true);
   BlackHoles.togglePause();
   if(!BlackHoles.arePaused||player.celestials.enslaved.isAutoReleasing)throw Error("Manual pause state mismatch");
   BlackHoles.togglePause();
   if(BlackHoles.arePaused||player.celestials.enslaved.isAutoReleasing)throw Error("Unpause restored auto-release unexpectedly");
   Enslaved.setAutoRelease(true);
   BlackHoles.togglePause(true);
   if(!BlackHoles.arePaused||!player.celestials.enslaved.isAutoReleasing)throw Error("Offline automatic pause policy changed");
   return {manualStopsRelease:true,unpausePreservesRelease:true,automaticPreservesRelease:true};
  }));
  await scenario(browser,"I08","P1.1: comandos reales de economía y progresión",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const before=Currency.timeTheorems.value;
   if(Enslaved.claimSecretStudy())throw Error("Study granted outside run");
   player.celestials.enslaved.run=true;
   if(!Enslaved.claimSecretStudy()||!Currency.timeTheorems.value.eq(before.plus(Enslaved.secretStudyReward))||
     Enslaved.claimSecretStudy()||!Currency.timeTheorems.value.eq(before.plus(Enslaved.secretStudyReward)))
     throw Error("Study grant/deduplication mismatch");
   player.celestials.enslaved.run=false;
   const points=Currency.perkPoints.value;
   if(V.reduceGoal(0)||Currency.perkPoints.value!==points)throw Error("Locked goal charged");
   if(GalaxyGenerator.unlock()||Pelle.hasGalaxyGenerator)throw Error("Unavailable galaxy generator unlocked");
   AlchemyResource.reality.amount=0;
   if(Glyphs.createRealityGlyph()!=="unavailable")throw Error("Unavailable glyph created");
   const count=Glyphs.inventoryList.length;
   AlchemyResource.reality.amount=4000;
   const level=AlchemyResource.reality.effectValue;
   if(Glyphs.createRealityGlyph()!=="created"||Glyphs.inventoryList.length!==count+1||
     AlchemyResource.reality.amount!==0||!player.reality.glyphs.createdRealityGlyph||
     !Glyphs.inventoryList.some(g=>g.type==="reality"&&g.level===level))
     throw Error("Reality glyph purchase mismatch");
   return {secretStudyOnce:true,lockedGoalNoDebit:true,lockedGeneratorRejected:true,glyphCreatedWithCurrentLevel:level};
  }));
  await scenario(browser,"I09","P1.1e: propietario real de presets, filtros y pesos",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const glyph={type:"power",level:10,strength:1,effects:1,id:987,idx:0};
   player.reality.glyphs.active=[glyph];Glyphs.active=[glyph];
   const sets=player.reality.glyphs.sets;
   if(!Glyphs.savePreset(0)||Glyphs.savePreset(0))throw Error("Preset save/overwrite");
   glyph.level=20;
   if(sets[0].glyphs[0].level!==10||sets[1].glyphs.length)throw Error("Preset alias");
   if(!Glyphs.renamePreset(0,"test")||sets[0].name!=="test"||sets[1].name==="test")throw Error("Preset name");
   if(!Glyphs.deletePreset(0)||sets[0].glyphs.length||glyph.level!==20)throw Error("Preset delete");
   const effarig=player.celestials.effarig;
   effarig.autoAdjustGlyphWeights=false;
   if(!AutoGlyphProcessor.resetWeights()||!AutoGlyphProcessor.adjustWeight("ep",70,{...effarig.glyphWeights,ep:0})||
    Object.values(effarig.glyphWeights).reduce((a,b)=>a+b,0)!==100)throw Error("Weight ownership");
   const filter=player.reality.glyphs.filter;
   const typeData=ALCHEMY_BASIC_GLYPH_TYPES.map(t=>{
    const x=filter.types[t];return [x.rarity,x.score,x.effectCount,x.specifiedMask,x.effectScores.join("/")].join(",");
   }).join("|");
   const raw=[filter.select,4,filter.trash,typeData].join("|");
   player.reality.hasCheckedFilter=true;
   if(AutoGlyphProcessor.importFilterSettings("1|4|0")||!AutoGlyphProcessor.importFilterSettings(raw)||
    player.reality.glyphs.filter.simple!==4||player.reality.hasCheckedFilter)throw Error("Filter import");
   return {presetSnapshot:true,weightSum:100,filterValidated:true};
  }));
  await scenario(browser,"I10","P1.1e: autoridad real de Automator y selección de estudios",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   AutomatorBackend.addConstant("test","1");
   AutomatorBackend.clearConstants();
   if(Object.keys(player.reality.automator.constants).length||player.reality.automator.constantSortOrder.length)
    throw Error("Constant pair not cleared");
   const script=AutomatorBackend.newScript();
   if(!AutomatorData.selectEditorScript(script.id)||AutomatorData.scriptIndex()!==script.id||
    AutomatorData.selectEditorScript(99999))throw Error("Editor selection");
   if(!AutomatorBackend.deleteScript(script.id)||player.reality.automator.scripts[script.id]||
    !player.reality.automator.scripts[AutomatorData.scriptIndex()])throw Error("Script delete/selection");
   TimeStudy.preferredPaths.dimension.path=[1,3,77];
   TimeStudy.preferredPaths.pace.path=99;
   if(TimeStudy.preferredPaths.dimension.path.join(",")!=="1,3"||TimeStudy.preferredPaths.pace.path!==0)
    throw Error("Study setter");
   return {constantsCleared:true,scriptSelectionValid:true,studyPreferenceValidated:true};
  }));
  await scenario(browser,"I11","P1.1f: composición celestial, propietarios y proyección real",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const data=GameDatabase.celestials;
   if(!Object.keys(data.navigation).length||!Object.keys(data.navSigils).length||
      !Object.keys(data.quotes.teresa).length||typeof format!=="function")throw Error("Composition incomplete");
   player.celestials.teresa.quoteBits=0;Quote.clearAll();
   const q=Quotes.teresa.all[0];
   if(!q||Teresa.quotes!==Quotes.teresa||!q.totalLines)throw Error("Quote owner missing");
   q.show();q.show();
   if(player.celestials.teresa.quoteBits!==(1<<q.id)||ui.view.quotes.current!==q||ui.view.quotes.queue.length)
     throw Error("Quote unlock or deduplication");
   if(q.line(0)!==q.line(0)||typeof q.line(0).line!=="string")throw Error("Quote line projection");
   Quote.clearAll();
   if(typeof Pelle.transitionText("A","B",0)!=="string")throw Error("Text adapter");
   return {composition:true,quoteDeduplicated:true,lineProjection:true,textAdapter:true};
  }));
  await scenario(browser,"I12","P1.1i: animación de prestigio y reset diferido real",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();
    player.options.animations.bigCrunch=true;
    player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);
    player.records.thisInfinity.maxAM=new Decimal(Decimal.NUMBER_MAX_VALUE);
    if(!Player.canCrunch)throw Error("Prestige not available");
    const before=Currency.infinityPoints.value.toString();
    bigCrunchResetRequest();
    if(Currency.infinityPoints.value.toString()!==before||!document.body.style.animation.includes("a-implode"))
     throw Error("Prestige adapter or immediate reward");
    return before;
   });
   await page.waitForFunction(before=>Currency.infinityPoints.value.gt(before),before,{timeout:10000});
   const result=await page.evaluate(()=>({points:Currency.infinityPoints.value.toString(),reset:true}));
   return {animationStarted:true,rewardDeferred:true,...result};
  });
  await scenario(browser,"I13","P1.1j: identidad real de Decimal y extensiones compartidas",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const d=new Decimal(0);d.copyFrom(new Decimal(3));
   if(!d.eq(3)||Currency.antimatter.value.constructor!==Decimal||!(player.antimatter instanceof Decimal)||
     typeof Decimal.sumReducer!=="function"||typeof Decimal.prodReducer!=="function")
     throw Error("Decimal constructor or extensions diverged");
   return {sameConstructor:true,copyFrom:d.toString(),sharedReducers:true};
  }));
  await scenario(browser,"I14","P1.1k: catálogo real de eventos, orden lógico y entrega UI diferida",async page=>page.evaluate(async()=>{
   GameIntervals.stop();
   if(Object.keys(GAME_EVENT).length!==53||Object.entries(GAME_EVENT).some(([k,v])=>k!==v)||window.GAME_EVENT!==GAME_EVENT)
     throw Error("Event contract identifiers");
   const event="P11K_CONTRACT_PROBE",target={},seen=[];
   EventHub.logic.on(event,args=>seen.push(["logic",...args]),target);
   EventHub.ui.on(event,args=>seen.push(["ui",...args]),target);
   try{
    EventHub.dispatch(event,7,"x");
    if(JSON.stringify(seen)!==JSON.stringify([["logic",7,"x"]]))throw Error("Logic not synchronous");
    await GameUI.flushPromise;
    if(JSON.stringify(seen)!==JSON.stringify([["logic",7,"x"],["ui",7,"x"]]))throw Error("UI delivery order/arguments");
   }finally{EventHub.logic.offAll(target);EventHub.ui.offAll(target);}
   EventHub.dispatch(event,8);await GameUI.flushPromise;
   if(seen.length!==2)throw Error("Listener removal");
   return {identifiers:53,logicBeforeUI:true,argumentsPreserved:true,listenersRemoved:true};
  }));
  await scenario(browser,"I15","P1.1l: desglose real de galaxias y producción con propietarios compartidos",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   player.galaxies=3;player.replicanti.galaxies=2;player.replicanti.boughtGalaxyCap=4;player.dilation.totalTachyonGalaxies=4;
   const g=GameDatabase.multiplierTabValues.galaxies;
   const parts=[g.antimatter.multValue(),g.replicanti.multValue(),g.tachyon.multValue()].map(d=>d.log10());
   const total=effectiveBaseGalaxies();
   if(!parts.every(Number.isFinite)||Math.abs(parts.reduce((a,b)=>a+b,0)-total)>1e-8||!Object.keys(GameDatabase.multiplierTabTree).length)
    throw Error("Galaxy projection and effective count mismatch");
   const tick=getTickSpeedMultiplier();
   if(!tick.gt(0)||!g.antimatter.displayOverride().length)throw Error("Projection or tickspeed invalid");
   return {parts,total,tickspeed:tick.toString(),projection:true};
  }));
  await scenario(browser,"I16","P1.1l: proyecciones de datos registradas, descripciones y requisitos",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const a=GameDatabase.achievements.normal.find(x=>x.id===22);
   const b=GameDatabase.achievements.normal.find(x=>x.id===23);
   const t=GameDatabase.eternity.timeStudies.normal.find(x=>x.id===21);
   const x=GameDatabase.eternity.timeStudies.ec[0];
   if(typeof a.description!=="string"||!a.description.includes(formatInt(50))||!b.description.includes(formatInt(99))||
     typeof b.checkRequirement!=="function"||typeof t.description!=="function"||typeof t.description()!=="string"||
     x.secondary.formatValue!==formatInt)throw Error("Catalog presentation or legacy formatter identity");
   return {getter:true,callback:true,requirement:true,legacyIdentity:true};
  }));
  await scenario(browser,"I17","P1.1l: formatters compartidos, alias y cierres manuales",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const db=GameDatabase;
   const aliases=db.eternity.timeStudies.ec.filter(x=>[1,2,5,6].includes(x.id));
   if(aliases.length!==4||aliases.some(x=>x.secondary.formatValue!==formatInt))throw Error("Legacy formatter identity");
   const t=db.eternity.timeStudies.normal.find(x=>x.id===142);
   if(!t.description().includes(formatX(t.effect())))throw Error("Passive IP projection");
   const upgrades=Object.values(db.infinity.breakUpgrades).filter(x=>x.rebuyable);
   if(!upgrades.length||upgrades.some(x=>x.formatCost(123)!==format(123,2,0)))throw Error("Shared cost projection");
   if(typeof db.challenges.eternity.find(x=>x.id===10).description()!=="string"||
      typeof db.challenges.eternity.find(x=>x.id===12).description()!=="string")throw Error("Challenge projection");
   const reality=db.reality.upgrades.find(x=>x.id===1),imaginary=db.reality.imaginaryUpgrades.find(x=>x.id===1);
   if(reality.formatCost(123)!==format(123,2,0)||imaginary.formatCost(123)!==format(123,2,0)||
      typeof reality.description()!=="string")throw Error("Reality/imaginary factory projection");
   return {aliases:4,passiveIP:true,cost:true,challenges:true,factories:true};
  }));
  await scenario(browser,"I18","P1.1m: autoridad de rift, logro y registro de noticias",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const r=PelleRifts.decay,old=r.percentage,prior=r.rift.percentageSpent;
   r.setCurrencyPercentage(old-0.01);
   if(Math.abs(r.rift.percentageSpent-prior-0.01)>1e-12)throw Error("Rift spend");
   const a=SecretAchievement(45);a.lock();
   player.requirementChecks.permanent.perkTreeDragging=5999;
   a.tryUnlock();
   if(a.isUnlocked||player.requirementChecks.permanent.perkTreeDragging!==6000)throw Error("Achievement pre-threshold");
   a.tryUnlock();a.tryUnlock();
   if(!a.isUnlocked||player.requirementChecks.permanent.perkTreeDragging!==6001)throw Error("Achievement threshold or unlocked guard");
   const id=GameDatabase.news[0].id;
   player.news.seen={};player.news.totalSeen=0;
   NewsHandler.addSeenNews(id);NewsHandler.addSeenNews(id);
   const before=JSON.stringify(player.news);
   if(!NewsHandler.hasSeenNews(id)||NewsHandler.uniqueTickersSeen!==1||player.news.totalSeen!==2||
      JSON.stringify(player.news)!==before)throw Error("News owner or query mutation");
   return {rift:true,achievement:true,news:true};
  }));
  await scenario(browser,"I19","AF-T02: progreso de noticias y logro con umbral y recarga",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;player.options.news.enabled=false;
    const a=Achievement(22),req=GameDatabase.achievements.normal.find(x=>x.id===22);
    if(req.checkEvent!==GAME_EVENT.REALITY_RESET_AFTER)throw Error("Event changed");
    a.lock();player.news.seen={};player.news.totalSeen=0;
    const ids=[...new Set(GameDatabase.news.map(n=>n.id))].slice(0,51);
    if(ids.length!==51||req.checkRequirement())throw Error("News fixture");
    ids.slice(0,49).forEach(id=>NewsHandler.addSeenNews(id));NewsHandler.addSeenNews(ids[0]);
    if(req.checkRequirement()||NewsHandler.uniqueTickersSeen!==49||player.news.totalSeen!==50)throw Error("Threshold 49");
    EventHub.logic.dispatch(GAME_EVENT.REALITY_RESET_AFTER,[]);
    if(a.isUnlocked)throw Error("Early unlock");
    NewsHandler.addSeenNews(ids[49]);
    if(!req.checkRequirement()||a.isUnlocked)throw Error("Threshold 50 or premature unlock");
    EventHub.logic.dispatch(GAME_EVENT.REALITY_RESET_AFTER,[]);
    if(!a.isUnlocked)throw Error("Expected event unlock");
    NewsHandler.addSeenNews(ids[50]);
    const json=JSON.stringify(player.news);
    if(!req.checkRequirement()||NewsHandler.uniqueTickersSeen!==51||JSON.stringify(player.news)!==json)throw Error("Threshold 51 or mutation");
    GameStorage.save(true);GameIntervals.stop();
    return {json,total:player.news.totalSeen,unique:NewsHandler.uniqueTickersSeen};
   });
   await ready(page);
   const after=await page.evaluate(()=>({json:JSON.stringify(player.news),total:player.news.totalSeen,unique:NewsHandler.uniqueTickersSeen,unlocked:Achievement(22).isUnlocked}));
   assert.equal(after.json,before.json);assert.equal(after.total,52);assert.equal(after.unique,51);assert(after.unlocked);
   return {thresholds:[49,50,51],total:after.total,unique:after.unique,recarga:true,event:true};
  });
  await scenario(browser,"I20","AF-T01: elegibilidad cosmética y temas tras recarga",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;
    const eligible=GameDatabase.reality.cosmeticGlyphs.blob.isUnlocked;
    player.secretUnlocks.themes.clear();
    const check=(entries,expected)=>{
     player.secretUnlocks.themes.clear();entries.forEach(x=>player.secretUnlocks.themes.add(x));
     const snapshot=JSON.stringify([...player.secretUnlocks.themes]);
     if(eligible()!==expected||Themes.available().some(t=>t.name==="S11")!==expected||
       JSON.stringify([...player.secretUnlocks.themes])!==snapshot)throw Error("Theme availability mismatch");
    };
    check([],false);check(["S1Synthetic","S12Synthetic","S110Synthetic"],false);
    check(["S11Synthetic"],true);
    GameStorage.save(true);GameIntervals.stop();
    return [...player.secretUnlocks.themes];
   });
   await ready(page);
   const after=await page.evaluate(()=>({entries:[...player.secretUnlocks.themes],available:GameDatabase.reality.cosmeticGlyphs.blob.isUnlocked(),theme:Themes.find("S11").isAvailable()}));
   assert.deepEqual(after.entries,before);assert(after.available&&after.theme);
   return {restored:true,availability:true,entries:after.entries.length};
  });
  await scenario(browser,"I21","P1.1m: Replicanti, identidad de moneda, compra, reset y recarga",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;
    Replicanti.reset(true);
    if(!Replicanti.amount.eq(0)||Replicanti.amount!==Currency.replicanti.value)throw Error("Forced reset");
    const cost=new Decimal('1e140').dividedByEffectOf(PelleRifts.vacuum.milestones[1]);
    Currency.infinityPoints.value=new Decimal(0);
    Replicanti.unlock(false);if(Replicanti.areUnlocked)throw Error("Unaffordable unlock");
    Currency.infinityPoints.value=cost.plus(cost);
    Replicanti.unlock(false);
    if(!Replicanti.areUnlocked||!Currency.infinityPoints.value.eq(cost)||!Replicanti.amount.eq(1))throw Error("Paid unlock");
    const first=new Decimal("1e180");Replicanti.amount=first;
    if(Replicanti.amount!==first||Currency.replicanti.value!==first)throw Error("Replicanti facade identity");
    Currency.replicanti.add(first);
    if(!Replicanti.amount.eq(first.times(2)))throw Error("Currency add");
    Currency.replicanti.subtract(first);
    if(!Replicanti.amount.eq(first))throw Error("Currency subtract");
    const prior=player.replicanti;Replicanti.reset(true);Replicanti.unlock(true);
    if(prior===player.replicanti||!prior.amount.eq(first)||!Currency.replicanti.value.eq(1))throw Error("Live state replacement");
    player.replicanti.interval=1e12;player.replicanti.timer=0;
    Replicanti.amount=new Decimal("1e80");GameStorage.save(true);GameIntervals.stop();
    return Replicanti.amount.toString();
   });
   await ready(page);
   const after=await page.evaluate(()=>({amount:Replicanti.amount.toString(),same:Replicanti.amount===Currency.replicanti.value}));
   assert.equal(after.amount,before);assert(after.same);
   return {paidUnlock:true,unaffordableRejected:true,liveIdentity:true,reset:true,reload:true};
  });
  await scenario(browser,"I22","P1.1m: rutas reales de compra de dilatación",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const u=DilationUpgrade.doubleGalaxies,cost=new Decimal(u.cost);
   const tests=[];
   for(const method of ["generic","manual"]){
    const purchase=()=>method==="generic"?u.purchase():buyDilationUpgrade(4);
    player.dilation.upgrades.delete(4);player.dilation.totalTachyonGalaxies=7;
    Currency.dilatedTime.value=new Decimal(0);
    if(purchase()!==false||u.isBought||player.dilation.totalTachyonGalaxies!==7)throw Error("Unaffordable "+method);
    Currency.dilatedTime.value=cost.plus(123);
    if(purchase()!==true||!u.isBought||player.dilation.totalTachyonGalaxies!==14||
     !Currency.dilatedTime.value.eq(123))throw Error("Purchase "+method);
    if(purchase()!==false||player.dilation.totalTachyonGalaxies!==14||!Currency.dilatedTime.value.eq(123))
     throw Error("Duplicate "+method);
    tests.push(method);
   }
   return {routes:tests,once:true,costPreserved:true,rejected:true};
  }));
  await scenario(browser,"I23","AF-T03/04: observación efectiva, reloj real e interrupciones",async page=>page.evaluate(()=>{
   GameIntervals.stop();
   const pain=SecretAchievement(16),stats=SecretAchievement(44);
   pain.lock();stats.lock();AchievementTimers.pain.reset();AchievementTimers.stats.reset();
   player.realities=0;player.eternities=new Decimal(0);
   Notation.standard.setAsCurrent();
   DeltaTimeState.update(1000,1000000);
   pain.tryUnlock();if(AchievementTimers.pain.time!==0)throw Error("Eternity guard");
   player.eternities=new Decimal(1);
   pain.tryUnlock();if(AchievementTimers.pain.time!==1)throw Error("Real clock");
   Notation.scientific.setAsCurrent();pain.tryUnlock();
   if(AchievementTimers.pain.time!==0||pain.isUnlocked)throw Error("Notation reset");
   Notation.standard.setAsCurrent();AchievementTimers.pain.time=598;
   pain.tryUnlock();if(pain.isUnlocked)throw Error("Early pain unlock");
   pain.tryUnlock();if(!pain.isUnlocked)throw Error("Pain threshold");
   Quote.clearAll();Tab.statistics.show(true);
   if(!Tab.statistics.isOpen)throw Error("Statistics fixture");
   stats.tryUnlock();if(AchievementTimers.stats.time!==1)throw Error("Statistics real clock");
   Tab.dimensions.show(true);stats.tryUnlock();
   if(AchievementTimers.stats.time!==0)throw Error("Navigation reset");
   Tab.statistics.show(true);AchievementTimers.stats.time=898;
   stats.tryUnlock();if(stats.isUnlocked)throw Error("Early statistics unlock");
   stats.tryUnlock();if(!stats.isUnlocked)throw Error("Statistics threshold");
   return {pain:true,statistics:true,unscaledClock:true,interruption:true};
  }));
  await scenario(browser,"I24","AF-T05: compra de Effarig, guardas de cita/navegación y evento",async page=>page.evaluate(()=>{
   GameIntervals.stop();player.realities=1;
   const u=EffarigUnlock.adjuster,cost=u.cost,quote=Effarig.quotes.unlockWeights;
   const panel=ui.view.tabs.reality,target={},trace=[];
   EventHub.logic.on(GAME_EVENT.TAB_CHANGED,()=>trace.push([ui.view.tab,ui.view.subtab,panel.openGlyphWeights]),target);
   const prepare=(balance,automatic,seen)=>{
    Quote.clearAll();Tab.dimensions.show(true);trace.length=0;
    player.celestials.effarig.unlockBits&=~(1<<u.id);
    if(seen)player.celestials.effarig.quoteBits|=1<<quote.id;
    else player.celestials.effarig.quoteBits&=~(1<<quote.id);
    player.options.automaticTabSwitching=automatic;
    Currency.relicShards.value=balance;panel.openGlyphWeights=false;
   };
   try{
    prepare(0,true,false);u.purchase();
    if(u.isUnlocked||panel.openGlyphWeights||Quote.isOpen||trace.length)throw Error("Rejected purchase side effects");
    prepare(cost+10,true,false);u.purchase();
    if(!u.isUnlocked||Currency.relicShards.value!==10||!Quote.isOpen||!panel.openGlyphWeights||!Tab.dimensions.isOpen||trace.length)
     throw Error("Quote must block navigation but not panel");
    u.purchase();if(Currency.relicShards.value!==10||trace.length)throw Error("Repeated purchase");
    prepare(cost+10,false,true);u.purchase();
    if(!u.isUnlocked||!panel.openGlyphWeights||!Tab.dimensions.isOpen||trace.length||Currency.relicShards.value!==10)
     throw Error("Disabled automatic navigation");
    prepare(cost+10,true,true);
    player.tabNotifications.add("realityglyphs");
    u.purchase();
    if(!u.isUnlocked||Quote.isOpen||!panel.openGlyphWeights||!Tab.reality.glyphs.isOpen||
       Currency.relicShards.value!==10||player.tabNotifications.has("realityglyphs")||
       JSON.stringify(trace)!==JSON.stringify([["reality","glyphs",true]]))throw Error("Accepted navigation or event sequence");
    return {rejection:true,quoteGuard:true,automaticGuard:true,confirmed:true,oneDebit:true,oneEvent:true};
   }finally{EventHub.logic.offAll(target);Quote.clearAll();}
  }));
  await scenario(browser,"I25","PW-002/003: compra y selección persistente de panel sin navegación",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;player.realities=1;
    const runs=[];
    for(const [u,quote,mode] of [[EffarigUnlock.glyphFilter,Effarig.quotes.unlockGlyphFilter,GLYPH_SIDEBAR_MODE.FILTER_SETTINGS],
      [EffarigUnlock.setSaves,Effarig.quotes.unlockSetSaves,GLYPH_SIDEBAR_MODE.SAVED_SETS]]){
     Quote.clearAll();Tab.dimensions.show(true);
     player.celestials.effarig.unlockBits&=~(1<<u.id);
     player.celestials.effarig.quoteBits&=~(1<<quote.id);
     player.reality.showSidebarPanel=GLYPH_SIDEBAR_MODE.INVENTORY_MANAGEMENT;
     Currency.relicShards.value=0;u.purchase();
     if(u.isUnlocked||Quote.isOpen||player.reality.showSidebarPanel!==GLYPH_SIDEBAR_MODE.INVENTORY_MANAGEMENT)
      throw Error("Rejected panel purchase");
     Currency.relicShards.value=u.cost+17;u.purchase();
     if(!u.isUnlocked||!Quote.isOpen||player.reality.showSidebarPanel!==mode||
       !Tab.dimensions.isOpen||Currency.relicShards.value!==17)throw Error("Valid panel purchase");
     u.purchase();
     if(Currency.relicShards.value!==17||player.reality.showSidebarPanel!==mode)throw Error("Duplicate panel purchase");
     runs.push(mode);
    }
    Quote.clearAll();GameStorage.save(true);GameIntervals.stop();
    return {runs,mode:player.reality.showSidebarPanel};
   });
   await ready(page);
   const after=await page.evaluate(()=>({mode:player.reality.showSidebarPanel,both:EffarigUnlock.glyphFilter.isUnlocked&&EffarigUnlock.setSaves.isUnlocked}));
   assert.equal(after.mode,before.mode);assert(after.both);
   return {modes:before.runs,oneDebit:true,noNavigation:true,reload:true};
  });
  await scenario(browser,"I26","PW-147/150: consumo explícito y compatibilidad de mensajes, límites y recarga",async page=>{
   const before=await page.evaluate(()=>{
    GameIntervals.stop();player.options.offlineProgress=false;player.options.news.enabled=false;
    const q=GameDatabase.news.find(x=>x.id==="a288"),e=GameDatabase.news.find(x=>x.id==="a349");
    const d=player.news.specialTickerData;
    d.newsQueuePosition=2;d.eiffelTowerChapter=4;
    const originalSeen=JSON.stringify(player.news.seen),originalTotal=player.news.totalSeen;
    const first=q.consumeText();if(d.newsQueuePosition!==1||typeof first!=="string")throw Error("Queue first");
    const second=q.text;if(d.newsQueuePosition!==0||typeof second!=="string"||first===second)throw Error("Queue legacy");
    q.consumeText();if(d.newsQueuePosition!==-1)throw Error("Queue lower boundary");
    const chapter=e.consumeText();if(d.eiffelTowerChapter!==0||typeof chapter!=="string")throw Error("Chapter wrap");
    const next=e.text;if(d.eiffelTowerChapter!==1||chapter===next)throw Error("Chapter legacy");
    e.consumeText();if(d.eiffelTowerChapter!==2)throw Error("Chapter repeat");
    if(JSON.stringify(player.news.seen)!==originalSeen||player.news.totalSeen!==originalTotal)throw Error("Unrelated seen counter");
    GameStorage.save(true);GameIntervals.stop();
    return {queue:d.newsQueuePosition,chapter:d.eiffelTowerChapter};
   });
   await ready(page);
   const after=await page.evaluate(()=>({queue:player.news.specialTickerData.newsQueuePosition,chapter:player.news.specialTickerData.eiffelTowerChapter}));
   assert.deepEqual(after,before);
   return {queue:after.queue,chapter:after.chapter,compatibility:true,wrap:true,reload:true};
  });
  await scenario(browser,"I27","P1.1n: cola real, compras base y actualización agrupada",async page=>page.evaluate(async()=>{
   GameIntervals.stop();
   const p=DilationUpgrade.doubleGalaxies,r=DilationUpgrade.dtGain;
   player.dilation.upgrades.delete(4);player.dilation.totalTachyonGalaxies=7;
   player.dilation.rebuyables[r.id]=0;
   const genericRebuy=Object.getPrototypeOf(Object.getPrototypeOf(r)).purchase;
   if(typeof genericRebuy!=="function")throw Error("Generic rebuy fixture");
   Currency.dilatedTime.value=new Decimal(0);
   await GameUI.flushPromise;
   const event="P11N_QUEUE_PROBE",target={},trace=[];
   EventHub.logic.on(event,a=>trace.push(["logic",a[0]]),target);
   EventHub.ui.on(event,a=>trace.push(["ui",a[0]]),target);
   EventHub.ui.on(GAME_EVENT.UPDATE,()=>trace.push(["update"]),target);
   try{
    if(p.purchase()!==false||genericRebuy.call(r)!==false||GameUI.flushPromise)throw Error("Rejected purchase side effects");
    const pCost=new Decimal(p.cost),rCost=new Decimal(r.cost);
    Currency.dilatedTime.value=pCost.plus(rCost).plus(123);
    await GameUI.flushPromise;trace.length=0;
    EventHub.dispatch(event,1);
    if(p.purchase()!==true||!p.isBought||player.dilation.totalTachyonGalaxies!==14)throw Error("Single purchase");
    if(genericRebuy.call(r)!==true||r.boughtAmount!==1||!Currency.dilatedTime.value.eq(123))throw Error("Generic rebuy exact debit");
    EventHub.dispatch(event,2);
    if(JSON.stringify(trace)!==JSON.stringify([["logic",1],["logic",2]]))throw Error("Synchronous trace");
    await GameUI.flushPromise;
    if(JSON.stringify(trace)!==JSON.stringify([["logic",1],["logic",2],["ui",1],["ui",2],["update"]]))throw Error("Deferred trace");
    return {exactDebit:true,singlePurchase:true,genericRebuy:true,oneUpdate:true,orderedEvents:true};
   }finally{EventHub.logic.offAll(target);EventHub.ui.offAll(target);}
  }));
 } finally {await browser.close();server.close();}
 console.log("P03_RUNTIME_RESULT "+JSON.stringify({results,errors,blockedExternal,blockedMedia}));
 if(results.some(x=>x.status!=="PASS")||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
