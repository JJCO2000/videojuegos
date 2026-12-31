module.exports=async function(browser,scenario){
 const run=(id,title,fn)=>scenario(browser,id,title,page=>page.evaluate(fn));
 await run("F707","Manual EC unlock and manual double click without confirmation",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.options.automaticTabSwitching=true;
  const e=TimeStudy.eternityChallenge(1),p=player.challenge.eternity;player.eternities=new Decimal(1e6);player.options.confirmations.challenges=false;
  player.timestudy.studies=[...e.config.requirement];GameCache.timeStudies.invalidate();GameCache.currentStudyTree.invalidate();
  p.requirementBits|=1<<1;Currency.timeTheorems.value=new Decimal(1e6);
  const before=Currency.timeTheorems.value;ui.lastClickTime=123;
  if(!e.canBeBought||!e.purchase(false)||p.unlocked!==1||ui.lastClickTime!==0||!Currency.timeTheorems.value.eq(before.minus(e.cost))||!Tab.challenges.eternity.isOpen)throw Error("manual unlock fixture");
  const now=Date.now;try{let t=10000;Date.now=()=>t;e.purchase(false);t+=749;e.purchase(false)}finally{Date.now=now}
  if(p.current!==1||ui.lastClickTime!==0||Modal.startEternityChallenge.isOpen)throw Error("direct challenge "+JSON.stringify({current:p.current,time:ui.lastClickTime}));
  return {purchased:true,manualNav:true,started:1,confirmation:false};
 });
 await run("F708","Direct manual Reality with no confirmation; Teresa unchanged reward report",()=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;player.options.animations.reality=false;
  player.options.confirmations.glyphSelection=false;ui.view.shiftDown=false;Modal.hideAll();
  player.dilation.studies=[1,2,3,4,5,6];Currency.eternityPoints.value=new Decimal("1e4000");player.records.thisReality.maxEP=new Decimal("1e4000");
  player.celestials.teresa.run=true;player.celestials.teresa.bestRunAM=new Decimal("1e200000000");Currency.antimatter.value=new Decimal("1e1000");
  if(!Teresa.isRunning||!isRealityAvailable()||GameCache.glyphInventorySpace.value===0)throw Error("fixture");
  const seen=[],original=Modal.message.show;
  Modal.message.show=function(...a){seen.push({priority:a[2],unchanged:a[0].includes("did not gain"),record:player.celestials.teresa.bestRunAM.toString()});return original.apply(this,a)};
  try{requestManualReality();GameIntervals.stop()}finally{Modal.message.show=original}
  if(player.realities!==1||GlyphSelection.active||seen.length!==1||seen[0].priority!==2||!seen[0].unchanged||!player.celestials.teresa.bestRunAM.eq("1e200000000"))throw Error("Reality direct "+JSON.stringify({realities:player.realities,active:GlyphSelection.active,seen,record:player.celestials.teresa.bestRunAM.toString()}));
  return {realities:player.realities,selection:false,seen,record:player.celestials.teresa.bestRunAM.toString()};
 });
};
