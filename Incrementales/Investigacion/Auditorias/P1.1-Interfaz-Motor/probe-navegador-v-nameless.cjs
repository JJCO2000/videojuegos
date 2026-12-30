// D1/D2: real celestial state/accessors, real notification provider; controlled quote and Automator boundaries.
module.exports=async function celestialBaseline(browser,scenario){
 for(const [id,kind] of [["I73","N12"],["I74","N13"],["I75","N14"],["I76","N15"],["I77","N16"]])
 await scenario(browser,id,"Celestial notification baseline "+kind,async page=>page.evaluate(kind=>{
  GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
  const ok=(b,m)=>{if(!b)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
  const vd=player.celestials.v,ed=player.celestials.enslaved,not=GameUI.notify,container=document.getElementById("notification-container");
  const old={success:not.success,error:not.error,timer:window.setTimeout,recalc:AutomatorData.recalculateErrors,errors:AutomatorData.currentErrors,stop:AutomatorBackend.stop};
  const clone=x=>JSON.parse(JSON.stringify(x)),serial=()=>JSON.parse(JSON.stringify(player,GameSaveSerializer.jsonConverter));
  const snap=()=>({tiers:[...vd.runUnlocks],records:clone(vd.runRecords),glyphs:clone(vd.runGlyphs),bits:vd.unlockBits,space:V.spaceTheorems,vRun:vd.run,run:ed.run,secret:ed.hasSecretStudy,felt:ed.feltEternity,hints:ed.hintBits,progress:ed.progressBits,zero:ed.zeroHintTime,mode:AutomatorBackend.state.mode});
  let trace=[],timers=[],observe=false,fault="",errorCount=0;const sentinel=Error("D sentinel");
  const emit=(type,args=[])=>{if(observe){trace.push({type,args,state:snap()});if(type===fault)throw sentinel;}};
  for(const k of ["success","error"])not[k]=function(...a){ok(this===not,"provider receiver");emit(k,a);return old[k].apply(this,a);};
  window.setTimeout=function(fn,delay,...a){if(!observe)return old.timer.call(window,fn,delay,...a);timers.push(Number(delay));return 123;};
  const patched=[];function patchQuote(q,label){const prev=q.show;patched.push([q,prev]);q.show=function(){emit(label,[q.id]);};}
  if(kind==="N12")for(const q of V.quotes.all)if(q.config.requirement)patchQuote(q,"tierQuote");
  if(kind==="N14")patchQuote(V.quotes.unlock,"unlockQuote");
  if(kind==="N15")patchQuote(Enslaved.quotes.startRun,"startQuote");
  // Controlled error list; stop uses the actual backend and therefore its real state transitions.
  if(kind==="N15"){
   AutomatorData.recalculateErrors=function(){emit("recalc");};
   AutomatorData.currentErrors=function(){emit("errors");return Array.from({length:errorCount},()=>({message:"fixture"}));};
   AutomatorBackend.stop=function(...a){emit("stop");return old.stop.apply(this,a);};
  }
  function fixture(opt){
   observe=false;container.replaceChildren();vd.run=false;vd.unlockBits=opt.bits||0;vd.runUnlocks=Array(9).fill(0);vd.goalReductionSteps=Array(9).fill(0);vd.runRecords=Array(9).fill(0);vd.runGlyphs=Array.from({length:9},()=>[]);vd.runRecords[1]=opt.record||0;vd.runUnlocks[1]=opt.tiers||0;
   if(kind==="N13")vd.runUnlocks[0]=opt.eligible?2:1;
   V.updateTotalRunUnlocks();ed.run=false;ed.hasSecretStudy=true;ed.feltEternity=true;ed.hintBits=opt.hint?4:0;ed.progressBits=opt.progress?4:0;ed.zeroHintTime=864000000;
   if(kind==="N15"){vd.run=true;AutomatorBackend.state.mode=opt.running?AUTOMATOR_MODE.RUN:AUTOMATOR_MODE.PAUSE;errorCount=opt.errors||0;}
   if(kind==="N12"&&opt.live){vd.run=true;player.galaxies=opt.liveValue??opt.record;player.replicanti.galaxies=0;player.dilation.totalTachyonGalaxies=0;Glyphs.refresh();}
  }
  function action(opt){
   fixture(opt);trace=[];timers=[];fault=opt.fault||"";const before=snap(),full=serial();let thrown=false,returned;
   const run=VRunUnlock(1),unl=VUnlocks.shardReduction,p=EnslavedProgress.feelEternity;
   const liveValue=kind==="N12"?run.config.currentValue():null,liveCondition=kind==="N12"?run.config.condition():null;
   const desc=kind==="N13"?unl.description:null;
   observe=true;try{
    if(kind==="N12")returned=run.tryComplete();
    if(kind==="N13")returned=unl.unlock();
    if(kind==="N14")returned=V.unlockCelestial();
    if(kind==="N15")returned=Enslaved.initializeRun();
    if(kind==="N16")returned=p.giveProgress();
   }catch(e){if(e!==sentinel)throw e;thrown=true;}finally{observe=false;}
   const after=snap(),notifications=trace.filter(t=>["success","error"].includes(t.type)),expected=[],types=trace.map(t=>t.type);
   ok(thrown===Boolean(fault&&types.includes(fault)),"fault propagation");
   if(kind==="N12"){
    const record=liveCondition&&Decimal.gte(liveValue,before.records[1])?liveValue:before.records[1];
    ok(after.records[1]===record,"record");
    let count=before.tiers[1];while(count<run.config.values.length&&Decimal.gte(record,run.config.values[count])){count++;expected.push(["success",["You have unlocked V-Achievement\n        '"+run.config.name+"' tier "+formatInt(count)]]);if(fault==="success"||fault==="tierQuote")break;}
    ok(after.tiers[1]===count,"tiers");const completed=count-before.tiers[1];ok(after.space===before.space+completed-(fault==="success"&&completed?1:0),"space theorem update after notify");
    for(const [i,n] of notifications.entries()){ok(n.state.tiers[1]===before.tiers[1]+i+1,"tier before notice");ok(n.state.space===before.space+i,"ST before notice");}
    const expectedQuotes=[];for(let n=before.tiers[1]+1;n<=count;n++){if(fault==="success"&&n===count)break;expectedQuotes.push([4]);if(fault==="tierQuote")break;if(n===6)expectedQuotes.push([5],[6]);}same(trace.filter(t=>t.type==="tierQuote").map(t=>t.args),expectedQuotes,"quotes per tier");
   }
   if(kind==="N13"){const success=opt.eligible&&!(before.bits&2);if(success)expected.push(["success",[desc]]);ok(after.bits===(before.bits|(success?2:0)),"bit authority");if(success)ok(notifications[0].state.bits===after.bits,"bit before notification");}
   if(kind==="N14"){expected.push(["success",["You have unlocked V, The Celestial Of Achievements!",10000]]);ok(after.bits===(before.bits|1),"unlock bit");ok(notifications[0].state.bits===after.bits,"bit before notice");same(types,fault==="success"?["success"]:["success","unlockQuote"],"N14 sequence");}
   if(kind==="N15"){
    const stop=opt.running&&errorCount>0;
    const sequence=["recalc",...(opt.running?["errors"]:[]),...(stop?["stop","error"]:[]),"startQuote"];
    const expectedSequence=fault&&sequence.includes(fault)?sequence.slice(0,sequence.indexOf(fault)+1):sequence;same(types,expectedSequence,"N15 sequence");
    if(stop&&expectedSequence.includes("error")){expected.push(["error",["This Reality forbids Black Holes! (Automator stopped)"]]);ok(notifications[0].state.mode!==AUTOMATOR_MODE.RUN,"stopped before notification");}
    ok(after.run&&!after.vRun&&!after.secret&&!after.felt,"entry state");
   }
   if(kind==="N16"){if(opt.hint&&!opt.progress){expected.push(["success",["You found a crack in The Nameless Ones' Reality!",10000]]);ok(after.zero===before.zero-Math.log(2)/Math.log(3)*TimeSpan.fromDays(1).totalMilliseconds,"hint discount");ok(notifications[0].state.progress===before.progress,"progress bit after notice");}else ok(after.zero===before.zero,"no discount");ok(after.progress===(fault==="success"&&expected.length?before.progress:before.progress|4),"progress bit");}
   same(notifications.map(n=>[n.type,n.args]),expected,"notification args");
   const dom=Array.from(container.children).map(n=>({text:n.textContent,classes:[...n.classList]}));
   same(dom.map(n=>n.text.replace(/\s+/g," ").trim()),expected.filter(([t])=>t!==fault).map(([,a])=>a[0].replace(/\s+/g," ").trim()),"DOM");
   same(timers,expected.filter(([t])=>t!==fault).flatMap(([,a])=>[500,a[1]??2000]),"notification timers");
   const changed=[];function walk(a,b,p){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==="object"&&typeof b==="object"){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+"."+k);}else changed.push({path:p,before:a,after:b});}
   walk(full,serial(),"player");
   const allow=kind==="N12"?/^player\.celestials\.v\.(runUnlocks|runRecords|runGlyphs)\./:kind==="N13"||kind==="N14"?/^player\.celestials\.v\.unlockBits$/:kind==="N16"?/^player\.celestials\.enslaved\.(zeroHintTime|progressBits)$/:/^player\.(celestials\.|reality\.automator\.)/;
   ok(changed.every(x=>allow.test(x.path)),"unexpected player mutation "+JSON.stringify(changed));
   return {opt,before,after,trace,timers,dom,changed,thrown,returned:returned===undefined?"undefined":returned};
  }
  try{
   const opts=kind==="N12"?[{record:3999},{record:4000},{record:4600},{record:5500},{record:5500,tiers:6},{record:0,live:true,liveValue:4300},{record:4600,fault:"success"},{record:4600,fault:"tierQuote"}]:
   kind==="N13"?[{eligible:false},{eligible:true},{eligible:true,bits:2},{eligible:true,fault:"success"}]:
   kind==="N14"?[{},{bits:1},{fault:"success"}]:
   kind==="N15"?[{running:false,errors:1},{running:true,errors:0},{running:true,errors:2},{running:true,errors:1,fault:"error"},{running:true,errors:1,fault:"recalc"}]:
   [{},{hint:true},{hint:true,progress:true},{progress:true},{hint:true,fault:"success"}];
   return {kind,cases:opts.map(action)};
  }finally{observe=false;not.success=old.success;not.error=old.error;window.setTimeout=old.timer;AutomatorData.recalculateErrors=old.recalc;AutomatorData.currentErrors=old.errors;AutomatorBackend.stop=old.stop;for(const [q,prev] of patched)q.show=prev;container.replaceChildren();}
 },kind));
};