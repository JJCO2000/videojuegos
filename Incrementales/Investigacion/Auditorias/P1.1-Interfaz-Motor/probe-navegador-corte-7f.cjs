// Real disposable runtime, synthetic state only. No game source modifications.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("F701","Tutorial: real game tick, two dimension purchases and single tickspeed same tick",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const set=(s,a=true)=>{player.tutorialState=ui.view.tutorialState=s;player.tutorialActive=ui.view.tutorialActive=a};
  const snap=()=>[player.tutorialState,player.tutorialActive,ui.view.tutorialState,ui.view.tutorialActive];
  const eq=(s,a)=>{if(JSON.stringify(snap())!==JSON.stringify([s,a,s,a]))throw Error("tutorial state "+JSON.stringify(snap()))};
  set(0);if(!buyOneDimension(1))throw Error("AD1 failed");eq(0,false);
  Currency.antimatter.value=new Decimal(1e5);gameLoop(100);eq(1,true);
  if(!buyOneDimension(2))throw Error("AD2 failed");eq(2,true);
  const before=Currency.antimatter.value,cost=Tickspeed.cost,old=player.totalTickBought;
  if(!buyTickSpeed())throw Error("tickspeed failed");eq(2,false);
  if(!Currency.antimatter.value.eq(before.minus(cost))||player.totalTickBought!==old+1)throw Error("cost mismatch");
  set(2);buyMaxTickSpeed();eq(2,false);if(player.totalTickBought<=old+1)throw Error("bulk failed");
  const after=player.totalTickBought;Currency.antimatter.value=new Decimal(0);set(2);if(buyTickSpeed()!==false)throw Error("blocked accepted");buyMaxTickSpeed();eq(2,true);if(player.totalTickBought!==after)throw Error("blocked changed");
  player.records.fullGameCompletions=1;if(Tutorial.isActive(2)||Tutorial.emphasizeH2P())throw Error("completion guard");
  return {dimension1:[0,false],dimension2:[2,true],sameTick:[2,false],single:old+1,bulk:after,rejected:true,completionGuard:true};
 });
 await run("F702","Tutorial: real dimension boost and single/bulk galaxy reset order",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.options.confirmations.dimensionBoost=false;
  const set=s=>{player.tutorialState=ui.view.tutorialState=s;player.tutorialActive=ui.view.tutorialActive=true};
  const check=(s,a)=>{if(player.tutorialState!==s||ui.view.tutorialState!==s||player.tutorialActive!==a||ui.view.tutorialActive!==a)throw Error("tutorial "+JSON.stringify([player.tutorialState,player.tutorialActive,ui.view.tutorialState,ui.view.tutorialActive]))};
  set(3);const oldBoost=player.dimensionBoosts;requestDimensionBoost(false);check(3,true);
  player.dimensions.antimatter[3].amount=new Decimal(20);if(!DimBoost.requirement.isSatisfied)throw Error("boost fixture");
  requestDimensionBoost(false);check(3,false);if(player.dimensionBoosts!==oldBoost+1)throw Error("boost count");
  player.eternities=new Decimal(1e6);Notation.scientific.setAsCurrent(true);const cases=[];
  const original=Tutorial.turnOffEffect;let trace=[];
  Tutorial.turnOffEffect=function(...a){trace.push([a[0],player.galaxies]);return original.apply(this,a)};
  try{for(const bulk of [false,true]){set(4);player.dimensions.antimatter[7].amount=new Decimal(1e6);player.records.thisInfinity.maxAM=new Decimal(10);const old=player.galaxies;
   if(!requestGalaxyReset(bulk,old+3))throw Error("galaxy fixture");check(4,false);if(player.galaxies!==old+(bulk?3:1))throw Error("galaxy count");
   if(trace.at(-1)[1]!==old+(bulk?3:0))throw Error("tutorial/reset order");cases.push({bulk,old,after:player.galaxies,trace:trace.at(-1)});}
   set(4);if(requestGalaxyReset(false,player.galaxies)!==false)throw Error("limit accepted");check(4,true);
  }finally{Tutorial.turnOffEffect=original}
  return {boost:oldBoost+1,boostRejected:true,cases,limitRejected:true};
 });
 await run("F703","Automator mode change with actual backend and preserved text",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const script=AutomatorBackend.newScript();const a=player.reality.automator;
  const states=[];
  for(const state of [4,5]){player.tutorialState=ui.view.tutorialState=state;player.tutorialActive=ui.view.tutorialActive=true;
   a.type=AUTOMATOR_TYPE.BLOCK;const text=script.text;AutomatorBackend.changeModes(script.id,{preserveText:true});
   const expected=state===5?6:4;if(player.tutorialState!==expected||ui.view.tutorialState!==expected||!player.tutorialActive||!ui.view.tutorialActive||a.type!==AUTOMATOR_TYPE.TEXT||script.text!==text)throw Error("mode change");
   states.push({state,after:expected,type:a.type,preserved:true});}
  return {states};
 });
 await run("F704","EC purchase and double-click at 749/750ms, auto guard and confirmation",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const e=TimeStudy.eternityChallenge(1),p=player.challenge.eternity;player.eternities=new Decimal(1e6);player.options.confirmations.challenges=true;
  player.timestudy.studies=[...e.config.requirement];GameCache.timeStudies.invalidate();GameCache.currentStudyTree.invalidate();
  p.requirementBits|=1<<1;Currency.timeTheorems.value=new Decimal(1e6);
  const before=Currency.timeTheorems.value;ui.lastClickTime=123;
  if(!e.canBeBought||!e.purchase(true)||p.unlocked!==1||ui.lastClickTime!==0||!Currency.timeTheorems.value.eq(before.minus(e.cost)))throw Error("EC buy fixture "+JSON.stringify({can:e.canBeBought,unlocked:p.unlocked,time:ui.lastClickTime}));
  const now=Date.now;const cases=[];try{let t=10000;Date.now=()=>t;
   if(e.purchase(false)!==false||ui.lastClickTime!==t)throw Error("first click");
   t+=750;if(e.purchase(false)!==false||ui.lastClickTime!==t||Modal.startEternityChallenge.isOpen)throw Error("750 boundary");
   t+=1;if(e.purchase(true)!==false||ui.lastClickTime!==t-1||Modal.startEternityChallenge.isOpen)throw Error("auto clicked");
   t+=748;if(e.purchase(false)!==false||ui.lastClickTime!==0||!Modal.startEternityChallenge.isOpen||p.current!==0)throw Error("749 boundary/confirmation "+JSON.stringify({time:ui.lastClickTime,current:p.current,open:Modal.startEternityChallenge.isOpen}));
   Modal.hideAll();cases.push({boundary750:"recorded",boundary749:"confirmation",auto:"ignored",cancelled:p.current===0});
  }finally{Date.now=now}
  return {cost:e.cost.toString(),cases};
 });
 await run("F705","Manual Reality selection: availability, shift, confirmation, cancellation, inventory guard",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.options.animations.reality=false;
  player.options.confirmations.glyphSelection=false;ui.view.shiftDown=false;Modal.hideAll();
  requestManualReality();if(GlyphSelection.active||player.realities!==0)throw Error("unavailable");
  player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");player.records.thisReality.maxEP=new Decimal("1e4000");
  if(!isRealityAvailable())throw Error("reality fixture");const cases=[];
  for(const [confirm,shift] of [[true,false],[false,true]]){player.options.confirmations.glyphSelection=confirm;ui.view.shiftDown=shift;requestManualReality();if(!GlyphSelection.active||!Modal.reality.isOpen)throw Error("selection missing");
   const count=ui.view.modal.queue.length;requestManualReality();if(ui.view.modal.queue.length!==count||player.realities!==0)throw Error("duplicate selection");Modal.hideAll();if(GlyphSelection.active||player.realities!==0)throw Error("cancel changed");cases.push({confirm,shift,active:true,cancelled:true});}
  player.options.confirmations.glyphSelection=false;ui.view.shiftDown=false;
  player.reality.glyphs.protectedRows=11;while(Glyphs.freeInventorySpace>0)Glyphs.addToInventory(GlyphGenerator.startingGlyph(gainedGlyphLevel()));
  GameCache.glyphInventorySpace.invalidate();if(GameCache.glyphInventorySpace.value!==0)throw Error("inventory fixture");
  requestManualReality();if(!Modal.message.isOpen||player.realities!==0)throw Error("inventory guard");Modal.hideAll();
  return {cases,fullInventory:true,realities:player.realities};
 });
 await run("F706","Teresa actual completion report and record update",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.options.animations.reality=false;
  player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");player.records.thisReality.maxEP=new Decimal("1e4000");
  player.celestials.teresa.run=true;player.celestials.teresa.bestRunAM=new Decimal(1);Currency.antimatter.value=new Decimal("1e200000000");
  if(!Teresa.isRunning)throw Error("Teresa fixture");const seen=[],original=Modal.message.show;
  Modal.message.show=function(...a){seen.push({priority:a[2],text:a[0].includes("increased your"),record:player.celestials.teresa.bestRunAM.toString()});return original.apply(this,a)};
  try{processManualReality(false,undefined);GameIntervals.stop()}finally{Modal.message.show=original}
  if(player.realities!==1||seen.length!==1||seen[0].priority!==2||!seen[0].text||seen[0].record!=="1"||!player.celestials.teresa.bestRunAM.eq("1e200000000"))throw Error("Teresa baseline "+JSON.stringify({realities:player.realities,seen,record:player.celestials.teresa.bestRunAM.toString()}));
  return {realities:player.realities,seen,record:player.celestials.teresa.bestRunAM.toString()};
 });
};
