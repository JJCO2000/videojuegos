// Focal browser characterization; not a gameplay change. Fresh context per scenario.
module.exports=async function baseline(browser,scenario){
 for(const [id,title,kind] of [
 ["I64","N03/N04 automatic and manual achievements","normal"],
 ["I65","N04 special achievement side effects","special"],
 ["I66","N05 secret achievement and synchronous failure","secret"],
 ["I67","N06 imaginary upgrades: eligibility, lock, currency","imaginary"],
 ["I68","N08 reality upgrades: eligibility, lock, currency","reality"]
 ])await scenario(browser,id,title,async page=>page.evaluate(kind=>{
 GameIntervals.stop();player.auto.autobuyersOn=false;player.options.offlineProgress=false;
 const ok=(v,m)=>{if(!v)throw Error(m);},same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+": "+JSON.stringify(a)+" != "+JSON.stringify(b));
 const container=document.getElementById("notification-container"),notice=GameUI.notify;
 ok(container instanceof HTMLElement,"actual notification DOM");container.replaceChildren();
 const old={success:notice.success,reality:notice.reality,event:EventHub.dispatch,power:Achievements._power.invalidate,glyph:GameCache.staticGlyphWeights.invalidate,bump:Autobuyer.bigCrunch.bumpAmount,modal:Modal.message.show,timer:window.setTimeout};
 const sentinel=Error("B notice sentinel");
 let trace=[],timers=[],active=null,fault=false,observe=false;const records=[];
 const snap=()=>({normal:[...player.achievementBits],secret:[...player.secretAchievementBits],times:active?player.speedrun.achievementTimes[active.id]??null:null,req:[player.reality.imaginaryUpgReqs,player.reality.upgReqs],bought:[player.reality.imaginaryUpgradeBits,player.reality.upgradeBits],locks:[player.reality.reqLock.imaginary,player.reality.reqLock.reality],funds:[Currency.imaginaryMachines.value.toString(),Currency.realityMachines.value.toString()]});
 const emit=(type,args=[])=>{if(observe)trace.push({type,args,state:snap()});};
 for(const type of ["success","reality"])notice[type]=function(...args){ok(this===notice,"provider receiver");emit(type,args);if(fault)throw sentinel;return old[type].apply(this,args);};
 EventHub.dispatch=function(...args){if(args[0]===GAME_EVENT.ACHIEVEMENT_UNLOCKED)emit("event");if(args[0]===GAME_EVENT.REALITY_UPGRADE_BOUGHT)emit("purchased");return old.event.apply(this,args);};
 Achievements._power.invalidate=function(...args){emit("power");return old.power.apply(this,args);};
 GameCache.staticGlyphWeights.invalidate=function(...args){emit("glyph");return old.glyph.apply(this,args);};
 // Observe actual bump mutation, but suppress modal rendering to keep fixture independent.
 const crunch=Autobuyer.bigCrunch;
 crunch.bumpAmount=function(...args){emit("bump",args);return old.bump.apply(this,args);};
 Modal.message.show=function(...args){emit("modal",[args[0],args[2]]);};
 window.setTimeout=function(fn,delay,...args){if(!observe)return old.timer.call(window,fn,delay,...args);timers.push(Number(delay));return 123;};
 const dom=()=>Array.from(container.children).map(n=>({text:n.textContent,classes:[...n.classList]}));
 const action=(label,obj,fn,{types=[],message=null,throws=false,unlock=false,upgrade=false,lock=true,expectedTime=null}={})=>{
  active=obj;trace=[];timers=[];container.replaceChildren();const before=snap();observe=true;let thrown=false;
  try{fn();}catch(e){if(e!==sentinel)throw e;thrown=true;}finally{observe=false;}
  const after=snap(),d=dom();ok(thrown===throws,label+" exception");
  // Nested logic listeners may invalidate other caches; the root sequence is checked exactly for the target observables.
  const filtered=trace.filter(x=>types.includes(x.type)||["success","reality","event","purchased","bump","modal"].includes(x.type));
  same(filtered.map(x=>x.type),types,label+" ordered effects");const n=trace.filter(x=>["success","reality"].includes(x.type));
  same(n.map(x=>x.args),message===null?[]:[[message]],label+" arguments");
  if(message!==null&&!throws){same(d.map(x=>x.text),[message],label+" real DOM");ok(d[0].classes.includes("o-notification--"+n[0].type),label+" notification category");ok(timers.length>0,label+" timeout");}else same(d,[],label+" empty DOM");
  same(after.bought,before.bought,label+" no purchase");same(after.funds,before.funds,label+" no currency movement");
  if(upgrade){ok(obj.isAvailableForPurchase===unlock,label+" availability");ok(obj.hasPlayerLock===lock,label+" lock");same(after.normal,before.normal,label+" normal bits");same(after.secret,before.secret,label+" secret bits");
   const idx=kind==="imaginary"?0:1,expectedReq=[...before.req],expectedLocks=[...before.locks];if(unlock)expectedReq[idx]|=1<<obj.id;if(!lock)expectedLocks[idx]&=~(1<<obj.id);same(after.req,expectedReq,label+" exact availability bits");same(after.locks,expectedLocks,label+" exact lock bits");if(n.length){same(n[0].state.req,expectedReq,label+" availability before notice");same(n[0].state.locks,before.locks,label+" lock before notice");}
  }else{ok(obj.isUnlocked===unlock,label+" unlocked");same(after.req,before.req,label+" no upgrade writing");same(after.locks,before.locks,label+" no lock writing");
   const field=kind==="secret"?"secret":"normal",bits=[...before[field]],row=Math.floor(obj.id/10)-1;if(unlock)bits[row]|=1<<(obj.id%10-1);same(after[field],bits,label+" exact achievement bits");const other=field==="normal"?"secret":"normal";same(after[other],before[other],label+" other achievement bits");if(n.length)same(n[0].state[field],bits,label+" bit before notice");
   if(expectedTime!==null)ok(after.times===expectedTime,label+" recorded time");
  }
  records.push({label,before,after,trace,dom:d,timers,thrown});
 };
 const ach=(id,secret=false)=>{const x=secret?SecretAchievement(id):Achievement(id);x.lock();return x;};
 try{
 player.speedrun.isActive=false;
 if(kind==="normal"){
  player.speedrun.isActive=true;player.records.realTimePlayed=1234.875;
  const a=ach(152),b=ach(157);delete player.speedrun.achievementTimes[a.id];player.speedrun.achievementTimes[b.id]=99;
  action("auto",a,()=>a.unlock(true),{types:["reality","power","event"],message:"Automatically unlocked: "+a.name,unlock:true,expectedTime:1234});
  action("repeat",a,()=>a.unlock(true),{unlock:true,expectedTime:1234});
  action("manual",b,()=>b.unlock(),{types:["success","power","event"],message:"Achievement: "+b.name,unlock:true,expectedTime:99});
  action("manual repeat",b,()=>b.tryUnlock(),{unlock:true,expectedTime:99});
 }else if(kind==="special"){
  player.realities=0;
  for(const [id,t] of [[85,"bump"],[93,"bump"],[55,"modal"],[148,"glyph"],[166,"glyph"]]){
   const a=ach(id);action("special "+id,a,()=>a.unlock(),{types:[t,"success","power","event"],message:"Achievement: "+a.name,unlock:true});
  }
 }else if(kind==="secret"){
  const a=ach(11,true),b=ach(12,true);
  action("secret",a,()=>a.unlock(),{types:["success","event"],message:"Secret Achievement: "+a.name,unlock:true});
  action("repeat",a,()=>a.unlock(),{unlock:true});
  fault=true;action("secret fault",b,()=>b.unlock(),{types:["success"],message:"Secret Achievement: "+b.name,throws:true,unlock:true});fault=false;
  action("fault retry",b,()=>b.unlock(),{unlock:true});
 }else{
  const im=kind==="imaginary",obj=im?ImaginaryUpgrade(11):RealityUpgrade(6),reqKey=im?"imaginaryUpgReqs":"upgReqs",lockKey=im?"imaginary":"reality";
  // Gate and requirement doubles are explicit: actual unlock method, real player bits, lock setters and real DOM.
  let gate=false,requirement=false,checks=0;
  const gateOwner=im?MachineHandler:PlayerProgress,gateKey=im?"isIMUnlocked":"realityUnlocked",gateDesc=Object.getOwnPropertyDescriptor(gateOwner,gateKey);
  const study=TimeStudy.reality,studyDesc=Object.getOwnPropertyDescriptor(study,"isBought");
  const originalReq=obj.config.checkRequirement;
  const reset=()=>{player.reality[reqKey]&=~(1<<obj.id);player.reality.reqLock[lockKey]|=1<<obj.id;};
  const msg=im?"You've unlocked an Imaginary Upgrade: ":"You've unlocked a Reality Upgrade: ";
  try{
   Object.defineProperty(gateOwner,gateKey,im?{configurable:true,get:()=>gate}:{configurable:true,value:()=>gate});
   if(!im)Object.defineProperty(study,"isBought",{configurable:true,get:()=>false});
   obj.config.checkRequirement=()=>{checks++;return requirement;};ok(obj.config.checkRequirement!==originalReq,"requirement dependency double");
   reset();action("gate false",obj,()=>obj.tryUnlock(),{upgrade:true});ok(checks===0,"gate short circuit");
   gate=true;action("requirement false",obj,()=>obj.tryUnlock(),{upgrade:true});ok(checks===1,"requirement checked");
   requirement=true;action("eligible",obj,()=>obj.tryUnlock(),{types:["reality"],message:msg+obj.name,unlock:true,upgrade:true,lock:false});ok(checks===2,"requirement checked once");
   action("repeat",obj,()=>obj.tryUnlock(),{unlock:true,upgrade:true,lock:false});ok(checks===2,"availability short circuit");
   reset();fault=true;action("notice fault",obj,()=>obj.tryUnlock(),{types:["reality"],message:msg+obj.name,throws:true,unlock:true,upgrade:true});fault=false;
   action("fault retry",obj,()=>obj.tryUnlock(),{unlock:true,upgrade:true});ok(checks===3,"fault retry short circuit");
  }finally{obj.config.checkRequirement=originalReq;if(gateDesc)Object.defineProperty(gateOwner,gateKey,gateDesc);else delete gateOwner[gateKey];if(!im){if(studyDesc)Object.defineProperty(study,"isBought",studyDesc);else delete study.isBought;}}
 }
 return {kind,records};
 }finally{notice.success=old.success;notice.reality=old.reality;EventHub.dispatch=old.event;Achievements._power.invalidate=old.power;GameCache.staticGlyphWeights.invalidate=old.glyph;crunch.bumpAmount=old.bump;Modal.message.show=old.modal;window.setTimeout=old.timer;}
 },kind));
};