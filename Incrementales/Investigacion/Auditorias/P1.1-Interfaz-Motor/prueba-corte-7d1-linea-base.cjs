"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), assert = require("node:assert/strict"), crypto = require("node:crypto");
const root = process.argv[2] || path.resolve(__dirname,"../../..");
const map = JSON.parse(fs.readFileSync(process.argv[3] || path.join(__dirname,"corte-7d1-mapa.json")));
const files = new Map(), hits = new Map(), cases = [];
for (const r of map) {
  if (!files.has(r.p)) {
    const raw = fs.readFileSync(path.join(root,r.p));
    const sha = crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
    assert.equal(sha,r.sha,"source drift: "+r.p);
    files.set(r.p,raw.toString().split("\n"));
  }
  for (const s of r.sites) {
    const lines=files.get(r.p), re=new RegExp("\\b"+r.symbol+"\\b","g"); let i=0;
    lines[s.line-1]=lines[s.line-1].replace(re,()=>{const id=r.id+":"+s.line+":"+(++i);hits.set(id,0);return '(globalThis.__hit('+JSON.stringify(id)+'),'+r.symbol+')';});
    assert.equal(i,s.count,r.id+":"+s.line);
  }
}
assert.equal(hits.size,33);
const src=(file,a,b)=>{const p=[...files.keys()].filter(p=>p.endsWith("/"+file));assert.equal(p.length,1);return files.get(p[0]).slice(a-1,b).join("\n");};
const method=(file,a,b)=>"({"+src(file,a,b)+"})."+src(file,a,a).trim().split("(")[0].replace(/^.* /,"");
const clone=x=>JSON.parse(JSON.stringify(x));
function run(name, code, setup, expected, args=[], self={}) {
  const trace=[], before=new Map(hits), log=(...x)=>trace.push(clone(x));
  const tab=(n)=>({show:(...a)=>log("show",n,...a),isUnlocked:true,isOpen:false});
  const player={challenge:{normal:{current:0},infinity:{current:0},eternity:{current:0,unlocked:0,requirementBits:0}},options:{confirmations:{challenges:false},retryChallenge:false},celestials:{},dilation:{studies:[],upgrades:new Set()},timestudy:{studies:[1]},records:{bestInfinity:{time:10},bestEternity:{time:100},thisEternity:{time:50}},requirementChecks:{reality:{slowestBH:1}},break:false};
  for(const k of ["teresa","effarig","enslaved","v","ra","laitela","pelle"])player.celestials[k]={run:false,collapsed:{rifts:true}};
  const fn=(n)=>(...a)=>log(n,...a);
  const Tab={dimensions:{antimatter:tab("am"),infinity:tab("id"),time:tab("td")},challenges:{isUnlocked:true,normal:tab("nc"),eternity:tab("ec")},eternity:{dilation:tab("dilation"),studies:tab("studies")},reality:{glyphs:tab("glyphs")},infinity:{upgrades:tab("upgrades")},celestials:{}};
  const env={player,Tab,GameEnd:{creditsEverClosed:false,endState:0},END_STATE_MARKERS:{CREDITS_START:100},ModalPresentation:{show:fn("modal")},EventHub:{dispatch:fn("event"),logic:{on:(e,cb)=>{log("subscribe",e);cb();}}},GAME_EVENT:new Proxy({}, {get:(_,k)=>k}),PlayerProgress:{eternityUnlocked:()=>false,realityUnlocked:()=>true},Enslaved:{get isRunning(){return player.celestials.enslaved.run;}},EnslavedProgress:{ec6:{giveProgress:fn("ec6")},challengeCombo:{hasProgress:false,giveProgress:fn("combo")}},EternityChallenge:Object.assign(()=>({isRunning:false}),{isRunning:false}),bigCrunchReset:fn("crunch"),Achievement:()=>({unlock:fn("achievement")}),Player:{canEternity:false,isInAntimatterChallenge:false},Ra:{unlocks:{unlockDilationStartingTP:{canBeApplied:false}}},Perk:{autounlockDilation1:{canBeApplied:false},autounlockDilation2:{canBeApplied:false},autounlockReality:{isBought:false},startTP:{effectOrDefault:()=>0}},Pelle:{isDoomed:true,resetResourcesForDilation:fn("resetDilation")},Currency:{timeTheorems:{subtract:fn("subtract")},eternityPoints:{add:fn("ep")},eternities:{eq:()=>true,add:x=>log("eternities",x.n)}},gainedEternityPoints:()=>5,gainedEternities:()=>({n:1,lte:x=>1<=x}),getGameSpeedupFactor:()=>1,startEternityChallenge:fn("startEC"),TimeStudy:Object.assign(()=>{}, {boughtNormalTS:()=>[{refund:fn("refund")}],eternityChallenge:Object.assign(id=>id,{current:()=>({refund:fn("refundEC")})})}),GameCache:{timeStudies:{invalidate:fn("invalidateTS")},currentStudyTree:{invalidate:fn("invalidateTree")}},TimeStudyTree:{commitToGameState:fn("commitTree")},ui:{lastClickTime:0},TabNotificationPresentation:{trigger:fn("notify")},VisualNotificationPresentation:{strike:fn("strike")},AutomatorData:{recalculateErrors:fn("recalc")},clearCelestialRuns:fn("clear"),recalculateAllGlyphs:fn("glyphRecalc"),RealityUpgrade:()=>({isBought:false}),applyRUPG10:fn("ru10"),handleChallengeCompletion:fn("complete"),__hit:id=>hits.set(id,hits.get(id)+1)};
  for(const [k,owner,q] of [["v","V","initial"],["effarig","Effarig","initial"],["enslaved","Enslaved","initial"],["laitela","Laitela","unlock"],["ra","Ra","unlock"],["teresa","Teresa","initial"],["pelle","Pelle","initial"]]){
    Tab.celestials[k]=tab(k); env[owner]??={}; env[owner].quotes={[q]:{show:fn("quote:"+k)}};
  }
  setup?.(env,self,log);
  const context=vm.createContext(env); context.__self=self; context.__args=args;
  const result=vm.runInContext(code,context);
  const got={trace,result:result===undefined?null:clone(result)};
  if(typeof expected==="function")expected(got,env,self);else assert.deepEqual(got,expected,name);
  cases.push({name,trace,result:got.result,sites:[...hits].filter(([k,v])=>v>before.get(k)).map(([k])=>k)});
}
const go=(name,file,a,b,setup,trace,result=null,args=[],self={})=>run(name,method(file,a,b)+".apply(__self,__args)",setup,{trace,result},args,self);
const block=(name,file,a,b,setup,trace)=>run(name,"(function(){"+src(file,a,b)+"})()",setup,{trace,result:null});
const check=(name,file,a,b,setup,proof,args=[],self={})=>run(name,method(file,a,b)+".apply(__self,__args)",setup,proof,args,self);
const N="normal-challenges.js", I="infinity-challenges.js", E="eternity-challenge.js", D="dilation-time-study.js";
go("NC solicitud bloqueada",N,74,82,e=>e.Tab.challenges.isUnlocked=false,[],null,[],{id:2});
go("NC solicitud créditos",N,74,82,e=>e.GameEnd.creditsEverClosed=true,[],null,[],{id:2});
go("NC solicitud confirmación",N,74,82,e=>e.player.options.confirmations.challenges=true,[["modal","startNormalChallenge",2]],null,[],{id:2});
go("NC solicitud directa",N,74,82,(e,s,l)=>s.start=()=>l("start"),[["start"]],null,[],{id:2});
go("NC inicio bloqueado",N,84,96,e=>e.Tab.challenges.isUnlocked=false,[],null,[],{id:2});
check("NC inicio permitido y orden",N,84,96,null,(g,e)=>{assert.deepEqual(g.trace,[["crunch",true,true],["show","am"]]);assert.equal(e.player.challenge.normal.current,2);assert.equal(e.player.challenge.infinity.current,0);},[],{id:2});
go("NC inicio en Enslaved",N,84,96,e=>e.player.celestials.enslaved.run=true,[["crunch",true,true]],null,[],{id:2});
for(const en of [false,true]){
  for(const [f,a,b] of [[N,134,138],[I,101,105]])check(f+" salida enslaved="+en,f,a,b,e=>{e.player.celestials.enslaved.run=en;e.player.challenge.normal.current=2;e.player.challenge.infinity.current=1;},(g,e)=>{assert.deepEqual(g.trace,[["crunch",true,false],...(en?[]:[["show","am"]])]);assert.equal(e.player.challenge[f===N?"normal":"infinity"].current,0);});
  check("IC inicio enslaved="+en,I,53,62,e=>e.player.celestials.enslaved.run=en,(g,e)=>{assert.deepEqual(g.trace,[["crunch",true,true],...(en?[]:[["show","am"]])]);assert.equal(e.player.challenge.infinity.current,1);assert.equal(e.player.break,true);},[],{id:1,isUnlocked:true});
}
for(const mode of ["locked","running","credits","confirm","direct","individualLocked"]){
 go("EC solicitar "+mode,E,185,193,(e,s,l)=>{e.Tab.challenges.eternity.isUnlocked=mode!=="locked";s.isRunning=mode==="running";e.GameEnd.creditsEverClosed=mode==="credits";e.player.options.confirmations.challenges=mode==="confirm"||mode==="individualLocked";s.isUnlocked=mode!=="individualLocked";s.start=()=>l("start");},mode==="confirm"?[["modal","startEternityChallenge",6]]:mode==="direct"?[["start"]]:[],null,[],{id:6});
}
for(const [en,auto,combo] of [[true,false,true],[true,true,true],[true,false,false],[false,false,true]])check("EC inicio "+[en,auto,combo],E,195,224,e=>{e.player.celestials.enslaved.run=en;e.EnslavedProgress.challengeCombo.hasProgress=combo;},(g,e)=>{assert.deepEqual(g.trace,[...(en?[["ec6"]]:[]),...(en&&!auto&&combo?[["show","nc"]]:[]),["startEC"]]);assert.equal(e.player.challenge.eternity.current,6);assert.equal(g.result,true);},[auto],{id:6,isUnlocked:true,completions:5});
for(const [tier,et,can] of [[1,false,true],[1,true,true],[2,false,true],[1,false,false]])check("ID desbloqueo "+[tier,et,can],"infinity-dimension.js",244,253,e=>e.PlayerProgress.eternityUnlocked=()=>et,(g,e,s)=>{assert.deepEqual(g.trace,can?[["event","INFINITY_DIMENSION_UNLOCKED",tier],...(tier===1&&!et?[["show","id"]]:[])]:[]);assert.equal(s.isUnlocked,can);assert.equal(g.result,can);},[],{tier,canUnlock:can,isUnlocked:false});
for(const [id,quiet,perk] of [[1,false,false],[1,true,false],[6,false,false],[6,false,true],[2,false,false]])check("estudio dilation "+[id,quiet,perk],D,32,66,e=>e.Perk.autounlockReality.isBought=perk,(g,e)=>{assert.deepEqual(g.trace,[...(id===1?(quiet?[]:[["show","dilation"]]).concat([["notify","dilationAfterUnlock"]]):id===6&&!perk?[["show","glyphs"]]:[]),["subtract",7]]);assert.deepEqual(e.player.dilation.studies,[id]);assert.equal(g.result,true);},[quiet],{id,cost:7,canBeBought:true,isBought:false});
for(const auto of [false,true]){
 check("EC estudio auto="+auto,"ec-time-study.js",14,44,null,(g,e)=>{assert.deepEqual(g.trace,[...(!auto?[["show","ec"]]:[]),["subtract",5],["commitTree",[2]]]);assert.equal(e.player.challenge.eternity.unlocked,2);assert.equal(e.player.challenge.eternity.requirementBits,4);},[auto],{id:2,cost:5,isBought:false,canBeBought:true});
 run("respec auto="+auto,"(function(){"+src("time-studies.js",140,156).replace("export function ","function ")+";respecTimeStudies("+auto+");})()",null,(g,e)=>{assert.deepEqual(g.trace,[["refund"],["invalidateTS"],["refundEC"],...(!auto?[["show","studies"]]:[]),["invalidateTree"]]);assert.equal(e.player.challenge.eternity.unlocked,0);});
}
for(const [file,line,key] of [["V.js",247,"v"],["effarig.js",145,"effarig"],["enslaved.js",353,"enslaved"],["laitela.js",129,"laitela"],["ra.js",449,"ra"],["teresa.js",164,"teresa"]])for(const open of [false,true])block("cita "+key+" abierta="+open,file,line,line+2,e=>e.Tab.celestials[key].isOpen=open,[["subscribe","TAB_CHANGED"],...(open?[["quote:"+key]]:[])]);
check("Effarig inicia","effarig.js",20,25,null,(g,e)=>{assert.deepEqual(g.trace,[["clear"],["glyphRecalc"],["show","glyphs",false]]);assert.equal(e.player.celestials.effarig.run,true);});
for(const id of [1,5])check("Pelle strike "+id,"strikes.js",40,48,null,(g,e)=>{assert.deepEqual(g.trace,[["strike","You encountered a Pelle Strike: test"],...(id===5?[["resetDilation"]]:[]),["show","pelle"],["event","PELLE_STRIKE_UNLOCKED"]]);assert.equal(e.player.celestials.pelle.collapsed.rifts,false);},[],{id,requirement:"test"});
for(const [first,early,ch,retry] of [[true,false,false,false],[false,true,false,false],[false,false,true,false],[false,false,true,true],[false,false,false,false]])run("crunch "+[first,early,ch,retry],"(function(){"+src("big-crunch.js",110,120)+";bigCrunchTabChange("+first+");})()",e=>{e.player.records.bestInfinity.time=early?60001:60000;e.Player.isInAntimatterChallenge=ch;e.player.options.retryChallenge=retry;},{trace:[["complete"],...(first?[["show","upgrades"]]:early||ch&&!retry?[["show","am"]]:[])],result:null});
for(const [old,n] of [[0,1],[0,10],[0,11],[1,1]])block("eternity recompensas (segmento) "+[old,n],"eternity.js",8,17,e=>{e.Currency.eternities.eq=x=>old===x;e.gainedEternities=()=>({n,lte:x=>n<=x});},[["ep",5],...(old===0&&n<=10?[["show","td"]]:[]),["eternities",n]]);
for(const bought of [true,false])block("reality upgrade 10 (segmento) "+bought,"reality.js",735,736,e=>e.RealityUpgrade=()=>({isBought:bought}),bought?[["ru10"]]:[["show","am"]]);
for(const [running,hidden,sub] of [[false,true,true],[true,true,false],[true,false,true],[true,false,false]])run("limpiar celestiales "+[running,hidden,sub],"(function(){"+src("reality.js",813,840).replace("export function ","function ")+";return clearCelestialRuns();})()",(e,s,l)=>{e.player.celestials.enslaved.run=running;e.Tabs={current:{get isHidden(){assert.equal(e.player.celestials.enslaved.run,false);l("tabHidden");return hidden;},_currentSubtab:{get isHidden(){assert.equal(e.player.celestials.enslaved.run,false);l("subHidden");return sub;}}}};},(g,e)=>{assert.deepEqual(g.trace,running?[["tabHidden"],...(!hidden?[["subHidden"]]:[]),...(hidden||sub?[["show","enslaved"]]:[]),["recalc"]]:[]);assert.equal(g.result.enslaved,running);assert.equal(e.player.celestials.enslaved.run,false);});
for(const mode of ["credits","none","tab","fallback","sub"])run("bucle fallback (segmento) "+mode,"(function(){"+src("game.js",631,641)+"})()",(e,s,l)=>{e.GameEnd.endState=mode==="credits"?100:0;
 const normal={isPermanentlyHidden:mode==="sub",isOpen:true}, good={isPermanentlyHidden:false,isOpen:true,show:v=>{l("show","dimension",v);e.Tabs.current={isPermanentlyHidden:false,subtabs:[{isOpen:true,isPermanentlyHidden:false}]};}};
 const current={id:2,isPermanentlyHidden:mode==="tab"||mode==="fallback",subtabs:[normal]}, other={id:3,isPermanentlyHidden:mode!=="tab",show:v=>{l("show","other",v);e.Tabs.current={isPermanentlyHidden:false,subtabs:[{isOpen:true,isPermanentlyHidden:false}]};}}, shop={id:10,isPermanentlyHidden:false};
 e.Tabs={current,all:[current,other,shop]};e.Tab.dimensions.subtabs=[{isPermanentlyHidden:true},good];
},(g,e)=>{assert.deepEqual(g.trace,mode==="tab"?[["show","other",true]]:mode==="sub"||mode==="fallback"?[["show","dimension",true]]:[]);assert.equal(e.Tabs.all[0].id,mode==="tab"||mode==="fallback"?10:2);assert.equal(e.Tab.dimensions.subtabs[0].isPermanentlyHidden,true);});
assert.deepEqual([...hits].filter(([,n])=>!n),[]);
const report={baseline:"87a05d102ad4f5bc95ffb7e5796fb7164a29e257",scope:"consumer source slices, isolated dependencies; not browser integration",references:hits.size,covered:[...hits].filter(([,v])=>v>0).length,cases:cases.length,hits:Object.fromEntries(hits),scenarios:cases};
console.log(JSON.stringify(report,null,2));
