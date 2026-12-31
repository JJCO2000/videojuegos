"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=process.env.P11N_ROOT||path.resolve(__dirname,"../../..");
const behaviorOnly=process.argv.includes("--compare-behavior");
const install=c=>{if(behaviorOnly){run(c,"src/motor/comandos/core/presentation-ports.js");run(c,"src/interfaz/proyecciones/core/presentation-adapters.js");}};
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const strip=s=>s.replace(/^import .*;$/gm,m=>" ".repeat(m.length)).replace(/^export /gm,"       ");
const run=(c,p,s=read(p))=>vm.runInContext(strip(s),c,{filename:p});
const segment=(c,p,start,end,wrap=x=>x)=>{
 const s=read(p),a=s.indexOf(start),b=s.indexOf(end,a+start.length);
 assert(a>=0&&b>a,p+":"+start);
 return run(c,p,"\n".repeat(s.slice(0,a).split("\n").length-1)+wrap(s.slice(a,b)));
};
const U="src/interfaz/proyecciones/core/", P="src/sistemas/progresion/", A="src/sistemas/automatizacion/", AB=A+"ejecucion/core/autobuyers/", AU=A+"ejecucion/core/automator/", C=AU+"automator-commands.js", T=A+"politicas/core/automator/script-templates.js";
const clean=v=>JSON.parse(JSON.stringify(v,(k,x)=>x===undefined?{undefined:true}:typeof x==="number"&&!Number.isFinite(x)?String(x):x instanceof Set?[...x]:x));
const records=[],hits={},sites={};
function hit(symbol,trace,extra){
 const stack=new Error().stack.split("\n").slice(2);
 const caller=stack.find(l=>/src\/(interfaz|motor|sistemas)\//.test(l)&&(!behaviorOnly||!l.includes("presentation-ports.js")&&!l.includes("presentation-adapters.js")));
 if(caller&&/src\/(motor|sistemas)\//.test(caller)){const m=caller.match(/(src\/[^(): ]+\.js):(\d+):(\d+)/);if(m){const key=m[1]+":"+m[2]+":"+symbol;hits[key]=(hits[key]||0)+1; const site=key+":"+m[3];sites[site]=(sites[site]||0)+1;}}
 trace.push([symbol,...extra]);
}
function record(name,c,trace,snapshot,action,faultExpected){
 const before=clean(snapshot());let result,error=null;
 try{result=action();}catch(e){error=e.message;if(!faultExpected||error!=="sentinel:"+faultExpected)throw e;}
 if(faultExpected)assert.equal(error,"sentinel:"+faultExpected);
 const out={name,before,after:clean(snapshot()),trace:clean(trace),result:clean(result),error};
 records.push(out);return out;
}
function tabFixture(opts={}){
 const trace=[],listeners={};
 const c=vm.createContext({
  player:{break:opts.broken||false,triggeredTabNotificationBits:opts.bits??(1<<16),tabNotifications:new Set(["realityglyphs"]),options:{hiddenTabBits:65535,hiddenSubtabBits:Array(20).fill(65535),lastOpenSubtab:Array(20).fill(0),retryChallenge:!!opts.retry,automaticTabSwitching:true},challenge:{normal:{completedBits:0,current:5},infinity:{current:2}},dilation:{upgrades:new Set(),studies:[]},reality:{glyphs:{sac:{a:0}}}},
  PlayerProgress:{realityUnlocked:()=>!!opts.reality,eternityUnlocked:()=>!!opts.eternity,infinityUnlocked:()=>false},
  Autobuyer:{bigCrunch:{hasMaxedInterval:opts.maxed!==false}},Pelle:{isDoomed:!!opts.doomed,hasGalaxyGenerator:false},
  InfinityChallenge:{isRunning:!!opts.inIC,current:{isCompleted:!!opts.completed}},
  EternityMilestone:{keepAutobuyers:{isReached:!!opts.keep},autoIC:{isReached:!!opts.autoIC}},
  PelleUpgrade:{keepAutobuyers:{canBeApplied:!!opts.pelleKeep}},AUTOBUYER_MODE:{BUY_SINGLE:0},DC:{D1:1},
  EventHub:{logic:{on:(e,f)=>{(listeners[e]??=[]).push(f);}},dispatch:(...a)=>{trace.push(["event",...a.map(x=>typeof x==="object"?x.key:x)]);}},
  EventPresentation:{requestUpdate:()=>trace.push(["update"])},
  VisualNotificationPresentation:{infinity:(...a)=>{trace.push(["infinity",...a]);if(opts.fault==="toast")throw Error("sentinel:toast");}},
  Achievement:id=>({tryUnlock:()=>trace.push(["achievement",id])}),
  Autobuyers:{all:[{data:{interval:10},maxIntervalForFree:()=>trace.push(["maxInterval"])}]},
  DarkMatterDimension:id=>({set amount(v){trace.push(["darkMatter",id,v]);}}),
  Laitela:{quotes:{thirdDMD:{show:()=>trace.push(["quote3"])},finalRowIM:{show:()=>trace.push(["quote21"])}}},
  ImaginaryUpgrade:()=>({effectValue:21}),
  GameCache:{cheapestAntimatterAutobuyer:{invalidate:()=>trace.push(["invalidate"])}},
  Perk:{autounlockDilation1:{canBeApplied:!!opts.perk},autounlockDilation2:{canBeApplied:false},startTP:{effectOrDefault:()=>7}},
  Ra:{unlocks:{unlockDilationStartingTP:{canBeApplied:false}}},
  Currency:{tachyonParticles:{bumpTo:v=>trace.push(["tp",v])},timeTheorems:{subtract:v=>trace.push(["cost",v])}},
  isInCelestialReality:()=>false,GameEnd:{endState:0,creditsClosed:false},Enslaved:{isRunning:false},Quote:{isOpen:false},
  Modal:{hideAll:()=>trace.push(["hideAll"])},
  ui:{view:{tab:opts.current?.[0]||"dimensions",subtab:opts.current?.[1]||"antimatter",initialized:true}},
  Base:class{reset(){trace.push(["superReset"]);}upgradeInterval(free){trace.push(["superInterval",free]);if(opts.fault==="super")throw Error("sentinel:super");}},
  mapGameDataToObject:(m,fn)=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,fn(v)]))
 });
 run(c,"src/datos/generales/core/game-events.js");
 run(c,U+"secret-formula/tab-notifications.js");
 run(c,U+"secret-formula/tabs.js");
 segment(c,U+"tabs.js","class SubtabState","export const Tab =",x=>x+"\nthis.TS=TabState;");
 // Use real tab and subtab classes, with actual ids and keys. Limit the synthetic fixture's open tab
 // to unlocked dimensions or the target; bypass unrelated unlock rules only for manual open test.
 vm.runInContext("this.GameDatabase={tabNotifications};this.Tabs={all:tabs.map(t=>new TS(t)),get current(){return this.all.find(t=>t.key===ui.view.tab)}};this.Tab=Object.fromEntries(Tabs.all.map(t=>[t.key,t]));for(const t of Tabs.all){if(t.key===ui.view.tab)t._currentSubtab=t.subtabs.find(s=>s.key===ui.view.subtab)||t._currentSubtab;}",c);
 run(c,U+"tab-notifications.js",read(U+"tab-notifications.js")+"\nthis.notifs=TabNotification;");
 // Expose global property for call sites and track exact source line + state transition.
 c.TabNotification=c.notifs;
 c.GameUI={update:c.EventPresentation.requestUpdate,notify:{infinity:c.VisualNotificationPresentation.infinity}};
 install(c);
 const snap=()=>({bits:c.player.triggeredTabNotificationBits,notices:[...c.player.tabNotifications],hidden:c.player.options.hiddenTabBits,subHidden:c.player.options.hiddenSubtabBits,broken:c.player.break,challenge:c.player.challenge,dilation:c.player.dilation,ui:c.ui.view,data:c.data});
 for(const [key,n] of Object.entries(c.notifs))for(const op of ["tryTrigger","clearTrigger"]){
  const original=n[op];n[op]=function(...args){
   assert.equal(this,n);hit("TabNotification",trace,[key,op,clean(snap())]);
   if(opts.fault===key+"."+op)throw Error("sentinel:"+opts.fault);
   const r=original.apply(this,args);trace.push(["afterTab",key,op,clean(snap())]);return r;
  };
 }
 if(opts.fault==="unhide"){
  const n=c.Tab.challenges.infinity;
  n.unhideTab=()=>{throw Error("sentinel:unhide");};
 }
 return {c,trace,snap,opts};
}
function tabCase(name,opts,build,expected){const f=tabFixture(opts);const action=build(f.c,f.trace);const r=record(name,f.c,f.trace,f.snap,action,opts.fault);if(expected)expected(r);return r;}
const method=(c,p,name,end,base="Base")=>segment(c,p,"  "+name,end,x=>"this.method=class extends "+base+" {"+x+"};");
function invoke(c,props){return Object.assign(new c.method(),props);}
for(const [name,opts] of [["break",{}],["fix",{broken:true}],["break-max-guard",{maxed:false}],["break-challenge-guard",{inIC:true}],["break-eternity-condition",{eternity:true}],["break-repeated-bit",{bits:8}],["break-visible",{current:["challenges","infinity"]}],["break-exception",{fault:"ICUnlock.tryTrigger"}],["break-unhide-exception",{fault:"unhide"}]])
 tabCase(name,opts,c=>{segment(c,"src/motor/simulacion/game.js","export function breakInfinity()","export function gainedInfinityPoints()",x=>x+"\nthis.fn=breakInfinity;");return ()=>c.fn();},r=>{if(opts.maxed===false||opts.inIC)assert.equal(r.trace.length,0);else {
 assert.equal(r.after.broken,!r.before.broken);
 assert(r.after.notices.includes("realityglyphs"));
 if(opts.eternity)assert.equal(r.after.bits,r.before.bits);
 else if(opts.bits===8)assert.equal(r.after.hidden,r.before.hidden);
 else if(opts.fault!=="ICUnlock.tryTrigger"){
  assert.equal(r.after.bits&8,8);
  assert.equal(r.after.notices.includes("challengesinfinity"),!opts.current);
  if(!opts.fault)assert.notEqual(r.after.hidden,r.before.hidden);
 }
 }});
for(const [kind,p,end] of [["dim",AB+"antimatter-dimension-autobuyer.js","  static get entryCount()"],["tick",AB+"tickspeed-autobuyer.js","\n}"]]){
 for(const [suffix,opts] of [["normal",{bits:4096|65536}],["milestone",{keep:true}],["pelle",{pelleKeep:true}],["fault",{fault:"newAutobuyer.clearTrigger"}]])
 tabCase(kind+"-"+suffix,opts,c=>{method(c,p,"reset() {",end);c.data={isUnlocked:true,isBought:true,bulk:32,mode:2};c.player.tabNotifications.add("automationautobuyers");return ()=>invoke(c,{data:c.data}).reset();},r=>{if(!opts.keep&&!opts.pelleKeep)assert.equal(r.after.data.isUnlocked,false);else assert.equal(r.after.data.isUnlocked,true);});
}
for(const [suffix,opts] of [["ready",{}],["not-maxed",{maxed:false}],["reality",{reality:true}],["fault",{fault:"super"}],["trigger-fault",{fault:"breakInfinity.tryTrigger"}]])
 tabCase("interval-"+suffix,opts,c=>{method(c,AB+"big-crunch-autobuyer.js","upgradeInterval(free) {","  bumpAmount(");return ()=>invoke(c,{}).upgradeInterval(true);});
for(const id of [14,15,17,18,19,20,21,22,25])for(const fault of id===17?["","laitelaUnlock.clearTrigger","laitelaUnlock.tryTrigger"]:[""]){
 tabCase("imaginary-"+id+"-"+fault,{bits:65536|16384,fault},c=>{method(c,P+"desbloqueos/core/imaginary-upgrades.js","onPurchased() {","\n}\n\nclass Rebuyable");return ()=>invoke(c,{id}).onPurchased();});
}
for(const [suffix,opts,val] of [["low",{},5],["exact",{},10],["multiple",{},30],["auto",{autoIC:true},30],["none",{none:true},30],["condition",{reality:true},30],["clear-fault",{fault:"ICUnlock.clearTrigger"},30],["toast-fault",{fault:"toast"},30],["trigger-fault",{fault:"ICUnlock.tryTrigger"},30]])
 tabCase("ic-unlock-"+suffix,opts,c=>{segment(c,P+"desbloqueos/core/infinity-challenges.js","  notifyICUnlock(value) {","  /**",x=>"this.fn=({"+x+"}).notifyICUnlock;");c.InfinityChallenges={nextIC:opts.none?undefined:2,all:[{id:1,isUnlocked:true,unlockAM:1},{id:2,unlockAM:10},{id:3,unlockAM:20},{id:4,isCompleted:true,unlockAM:25}]};return ()=>c.fn({lt:n=>val<n});},r=>{if(suffix==="multiple")assert.equal(r.trace.filter(x=>x[0]==="infinity").length,2);});
for(const fault of ["","newAutobuyer.clearTrigger"])
 tabCase("normal-complete-"+fault,{fault,bits:4096|65536},c=>{method(c,P+"desbloqueos/core/normal-challenges.js","complete() {","  get goal()");return ()=>invoke(c,{id:4}).complete();},r=>assert.equal(r.after.challenge.normal.completedBits,16));
for(const [suffix,opts] of [["normal",{}],["quiet",{quiet:true}],["already",{bought:true}],["unaffordable",{cant:true}],["doomed",{doomed:true}],["reality",{reality:true}],["fault",{fault:"dilationAfterUnlock.tryTrigger"}]])
 tabCase("dilation-"+suffix,opts,(c,trace)=>{method(c,P+"desbloqueos/core/time-studies/dilation-time-study.js","purchase(quiet = false) {","\n}\n\nDilationTimeStudyState.studies");c.Tab.eternity.dilation.show=()=>trace.push(["navigate"]);return ()=>invoke(c,{id:1,isBought:!!opts.bought,canBeBought:!opts.cant,cost:5000}).purchase(!!opts.quiet);});
for(const [suffix,opts] of [["first",{inIC:true}],["repeat",{inIC:true,completed:true}],["normal",{}],["retry",{inIC:true,retry:true}],["no-challenge",{none:true}],["fault",{inIC:true,fault:"ICUnlock.clearTrigger"}]])
 tabCase("completion-"+suffix,opts,(c,trace)=>{segment(c,P+"prestigio/core/big-crunch.js","function handleChallengeCompletion()","export function manualBigCrunchResetRequest()",x=>x+"\nthis.fn=handleChallengeCompletion;");c.Player={antimatterChallenge:opts.none?null:{complete:()=>trace.push(["complete"]),updateChallengeTime:()=>trace.push(["time"])}};c.NormalChallenge=()=>({isCompleted:false,complete:()=>trace.push(["normal1"])});return ()=>c.fn();});
tabCase("provider-open-and-clear",{},(c,trace)=>{
 const n=c.notifs.ICUnlock,target=c.Tab.challenges.infinity;
 // Test only navigation acknowledgement, not this tab's independent availability conditions.
 Object.defineProperty(target,"isUnlocked",{value:true});
 Object.defineProperty(target,"isAvailable",{value:true});
 return ()=>{
  n.tryTrigger();assert(c.player.tabNotifications.has("challengesinfinity"));
  c.Tab.challenges.show(true,target);
  assert(!c.player.tabNotifications.has("challengesinfinity"));
  assert(c.player.triggeredTabNotificationBits&8);
  n.tryTrigger();assert(!c.player.tabNotifications.has("challengesinfinity"));
  n.clearTrigger();assert(!(c.player.triggeredTabNotificationBits&8));
  // Unrelated flags/set entries survive acknowledgement and clear.
  assert(c.player.triggeredTabNotificationBits&65536);assert(c.player.tabNotifications.has("realityglyphs"));
 };
});
class D{
 constructor(x){this.n=Number(x instanceof D?x.n:x);}toNumber(){return this.n;}toFixed(p){return this.n.toFixed(p);}eq(x){return this.n===Number(x);}lte(x){return this.n<=Number(x);}dividedBy(x){return new D(this.n/x);}get exponent(){return Math.floor(Math.log10(this.n));}get mantissa(){return this.n/10**this.exponent;}valueOf(){return this.n;}static pow(x,y){return new D(x**y);}
}
function autoFixture(opts={}){
 const trace=[],log=[],errors=[],status={NEXT_INSTRUCTION:"NEXT",NEXT_TICK_SAME_INSTRUCTION:"WAIT",NEXT_TICK_NEXT_INSTRUCTION:"NEXT_TICK",RESTART:"RESTART"};
 const note={name:opts.mode==="standard"?"Standard":opts.mode==="painful"?"FixturePainful":"FixturePlain",isPainful:["standard","painful"].includes(opts.mode),format(value,p,u,exp){const n=Number(value);return opts.mode==="painful"?`P(${n}|${p}|${u}|${exp})`:n>=1000?`${n.toExponential(p)}`:n.toFixed(u);}};
 const c=vm.createContext({Decimal:D,GameEnd:{endState:0},END_STATE_MARKERS:{END_NUMBERS:4,FADE_AWAY:1},Notations:{current:note},
  player:{celestials:{pelle:{doomed:false}},records:{recentInfinities:[[0,new D(1250)]],recentEternities:[[0,new D(12.5)]],recentRealities:[[0,new D(3000)]]},timestudy:{presets:[{name:"A",studies:"11,21"}]}},
  EventHub:{logic:{on(){}}},AutomatorData:{lastECCompletionCount:opts.completions??0,logCommandEvent:(txt,line)=>{log.push([txt,line]);trace.push(["log",txt,line]);if(opts.fault==="log")throw Error("sentinel:log");}},
  AutomatorBackend:{state:{forceRestart:!!opts.restart}},
  T:{Infinity:{},Eternity:{},Reality:{}},AUTOMATOR_COMMAND_STATUS:status,AUTOMATOR_VAR_TYPES:{DURATION:1},
  Autobuyer:{bigCrunch:{isUnlocked:opts.unlocked!==false}},
  EternityMilestone:{bigCrunchModes:{isReached:!!opts.milestone,config:{eternities:7}},autobuyerEternity:{isReached:!!opts.eternity,config:{eternities:1}}},
  RealityUpgrade:()=>({isBought:true}),
  parser:{getBaseCstVisitorConstructorWithDefaults:()=>class{}},
  Currency:{infinityPoints:{startingValue:new D(10)}},
  TimeStudy:Object.assign(id=>({id}),{eternityChallenge:id=>({id})}),
  Achievement:()=>({name:"fixture"}),
  GameCache:{currentStudyTree:{value:{purchasedStudies:[11]}}}
 });
 c.window=c;
 run(c,U+"format.js");
 for(const key of ["format","formatInt","quantify","quantifyInt"]){
  const original=c[key];c[key]=function(...args){hit(key,trace,args.map(x=>x instanceof D?x.n:x));if(opts.fault==="format"&&key==="format")throw Error("sentinel:format");return original.apply(this,args);};
 }
 run(c,"src/datos/generales/core/game-events.js");
 install(c);
 run(c,C,read(C)+"\nthis.commands=Object.fromEntries(AutomatorCommands.map(x=>[x.id,x]));this.conditional=parseConditionalIntoText;");
 run(c,AU+"compiler.js",read(AU+"compiler.js")+"\nthis.Validator=Validator;");
 run(c,T,read(T)+"\nthis.ScriptTemplate=ScriptTemplate;");
 const snap=()=>({log,errors,autobuyer:c.autobuyer,studies:c.GameCache.currentStudyTree.value.purchasedStudies,params:c.params,template:c.template?{script:c.template.script,warnings:c.template.warnings}:undefined});
 const validator={addError:(token,msg,tip)=>{errors.push([msg,tip]);trace.push(["validation",msg,tip]);},isValidVarFormat:()=>false};
 return {c,trace,snap,validator};
}
function autoCase(name,opts,build,check){let f=autoFixture(opts);let action=build(f.c,f.validator,f.trace);let r=record(name,f.c,f.trace,f.snap,action,opts.fault);if(check)check(r);return r;}
const token=(c,type)=>({image:type.toLowerCase(),tokenType:c.T[type],startLine:9});
for(const mode of ["plain","painful","standard"]){
 for(const type of ["currency","constant","number"]){
 autoCase("comparison-"+mode+"-"+type,{mode},c=>{
 const left=type==="currency"?{AutomatorCurrency:[{image:"am"}]}:{$value:type==="constant"?"TARGET":new D(1234)};
 return ()=>c.conditional({comparison:[{children:{compareValue:[{children:left},{children:{$value:new D(3.25)}}],ComparisonOperator:[{image:">"}]}}]});});
 }
 for(const [key,value] of [["duration",1000],["duration",2000],["duration",1000000],["duration",1001000],["xHighest",3.5],["currencyAmount",1234],["off",0]]){
  const type=key==="currencyAmount"?"Reality":"Infinity";
  autoCase("auto-"+mode+"-"+key+"-"+value,{mode},c=>{
   c.autobuyer={isActive:false,mode:"old"};Object.assign(c.T[type],{$autobuyer:()=>c.autobuyer,$autobuyerDurationMode:"duration",$autobuyerXHighestMode:"highest",$autobuyerCurrencyMode:"currency"});
   const ctx={PrestigeEvent:[token(c,type)],startLine:11};if(key!=="off")ctx[key]=[{children:{$value:value}}];else ctx.Off=[{}];return ()=>c.commands.auto.compile(ctx)();
  },r=>{assert.equal(r.result,"NEXT");if(key==="duration")assert.equal(r.after.autobuyer.time,value/1000);if(key==="off")assert.equal(r.after.autobuyer.isActive,false);});
 }
 for(const [type,ec] of [["Infinity",0],["Eternity",0],["Eternity",2],["Reality",0]]){
 autoCase("prestige-"+mode+"-"+type+"-"+ec,{mode,completions:ec,restart:type==="Reality"},(c,v,tr)=>{
 Object.assign(c.T[type],{$prestigeAvailable:()=>true,$prestige:()=>tr.push(["prestige",type])});return ()=>c.commands.prestige.compile({PrestigeEvent:[token(c,type)],startLine:10})();
 },r=>assert.equal(r.result,type==="Reality"?"RESTART":"NEXT_TICK"));}
 for(const id of ["auto-infinity","auto-eternity","prestige-eternity","pause"]){
 autoCase("diagnostic-"+mode+"-"+id,{mode},(c,v)=>{
 const type=id==="auto-infinity"?"Infinity":"Eternity";let ctx={Auto:[{startLine:3}],PrestigeEvent:[token(c,type)],duration:[{}]};
 return ()=>id==="pause"?c.commands.pauseTime.validate({Pause:[{startLine:4}],Identifier:[{image:"TOO_LONG"}]},v):c.commands[id==="prestige-eternity"?"prestige":"auto"].validate(ctx,v);
 },r=>{assert.equal(r.result,false);assert.equal(r.after.errors.length,1);});
 }
 for(const [which,id] of [["study",-1],["study",0],["study",13],["study",12],["study",2.5],["challenge",0],["challenge",1],["challenge",13],["challenge",2.5]]){
 autoCase("ec-"+mode+"-"+which+"-"+id,{mode},(c,v)=>{
 const validator=Object.create(c.Validator.prototype);validator.addError=v.addError;validator.rawText="";validator.visit=()=>{};
 const tok={image:String(id),startOffset:0,endOffset:1,startLine:1};
 return ()=>{if(which==="study"){const ctx={studyListEntry:[],ECNumber:[tok]};validator.studyList(ctx);return ctx.$cached;}const ctx={NumberLiteral:[tok]};validator.eternityChallenge(ctx);return ctx.$ecNumber;};
 },r=>assert.equal(r.after.errors.length,which==="study"?(!Number.isInteger(id)||id<0||id>12?1:0):(!Number.isInteger(id)||id<1||id>12?1:0)));
 }
 for(const count of [0,1,2,3]){
 autoCase("studies-buy-"+mode+"-"+count,{mode},(c,v,tr)=>{
 const ids=[11,21,31,41];c.TimeStudy=id=>({isBought:id===11,purchase:auto=>{const success=ids.indexOf(id)<=count;tr.push(["purchase",id,auto,success]);return success;}});
 return ()=>c.commands.studiesBuy.compile({$studies:{normal:ids,ec:0},startLine:15})();
 },r=>assert.equal(r.result,count===3?"NEXT":"WAIT"));
 }
 for(const [after,nowait] of [[1,false],[2,false],[3,false],[4,false],[2,true]]){
 autoCase("studies-load-"+mode+"-"+after+"-"+nowait,{mode},(c,v,tr)=>{
 c.TimeStudyTree=class{constructor(){this.purchasedStudies=[11,21,31,41];this.startEC=false;}static commitToGameState(studies,auto,start){tr.push(["commit",studies,auto,start]);c.GameCache.currentStudyTree.value.purchasedStudies=studies.slice(0,after);}};
 const ctx={$presetIndex:1,Name:[{image:"name A"}],startLine:16};if(nowait)ctx.Nowait=[{}];return ()=>c.commands.studiesLoad.compile(ctx)();
 },r=>assert.equal(r.result,after===4||nowait?"NEXT":"WAIT"));
 }
 for(const [name,n] of [["Climb EP",1234],["Grind Eternities",25],["Grind Infinities",3000],["Complete Eternity Challenge",5],["Complete Eternity Challenge",6]]){
 autoCase("template-"+mode+"-"+name+"-"+n,{mode},c=>{
 c.TimeStudyTree=class{constructor(){this.invalidStudies=[];this.purchasedStudies=[];this.selectedStudies=[];this.ec=0;}hasRequirements(){return true;}};
 c.params={treeStudies:"11,21",treeNowait:false,finalEP:new D(n),eternities:new D(n),infinities:new D(n),crunchesPerEternity:5,autoInfMode:"time",autoInfValue:5,autoEterMode:"mult",autoEterValue:2,ec:2,completions:n};
 return ()=>{c.template=new c.ScriptTemplate(c.params,name);return {script:c.template.script,warnings:c.template.warnings};};
 },r=>{if(name==="Complete Eternity Challenge")assert.equal(r.result.warnings.length,n>5?1:0);});
 }
}
// Exceptions happen after assigned autobuyer state but before log/advance if formatting fails.
for(const fault of ["format","log"])autoCase("auto-fault-"+fault,{fault},c=>{
 c.autobuyer={isActive:false};Object.assign(c.T.Infinity,{$autobuyer:()=>c.autobuyer,$autobuyerXHighestMode:"highest"});
 return ()=>c.commands.auto.compile({PrestigeEvent:[token(c,"Infinity")],xHighest:[{children:{$value:5}}],startLine:1})();
},r=>assert.equal(r.after.autobuyer.mode,"highest"));
// For all 3 templates that use the general format in a NOTIFY literal, numeric script control
// lines must not depend on the fixture notation. Only the notification string may change.
for(const name of ["Climb EP-1234","Grind Eternities-25","Grind Infinities-3000"]){
 const get=mode=>records.find(r=>r.name===("template-"+mode+"-"+name)).result.script.split("\n").filter(l=>!l.startsWith("notify ")).join("\n");
 assert.equal(get("plain"),get("painful"));assert.equal(get("plain"),get("standard"));
}
const expectedBlobs={"src/motor/simulacion/game.js":"3fd0dba94ef710a6f8f2157490c4e3e8baf39a2b","src/interfaz/proyecciones/core/tab-notifications.js":"f5948cf1cecce8a735e7e4ba5ee5c4f2ab62053e","src/sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js":"aa1a26f30e00be220a9f1d73830a1ba69328140c","src/sistemas/automatizacion/ejecucion/core/autobuyers/big-crunch-autobuyer.js":"cbb5f0b65365b01d6ec95ae4dbd41fff7b7ad85f","src/sistemas/automatizacion/ejecucion/core/autobuyers/tickspeed-autobuyer.js":"438b3b948c1823b77812218667616c86fca560fa","src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js":"974fdc9d2c5be81151d60848e32113434d0d1432","src/interfaz/proyecciones/core/format.js":"98f723ea5c2691dc4206a356ee61e8a6df35000f","src/sistemas/automatizacion/ejecucion/core/automator/compiler.js":"542de914ceb0a65455c83deffbe390c685afefb9","src/sistemas/automatizacion/politicas/core/automator/script-templates.js":"99bb1d933830ab76b750a3da5b2d1624b8a20310","src/sistemas/progresion/desbloqueos/core/imaginary-upgrades.js":"0111b4c91706fa25e05db909be3982bf52b6e03a","src/sistemas/progresion/desbloqueos/core/infinity-challenges.js":"4f4a6287a5cdb5ec3441bb3cf10dfd55125e2484","src/sistemas/progresion/desbloqueos/core/normal-challenges.js":"458f1ae4f28953a367a134d4bbe481181afe0c31","src/sistemas/progresion/desbloqueos/core/time-studies/dilation-time-study.js":"2a1406f871abf8f836facb238f2b4d82d11f1356","src/sistemas/progresion/prestigio/core/big-crunch.js":"b55c8b0e447e689a401d9f11dff552dd921704e9","src/interfaz/proyecciones/core/secret-formula/tab-notifications.js":"69c65f7d3305eda08cf9e0f12da1a0c7b1b3397d","src/interfaz/proyecciones/core/secret-formula/tabs.js":"376688d56c2e7da7e2693b4d5ebca190af5ec224","src/interfaz/proyecciones/core/tabs.js":"29a6b0e19e3537ecaab19f50e812fcf148d4f5cc","src/datos/generales/core/game-events.js":"787e43afab91b5f42cae1f55f150779abc8113b7","src/motor/comandos/core/presentation-ports.js":"e49b58d0a4ee1a7b7673c90625b87589a2284ec9","src/interfaz/proyecciones/core/presentation-adapters.js":"f6e934c94450e09d52bf9c7fc7d106beccdc1548"};
const currentBlobs=Object.fromEntries(Object.keys(expectedBlobs).map(p=>{const b=fs.readFileSync(path.join(root,p));return [p,crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')];}));
if(!behaviorOnly){assert.deepEqual(currentBlobs,expectedBlobs);assert.equal(Object.keys(sites).length,34);assert.equal(Object.keys(hits).length,32);}
const report={scope:"P1.1n 7B.1 isolated baseline — actual source with explicit fixture doubles",records,hits,sites,sourceBlobs:currentBlobs};
const evidence=process.env.P11N_BASELINE||path.join(__dirname,"corte-7b-linea-base.json");
if(process.argv.includes("--capture")){assert(!behaviorOnly);fs.writeFileSync(evidence,JSON.stringify(report)+"\n");}
else {const original=JSON.parse(fs.readFileSync(evidence,"utf8"));if(behaviorOnly){assert.equal(Object.keys(sites).length,34);assert.equal(Object.keys(hits).length,32);for(const [family,a,b] of [["B",0,58],["F",58,183]]){const slice=report.records.slice(a,b);assert.deepEqual(slice,original.records.slice(a,b));console.log("7B2_TRACE_EXACT",family,slice.length,crypto.createHash("sha256").update(JSON.stringify(slice)).digest("hex"));}assert.deepEqual(report.records,original.records);}else assert.deepEqual(report,original);}
console.log("7B_BASELINE_OK",records.length,Object.keys(sites).length,crypto.createHash("sha256").update(JSON.stringify(report)).digest("hex"));
