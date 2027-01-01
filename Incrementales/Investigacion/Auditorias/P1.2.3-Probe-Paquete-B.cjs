// Focal real browser checks: disposable synthetic states; no game code changed.
// A failed mathematical comparison is a recorded finding, not a harness failure.
module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("B101","AD maximum, bounded purchase and actual auto tick",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const d=AntimatterDimension(1), funds=new Decimal(200000000);
  const reset=()=>{d.bought=0;d.amount=new Decimal(0);d.costBumps=0;Currency.antimatter.value=funds;};
  const snap=()=>({bought:d.bought,amount:d.amount.toString(),balance:Currency.antimatter.value.toString(),next:d.costUntil10.toString()});
  const same=(a,b)=>a.bought===b.bought&&new Decimal(a.amount).eq(b.amount)&&new Decimal(a.balance).eq(b.balance)&&new Decimal(a.next).eq(b.next);
  const ref=(limit)=>{reset();let debits=[];while(debits.length<limit&&d.isAffordableUntil10){const cost=d.costUntil10;if(!buyManyDimension(1))throw Error("manual reference rejected");debits.push(cost.toString());if(debits.length>100)throw Error("reference loop");}return {debits,state:snap()};};
  const uncapped=ref(100),bounded=ref(2);reset();buyMaxDimension(1);const max=snap();
  reset();buyMaxDimension(1,2);const limited=snap();
  reset();const auto=Autobuyer.antimatterDimension(1);auto.data.bulk=2;auto.mode=AUTOBUYER_MODE.BUY_10;
  if(auto.bulk!==2)throw Error("bulk limit fixture "+auto.bulk);
  auto.tick();const automated=snap();
  Currency.antimatter.value=d.costUntil10.minus(1);const before=snap();buyMaxDimension(1);const reject=snap();
  return {funds:funds.toString(),uncapped,bounded,max,limited,automated,reject,
    checks:{maximum:same(max,uncapped.state),boundedCost:same(limited,bounded.state),autoBoundedCost:same(automated,bounded.state),autoSameOwner:same(automated,limited),rejection:same(before,reject)}};
 });
 await run("B102","ID maximum, exact sequential debit, cap and auto",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const d=InfinityDimension(1);d.isUnlocked=true;const cost=d.cost;
  const funds=cost.plus(cost.times(d.costMultiplier)).plus(cost.times(d.costMultiplier).times(d.costMultiplier)).times(1.25);
  const reset=()=>{d.isUnlocked=true;d.cost=cost;d.baseAmount=0;d.amount=new Decimal(0);Currency.infinityPoints.value=funds;};
  const snap=()=>({bought:d.baseAmount,amount:d.amount.toString(),balance:Currency.infinityPoints.value.toString(),cost:d.cost.toString(),capped:d.isCapped});
  const near=(a,b)=>new Decimal(a).eq(b)||new Decimal(a).minus(b).abs().div(funds).lt(1e-12);
  const same=(a,b)=>a.bought===b.bought&&new Decimal(a.amount).eq(b.amount)&&near(a.balance,b.balance)&&new Decimal(a.cost).eq(b.cost);
  reset();let debit=[];while(d.isAvailableForPurchase){debit.push(d.cost.toString());if(!d.buySingle())throw Error("ID reference rejected");if(debit.length>100)throw Error("ID reference loop");}const manual=snap();
  reset();d.buyMax(false);const max=snap();
  reset();Autobuyer.infinityDimension(1).tick();const auto=snap();
  Currency.infinityPoints.value=d.cost.minus(1);const before=snap(),reject=d.buyMax(false),after=snap();
  reset();d.baseAmount=(d.purchaseCap-1)*10;const capBefore=d.baseAmount;d.buyMax(false);const cap=snap(),capAgain=d.buyMax(false);
  return {funds:funds.toString(),debit,manual,max,auto,cap,checks:{maximum:same(max,manual),auto:same(max,auto),reject:reject===false&&same(before,after),cap:cap.bought===capBefore+10&&cap.capped&&capAgain===false}};
 });
 await run("B103","TD maximum with EP and matched automatic purchase policy",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const d=TimeDimension(1),cost=d.cost,funds=new Decimal("1e12");
  const reset=()=>{d.bought=0;d.amount=new Decimal(0);d.cost=cost;Currency.eternityPoints.value=funds;};
  const snap=()=>({bought:d.bought,amount:d.amount.toString(),balance:Currency.eternityPoints.value.toString(),cost:d.cost.toString()});
  const same=(a,b)=>a.bought===b.bought&&new Decimal(a.amount).eq(b.amount)&&new Decimal(a.cost).eq(b.cost)&&new Decimal(a.balance).minus(b.balance).abs().div(funds).lt(1e-12);
  reset();const debits=[];while(Currency.eternityPoints.gte(d.cost)){debits.push(d.cost.toString());if(!buySingleTimeDimension(1))throw Error("TD sequential rejected");if(debits.length>500)throw Error("TD reference loop");}
  const manual=snap();reset();buyMaxTimeDimension(1);const max=snap();reset();Autobuyer.timeDimension(1).tick();const auto=snap();
  Currency.eternityPoints.value=d.cost.minus(1);const before=snap(),reject=buyMaxTimeDimension(1),after=snap();
  return {funds:funds.toString(),debits,manual,max,auto,checks:{maximum:same(manual,max),auto:same(max,auto),reject:reject===false&&JSON.stringify(before)===JSON.stringify(after)}};
 });
 await run("B104","Dark matter: bulk, insufficient funds and interval cap",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  player.reality.imaginaryUpgradeBits|=1<<15;const d=DarkMatterDimension(1),funds=new Decimal(1000000);
  if(!d.isUnlocked)throw Error("DMD unlock fixture");
  const original={...d.data};
  const reset=()=>{Object.assign(d.data,original);Currency.darkMatter.value=funds;};
  const snap=()=>({interval:d.data.intervalUpgrades,dm:d.data.powerDMUpgrades,de:d.data.powerDEUpgrades,balance:Currency.darkMatter.value.toString(),next:[d.intervalCost.toString(),d.powerDMCost.toString(),d.powerDECost.toString()]});
  const checks={},rows=[];
  for(const [label,one,many,key] of [["interval","buyInterval","buyManyInterval","intervalUpgrades"],["DM","buyPowerDM","buyManyPowerDM","powerDMUpgrades"],["DE","buyPowerDE","buyManyPowerDE","powerDEUpgrades"]]){
   reset();const start=d.data[key];const c1=d[label==="interval"?"intervalCost":label==="DM"?"powerDMCost":"powerDECost"];
   if(!d[one]()||!d[one]())throw Error("DMD single fixture "+label);
   const sequential=snap();reset();const bulk=d[many](2),actual=snap();checks[label+"quantity"]=bulk&&d.data[key]===start+2;
   // Bulk floors aggregate rather than each price. Compare economic result, report the difference without asserting false equality.
   rows.push({label,firstCost:c1.toString(),sequential,actual,difference:new Decimal(sequential.balance).minus(actual.balance).toString()});
   Currency.darkMatter.value=new Decimal(0);const before=snap();const rejected=d[many](1);checks[label+"rejection"]=rejected===false&&JSON.stringify(before)===JSON.stringify(snap());
  }
  reset();const first=snap(),cap=d.maxIntervalPurchases;const refused=d.buyManyInterval(cap+1);checks.capReject=refused===false&&JSON.stringify(first)===JSON.stringify(snap());
  reset();Laitela.maxAllDMDimensions(1);const max=snap();checks.maximal=!d.canBuyInterval&&!d.canBuyPowerDM&&!d.canBuyPowerDE;
  return {funds:funds.toString(),rows,cap,max,checks};
 });
 await run("B105","Replicanti three subtypes: manual repeated vs auto purchase",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.replicanti.unl=true;
  player.challenge.eternity.current=0;player.eterc8repl=40;
  const rows=[],checks={};
  for(const name of ["chance","interval","galaxies"]){
   const u=ReplicantiUpgrade[name];const start=name==="chance"?.97:name==="interval"?100:0;
   u.value=start;if(name==="galaxies")u.baseCost=u.baseCostAfterCount(0);
   const base=u.baseCost,first=u.cost,funds=first.times(name==="chance"?"2e15":name==="interval"?"2e10":"2e30");
   const reset=()=>{u.value=start;u.baseCost=base;Currency.infinityPoints.value=funds;};
   const snap=()=>({value:u.value,base:u.baseCost.toString(),balance:Currency.infinityPoints.value.toString(),cost:u.cost.toString()});
   reset();let n=0;while(u.canBeBought){u.purchase();if(++n>100)throw Error("replicanti manual loop");}const manual=snap();
   reset();u.autobuyerTick();const auto=snap();
   const same=manual.value===auto.value&&new Decimal(manual.base).eq(auto.base)&&new Decimal(auto.balance).minus(manual.balance).abs().div(funds).lt(1e-12);
   checks[name]=n>0&&same&&!u.canBeBought;rows.push({name,n,funds:funds.toString(),manual,auto});
  }
  return {rows,checks};
 });
 await run("B106","Dilation actual bulk, bounded dtGain auto tick and controlled rejection",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  const u=DilationUpgrade.dtGain, id=u.id, saved=player.dilation.rebuyables[id];
  const reset=(funds)=>{player.dilation.rebuyables[id]=saved;Currency.dilatedTime.value=funds;};
  const initial=u.cost,increment=u.config.increment,funds=new Decimal(initial).times(1+increment+increment*increment+0.5);
  const snap=()=>({amount:u.boughtAmount,balance:Currency.dilatedTime.value.toString(),next:u.cost.toString()});
  reset(funds);const costs=[];for(let i=0;i<3;i++){costs.push(u.cost.toString());if(!buyDilationUpgrade(id,1))throw Error("dtGain sequential");}const manual=snap();
  reset(funds);buyDilationUpgrade(id,3);const bulk=snap();
  const same=(a,b)=>a.amount===b.amount&&new Decimal(a.next).eq(b.next)&&new Decimal(a.balance).minus(b.balance).abs().div(funds).lt(1e-12);
  const a=Autobuyer.dilationUpgrade(1);reset(funds);buyDilationUpgrade(id,a.bulk);const limited=snap();reset(funds);a.tick();const auto=snap();
  Currency.dilatedTime.value=new Decimal(u.cost).minus(1);const before=snap(),result=buyDilationUpgrade(id,3),after=snap();
  return {funds:funds.toString(),costs,manual,bulk,auto,limit:a.bulk,checks:{bulk:same(manual,bulk),auto:same(limited,auto),reject:result===false&&JSON.stringify(before)===JSON.stringify(after)}};
 });
 await scenario(browser,"B107","Tickspeed button, real keyboard, direct API and auto tick",async page=>{
  await page.evaluate(async()=>{
   GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.hotkeys=true;
   player.dimensions.antimatter[1].bought=1;player.dimensions.antimatter[1].amount=new Decimal(1);
   Tab.dimensions.antimatter.show();GameUI.update();await GameUI.flushPromise;
  });
  const rows=[];
  for(const kind of ["single","max"]){
   const states={};
   for(const route of ["button","key","api","auto"]){
    await page.evaluate(async()=>{player.totalTickBought=0;player.chall9TickspeedCostBumps=0;Currency.antimatter.value=new Decimal(12500);
     player.records.thisInfinity.time=1234;player.records.thisInfinity.lastBuyTime=0;player.requirementChecks.permanent.singleTickspeed=0;
     player.tutorialActive=false;ui.view.tutorialActive=false;GameUI.update();await GameUI.flushPromise;document.activeElement.blur();});
    if(route==="button")await page.locator(kind==="single"?'button[onclick="buyTickSpeed()"]':'button[onclick="buyMaxTickSpeed()"]').first().click({timeout:4000});
    else if(route==="key")await page.keyboard.press(kind==="single"?"Shift+t":"t");
    else await page.evaluate(([kind,route])=>{if(route==="api"){if(kind==="single")buyTickSpeed();else buyMaxTickSpeed();}
      else {Autobuyer.tickspeed.mode=kind==="single"?AUTOBUYER_MODE.BUY_SINGLE:AUTOBUYER_MODE.BUY_MAX;Autobuyer.tickspeed.tick();}},[kind,route]);
    states[route]=await page.evaluate(async()=>{await GameUI.flushPromise;return {bought:player.totalTickBought,balance:Currency.antimatter.value.toString(),cost:Tickspeed.cost.toString(),last:player.records.thisInfinity.lastBuyTime};});
   }
   const expected=kind==="single"?{bought:1,balance:"11500",cost:"10000",last:1234}:{bought:2,balance:"1500",cost:"100000",last:1234};
   // Node-side numeric values are deliberately small; Decimal strings recorded from browser.
   const match=Object.values(states).every(s=>s.bought===expected.bought&&Number(s.balance)===Number(expected.balance)&&Number(s.cost)===Number(expected.cost)&&s.last===expected.last);
   rows.push({kind,expected,states,match});
  }
  return {rows,checks:{single:rows[0].match,max:rows[1].match}};
 });
 await scenario(browser,"B108","Crunch DOM, keyboard and public request with matched confirmation policy",async page=>{
  const states={};
  for(const route of ["button","key","api"]){
   await page.evaluate(async()=>{GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;player.options.hotkeys=true;
    player.options.confirmations.bigCrunch=false;player.options.animations.bigCrunch=false;player.break=false;
    Currency.infinities.value=new Decimal(1);Currency.infinityPoints.value=new Decimal(0);
    player.records.thisInfinity.time=1234;player.records.thisInfinity.realTime=1234;player.records.bestInfinity.time=1234;player.records.bestInfinity.realTime=1234;
    player.antimatter=new Decimal(Decimal.NUMBER_MAX_VALUE);player.records.thisInfinity.maxAM=new Decimal(Decimal.NUMBER_MAX_VALUE);
    player.dimensions.antimatter[0].bought=1;player.dimensions.antimatter[0].amount=new Decimal(1);
    Tab.dimensions.antimatter.show();GameUI.update();await GameUI.flushPromise;document.activeElement.blur();
    if(!Player.canCrunch)throw Error("Crunch fixture");});
   if(route==="button")await page.locator(".btn-big-crunch:visible, .o-big-crunch-btn:visible, .o-infinity-button:visible").first().click({timeout:4000});
   else if(route==="key")await page.keyboard.press("c");
   else await page.evaluate(()=>manualBigCrunchResetRequest());
   states[route]=await page.evaluate(async()=>{await GameUI.flushPromise;return {ip:Currency.infinityPoints.value.toString(),infinities:Currency.infinities.value.toString(),bought:player.dimensions.antimatter[0].bought,canCrunch:Player.canCrunch};});
  }
  const reference=states.api;return {states,checks:{positive:Number(reference.ip)>0&&Number(reference.infinities)>1&&reference.bought===0&&!reference.canCrunch,button:JSON.stringify(states.button)===JSON.stringify(reference),key:JSON.stringify(states.key)===JSON.stringify(reference)}};
 });
 await run("B109","Controlled insertion refusal after validation; no economic commit",()=>{
  GameIntervals.stop();player.options.offlineProgress=false;player.auto.autobuyersOn=false;
  AlchemyResource.reality.amount=4000;player.reality.glyphs.createdRealityGlyph=false;
  if(GameCache.glyphInventorySpace.value===0||Glyphs.findFreeIndex(false)<0)throw Error("glyph fixture has no space");
  const snap=()=>({resource:AlchemyResource.reality.amount,flag:player.reality.glyphs.createdRealityGlyph,inventory:Glyphs.inventoryList.map(g=>g.id)});
  const before=snap(),original=Glyphs.addToInventory;let called=0,result;
  try{Glyphs.addToInventory=function(){called++;};result=Glyphs.createRealityGlyph();}
  finally{Glyphs.addToInventory=original;}
  const after=snap();
  return {dependency:"insertion refusal injected; real command and economic state; not a natural failure or general rollback",called,result,before,after,checks:{controlledRefusal:called===1&&result==="no-space"&&JSON.stringify(before)===JSON.stringify(after)}};
 });
};
