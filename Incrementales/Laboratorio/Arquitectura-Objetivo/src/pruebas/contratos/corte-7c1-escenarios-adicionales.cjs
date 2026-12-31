"use strict";
module.exports=({fixture,scenario,read,operation,clean,assert,vm,P,R,D})=>{
 const C="src/sistemas/progresion/niveles/core/celestials/",G=P+"glyphs/glyph-core.js",E=D+"eternity-challenge.js";
 function method(f,p,name,obj,args=[]){
  const s=read(p),a=s.indexOf("\n  "+name+"("),b=s.indexOf("\n  }",a+1);assert.ok(a>=0&&b>a,p+":"+name);
  vm.runInContext("this.__method={"+s.slice(a,b+4)+"}["+JSON.stringify(name)+"]",f.c,{filename:p});
  return f.c.__method.apply(obj,args);
 }
 function func(f,p,name,args=[]){
  const s=read(p),a=s.indexOf("function "+name+"("),b=s.indexOf("\n}",a);assert.ok(a>=0&&b>a,p+":"+name);
  vm.runInContext(s.slice(a,b+2)+"\nthis.__op="+name,f.c,{filename:p});return f.c.__op(...args);
 }
 const fmt=(f,trace)=>{for(const k of ["format","formatInt","formatX","quantify","quantifyInt"])f.c[k]=(...a)=>{trace.push([k,...a]);return "["+k+":"+a.join(",")+"]";};};
 const result=(f,t,extra={})=>({modal:f.snap(),trace:t,events:f.log,...extra});
 for(const [label,type,active,slot,level,lock,confirm,expected] of [
 ["empty duplicate","effarig",[{type:"effarig"},null],1,10,false,true,"MessageModal"],
 ["occupied duplicate","effarig",[{type:"effarig"},{type:"power"}],1,10,false,true,"MessageModal"],
 ["replace confirm","power",[{type:"time"}],0,10,false,true,"ReplaceGlyphModal"],
 ["replace direct","power",[{type:"time"}],0,10,false,false,null],
 ["low level lock","power",[null],0,2,true,true,null]
 ])scenario("glyph:equip "+label,()=>{
  const f=fixture(),t=[],glyph={type,level,idx:7};fmt(f,t);vm.runInContext("String.prototype.capitalize=function(){return this[0].toUpperCase()+this.slice(1)}",f.c);
  Object.assign(f.c,{Pelle:{isDisabled:()=>false,isDoomed:false},GameEnd:{creditsEverClosed:false},RealityUpgrade:id=>({isLockingMechanics:id===9&&lock,tryShowWarningModal:x=>t.push(["warning",x])}),ImaginaryUpgrade:()=>({isLockingMechanics:false}),player:{options:{confirmations:{glyphReplace:confirm}},reality:{glyphs:{active:[]}}}});
  const o={active,activeWithoutCompanion:[],validate:()=>{},findByInventoryIndex:()=>glyph,swapIntoActive:(g,s)=>t.push(["swap",g.idx,s]),removeVisualFlag:(k,g)=>t.push(["flag",k,g.idx])};
  method(f,G,"equip",o,[glyph,slot]);assert.equal(f.snap().current,expected);if(label==="replace confirm")assert.deepEqual(clean(f.M.glyphReplace.props),{targetSlot:0,inventoryIndex:7});if(label==="low level lock")assert.equal(t[0][0],"formatInt");return result(f,t);
 });
 for(const [count,time,protectedSlot,other] of [[1,3000,true,true],[2,5000,false,false],[1,2999,false,true],[0,5000,false,false]])scenario("glyph:unequip "+[count,time,protectedSlot,other].join("/"),()=>{
  const f=fixture(),t=[],timers=[];fmt(f,t);const active=Array.from({length:count},(_,idx)=>({idx}));
  Object.assign(f.c,{player:{options:{respecIntoProtected:protectedSlot},reality:{glyphs:{active:[...active]}},records:{recentRealities:[[0,time]]}},setTimeout:(fn,ms)=>timers.push({fn,ms})});
  const o={active,findFreeIndex:region=>region!==protectedSlot&&other?3:-1,updateRealityGlyphEffects:()=>t.push("effects"),updateMaxGlyphCount:()=>t.push("count")};
  const returned=method(f,G,"unequipAll",o);assert.equal(returned,count===0);assert.equal(timers.length,count&&time>=3000?1:0);for(const x of timers){assert.equal(x.ms,50);x.fn();}return result(f,t,{returned,timers:timers.map(x=>x.ms)});
 });
 for(const [space,count] of [[0,0],[1,5],[1,4]])scenario("glyph:cursed "+space+"/"+count,()=>{
  const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{GameCache:{glyphInventorySpace:{value:space}},VisualNotificationPresentation:{error:x=>t.push(["toast",x])},GlyphGenerator:{cursedGlyph:()=>({type:"cursed"})}});
  method(f,G,"giveCursedGlyph",{allGlyphs:Array(count).fill({type:"cursed"}),addToInventory:g=>t.push(["add",g])});assert.equal(f.snap().current,space?null:"MessageModal");assert.equal(t.some(x=>x[0]==="add"),space>0&&count<5);return result(f,t);
 });
 for(const ok of [false,true])scenario("glyph:respec "+ok,()=>{const f=fixture(),t=[];f.c.Glyphs={unequipAll:()=>ok};f.c.player={reality:{respec:true}};func(f,G,"respecGlyphs");assert.equal(f.c.player.reality.respec,false);assert.equal(f.snap().current,ok?null:"MessageModal");return result(f,t);});
 for(const [unequip,space] of [[false,10],[true,4]])scenario("glyph:pelle failure "+unequip,()=>{const f=fixture(),t=[];fmt(f,t);f.M.glyphDelete.show({idx:1});f.c.Glyphs={harshAutoClean:()=>t.push("clean"),unequipAll:()=>unequip,freeInventorySpace:space};method(f,C+"pelle/pelle.js","initializeRun",{isDoomed:false});assert.equal(f.snap().current,"MessageModal");assert.equal(f.snap().queue.length,1);assert.equal(f.M.message.currPriority,0);return result(f,t);});
 for(const n of [0,1,3])scenario("glyph:music "+n,()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{Pelle:{isDoomed:false},GameCache:{glyphInventorySpace:{value:n}},Glyphs:{addToInventory:()=>t.push("add")},GlyphGenerator:{musicGlyph:()=>({})},VisualNotificationPresentation:{success:x=>t.push(["toast",x])}});method(f,C+"teresa.js","onPurchased",{id:5});assert.equal(t.filter(x=>x==="add").length,n);return result(f,t);});
 for(const [kind,p] of [["normal",D+"normal-challenges.js"],["infinity",D+"infinity-challenges.js"],["eternity",E]])for(const [confirm,unlocked,closed] of [[true,true,false],[false,true,false],[true,false,false],[true,true,true]])scenario("challenge:"+kind+"/"+[confirm,unlocked,closed].join("/"),()=>{
  const f=fixture(),t=[];Object.assign(f.c,{Tab:{challenges:{isUnlocked:unlocked,eternity:{isUnlocked:unlocked}}},GameEnd:{creditsEverClosed:closed},player:{options:{confirmations:{challenges:confirm}}}});
  method(f,p,"requestStart",{id:4,isUnlocked:unlocked,isRunning:false,start:()=>t.push("start")});assert.equal(t.length,!confirm&&unlocked&&!closed?1:0);assert.equal(f.snap().current,confirm&&unlocked&&!closed?kind[0].toUpperCase()+kind.slice(1)+"ChallengeStartModal":null);return result(f,t);
 });
 for(const id of [4,12])for(const auto of [false,true])scenario("challenge:failure "+id+"/"+auto,()=>{
  const f=fixture(),t=[];fmt(f,t);method(f,E,"fail",{id,exit:v=>t.push(["exit",v]),config:{restriction:n=>n+8},completions:2},[auto]);assert.equal(f.snap().current,"MessageModal");assert.deepEqual(t[0],["exit",false]);assert.deepEqual(f.log,["CHALLENGE_FAILED"]);return result(f,t);
 });
 for(const [p,imaginary] of [[D+"imaginary-upgrades.js",true],[D+"reality-upgrades.js",false]])for(const [possible,available] of [[true,false],[false,false],[true,true]])scenario("lock:"+imaginary+"/"+possible+"/"+available,()=>{
  const f=fixture(),t=[],o={isPossible:possible,isAvailableForPurchase:available};method(f,p,"tryShowWarningModal",o,["probe"]);assert.equal(f.snap().current,possible&&!available?"UpgradeMechanicLockModal":null);if(possible&&!available){assert.equal(f.M.upgradeLock.props.upgrade,o);assert.equal(f.M.upgradeLock.props.isImaginary,imaginary);}return result(f,t);
 });
 for(const [matter,crunch] of [[9,false],[9,true],[2,false]])scenario("challenge:NC11 "+matter+"/"+crunch,()=>{
  const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{NormalChallenge:id=>({isRunning:id===11}),InfinityChallenge:()=>({isRunning:false}),AntimatterDimension:()=>({amount:{neq:()=>false}}),Currency:{matter:{value:matter,gt:x=>matter>x},antimatter:{value:5}},Player:{canCrunch:crunch},softReset:(...a)=>{t.push(["reset",...a]);f.c.Currency.matter.value=0;f.c.Currency.antimatter.value=0;}});func(f,D+"normal-challenges.js","updateNormalAndInfinityChallenges",[1]);assert.equal(f.snap().current,matter>5&&!crunch?"MessageModal":null);if(matter>5&&!crunch)assert.deepEqual(t,[["reset",0,true,true],["format",5,2,2],["format",matter,2,2]]);return result(f,t);
 });
 for(const unlocked of [false,true])scenario("study:first reality "+unlocked,()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{PlayerProgress:{realityUnlocked:()=>unlocked},Perk:{autounlockReality:{isBought:true}},player:{dilation:{studies:[]}},Currency:{timeTheorems:{subtract:x=>t.push(["subtract",x])}}});const returned=method(f,D+"time-studies/dilation-time-study.js","purchase",{id:6,isBought:false,canBeBought:true,cost:10});assert.equal(returned,true);assert.equal(f.snap().current,unlocked?null:"MessageModal");return result(f,t,{studies:f.c.player.dilation.studies});});
 for(const [reality,td,auto] of [[false,false,false],[false,false,true],[false,true,false],[true,false,false]])scenario("study:TT "+[reality,td,auto].join("/"),()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{PlayerProgress:{realityUnlocked:()=>reality},TimeDimension:()=>({bought:td})});const returned=method(f,D+"time-theorems.js","checkForBuying",{},[auto]);assert.equal(returned,reality||td);assert.equal(f.snap().current,!returned&&!auto?"MessageModal":null);return result(f,t,{returned});});
 for(const [prior,time,improved] of [[3600,20,true],[3600,40,true],[100,20,true],[100,40,true],[100,200,false]])scenario("report:laitela "+[prior,time,improved].join("/"),()=>{
  const f=fixture(),t=[],info={entropy:1,fastestCompletion:prior,difficultyTier:1};fmt(f,t);let cleared=false;Object.assign(f.c,{player:{celestials:{laitela:info},records:{bestReality:{}}},Laitela:{isRunning:true,entropyGainPerSecond:1,get realityReward(){return cleared&&improved?2:1;},maxAllowedDimension:5,quotes:{all:[]},isFullyDestabilized:false},Time:{thisRealityRealTime:{totalSeconds:time,toStringShort:()=>String(time)}},TimeSpan:{fromSeconds:v=>({toStringShort:()=>String(v)})},clearCelestialRuns:()=>{cleared=true;t.push("clear");},Glyphs:{copyForRecords:x=>x,active:[]}});
  const s=read("src/motor/simulacion/game.js");const a=s.indexOf("function laitelaRealityTick("),b=s.indexOf("\n}\n",s.indexOf("function laitelaBeatText("));vm.runInContext(s.slice(a,b+2)+"\nthis.tick=laitelaRealityTick",f.c);f.c.tick(1);assert.equal(info.entropy,-1);assert.equal(f.snap().current,"MessageModal");return result(f,t,{info});
 });
 for(const [id,unlocked] of [[55,false],[55,true],[56,false]])scenario("report:achievement "+id+"/"+unlocked,()=>{const f=fixture(),t=[];Object.assign(f.c,{player:{achievementBits:[0],speedrun:{isActive:false}},PlayerProgress:{realityUnlocked:()=>unlocked},VisualNotificationPresentation:{success:x=>t.push(x)},SteamRuntime:{activateAchievement:x=>t.push(x)},Achievements:{_power:{invalidate:()=>{}}}});method(f,D+"achievements/normal-achievement.js","unlock",{id,row:1,_bitmask:4,isUnlocked:false,name:"probe"},[false]);assert.equal(f.c.player.achievementBits[0],4);assert.equal(f.snap().current,id===55&&!unlocked?"MessageModal":null);return result(f,t);});
 for(const n of [0,1,3])scenario("report:singularity "+n,()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{SingularityMilestones:{unnotifiedMilestones:Array(n),lastNotified:1},Currency:{singularities:{value:9}},VisualNotificationPresentation:{blackHole:x=>t.push(x)}});f.c.EventHub.logic={on:(_e,fn)=>fn()};const s=read(C+"laitela/singularity.js"),a=s.indexOf("EventHub.logic.on(GAME_EVENT.SINGULARITY_RESET_AFTER");vm.runInContext(s.slice(a),f.c);assert.equal(f.c.SingularityMilestones.lastNotified,n?9:1);return result(f,t);});
 for(const already of [false,true])scenario("report:enslaved "+already,()=>{const f=fixture(),t=[];fmt(f,t);f.c.EnslavedProgress={feelEternity:{giveProgress:()=>t.push("progress")}};const o={feltEternity:already};method(f,C+"enslaved.js","feelEternity",o);assert.equal(o.feltEternity,true);assert.equal(t.includes("progress"),!already);return result(f,t);});
 scenario("report:V tiers",()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{player:{celestials:{v:{runRecords:[0],runGlyphs:[]}}},Decimal:{gte:(a,b)=>a>=b},Glyphs:{copyForRecords:x=>x,active:[]},V:{isFlipped:true,updateTotalRunUnlocks:()=>t.push("update"),quotes:{all:[]}},VisualNotificationPresentation:{success:x=>t.push(x)}});const o={id:0,completions:0,config:{currentValue:()=>5,condition:()=>true,values:[1,2],name:"probe"},get conditionValue(){return this.config.values[this.completions]}};method(f,C+"V.js","tryComplete",o);assert.equal(o.completions,2);return result(f,t);});
 for(const increased of [false,true])scenario("report:Teresa multiplier "+increased,()=>{const f=fixture(),t=[];fmt(f,t);Object.assign(f.c,{Teresa:{isRunning:true,runRewardMultiplier:1,rewardMultiplier:()=>increased?2:1,quotes:{completeReality:{show:()=>t.push("quote")}}},player:{antimatter:8,celestials:{teresa:{bestRunAM:9}}},Currency:{antimatter:{gt:()=>false}}});const s=read(R+"reality.js"),a=s.indexOf("  if (Teresa.isRunning) {",s.indexOf("Currency.realities.add(realityAndPPMultiplier)")),b=s.indexOf("\n  }",a);assert.ok(a>=0&&b>a);vm.runInContext(s.slice(a,b+4),f.c);assert.equal(f.snap().current,"MessageModal");return result(f,t);});
};
