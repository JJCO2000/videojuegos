// P1.1n 5B: source-fragment characterization only. No application changes.
// Run: node caracterizar-notificaciones-monetarias.cjs <Arquitectura-Objetivo>
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(process.argv[2]||"Incrementales/Laboratorio/Arquitectura-Objetivo");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const strip=s=>s.replace(/^import .*;\r?\n/gm,"");
const portSource=read("src/motor/comandos/core/presentation-ports.js"), adapterSource=read("src/interfaz/proyecciones/core/presentation-adapters.js");
function initPresentation(c){
 c.wordShift={wordCycle(){},randomCrossWords(){}};c.zalgo=()=>{};c.FullScreenAnimationHandler={isDisplaying:false,display(){}};
 vm.runInContext(portSource.replaceAll("export const ","const "),c);
 vm.runInContext(strip(adapterSource),c);
}
const currency=strip(read("src/sistemas/economia/recursos/core/currency.js")).split("Currency.matter =")[0].replace("export class Currency","globalThis.Currency = class Currency");
const notification=read("src/interfaz/proyecciones/core/tab-notifications.js").split("export const TabNotification")[0]+"\nglobalThis.Notif=TabNotificationState;";
const tabClasses=strip(read("src/interfaz/proyecciones/core/tabs.js")).split("export const Tab =")[0]+"\nglobalThis.TabState=TabState;";
const configSource=read("src/interfaz/proyecciones/core/secret-formula/tab-notifications.js");
const config="globalThis.cfg = {"+configSource.split("  newAutobuyer: {")[1].split("\n  imaginaryMachineUnlock:")[0].replace(/,\s*$/,"")+";";
const key="automationautobuyers",mask=1<<12,otherBit=1<<7,tabBit=1<<4,otherTab=1<<9,subBit=1,otherSub=1<<1;
const dec=n=>({n,gte:v=>n>=(typeof v==="number"?v:v.n),gt:v=>n>(typeof v==="number"?v:v.n),max:v=>dec(Math.max(n,v.n)),add:v=>dec(n+v.n)});
const Decimal={add:(a,b)=>dec(a.n+b.n)};
function fixture({threshold=10,active=false,doomed=false,priorBit=false,priorHighlight=false,hiddenTab=false,hiddenSub=false,ic=false,initial=4}={}){
 const trace=[],marks=[], values={amount:dec(initial)};
 const p={triggeredTabNotificationBits:otherBit|(priorBit?mask:0),tabNotifications:new Set(["unrelated",...(priorHighlight?[key]:[])]),
 records:{thisInfinity:{maxAM:dec(5)},thisEternity:{maxAM:dec(11)},thisReality:{maxAM:dec(1)},totalAntimatter:dec(100)},
 celestials:{pelle:{records:{totalAntimatter:dec(7)}}},requirementChecks:{reality:{noAM:true}},
 options:{hiddenTabBits:otherTab|(hiddenTab?tabBit:0),hiddenSubtabBits:Array(11).fill(0),lastOpenSubtab:Array(11).fill(0)}};
 p.options.hiddenSubtabBits[4]=otherSub|(hiddenSub?subBit:0);p.options.hiddenSubtabBits[9]=4;
 Object.defineProperty(p,"antimatter",{get:()=>values.amount,set(v){trace.push("assign");values.amount=v;}});
 const c=vm.createContext({player:p,Decimal,InfinityChallenges:{nextIC:ic,notifyICUnlock(){record("IC");}},GameCache:{cheapestAntimatterAutobuyer:{value:threshold}},Pelle:{get isDoomed(){return doomed;}},ui:{view:{tab:active?"automation":"other",subtab:active?"autobuyers":"none"}},EventHub:{logic:{on(){}}}});
 function record(name){trace.push(name);marks.push([name,p.antimatter.n,p.records.thisInfinity.maxAM.n,p.records.thisEternity.maxAM.n,p.records.thisReality.maxAM.n]);}
 c.window=c;vm.runInContext(tabClasses,c);vm.runInContext(notification,c);vm.runInContext(config,c);
 const a=new c.TabState({key:"automation",id:4,subtabs:[{key:"autobuyers",id:0},{key:"automator",id:1}]});
 const o=new c.TabState({key:"other",id:0,subtabs:[{key:"none",id:0}]});
 c.Tabs={all:[a,o],get current(){return c.ui.view.tab==="automation"?a:o;}};
 const n=new c.Notif(c.cfg);c.TabNotification={newAutobuyer:n};
 const wrap=(obj,m,event)=>{const old=obj[m];obj[m]=function(...args){record(event);return old.apply(this,args);};};
 wrap(n,"clearTrigger","clear");wrap(n,"tryTrigger","try");wrap(a,"unhideTab","tab");wrap(a.autobuyers,"unhideTab","sub");
 initPresentation(c);vm.runInContext(currency,c);
 return {p,c,n,trace,marks,set:n=>{c.Currency.antimatter.value=dec(n);}};
}
let matrix=0,extra=0;
const outcomes=[{threshold:undefined,value:10},{threshold:0,value:10},{threshold:10,value:9},{threshold:10,value:10},{threshold:10,value:11}];
for(const {threshold,value} of outcomes)for(const active of [false,true])for(const doomed of [false,true])
 for(const priorBit of [false,true])for(const priorHighlight of [false,true])for(const hiddenTab of [false,true])
 for(const hiddenSub of [false,true])for(const ic of [false,true]){
  const args={threshold,active,doomed,priorBit,priorHighlight,hiddenTab,hiddenSub,ic};
  // An explicit undefined threshold must not be replaced by the fixture default.
  const f=fixture(args);f.c.GameCache.cheapestAntimatterAutobuyer.value=threshold;
  const triggered=!!threshold&&value>=threshold,unhide=triggered&&!doomed;
  const expectedTrace=[...(ic?["IC"]:[]),...(triggered?["clear","try"]:[]),...(unhide?["tab","sub","tab"]:[]),"assign"];
  try{
   f.set(value);assert.deepEqual(f.trace,expectedTrace);
   assert(f.marks.every(m=>JSON.stringify(m.slice(1))===JSON.stringify([4,5,11,1])),"pre-assignment balances and records");
   assert.equal(f.p.triggeredTabNotificationBits,otherBit|((triggered?!doomed:priorBit)?mask:0));
   assert.deepEqual([...f.p.tabNotifications],["unrelated",...((triggered?!doomed&&!active:priorHighlight)?[key]:[])]);
   assert.equal(f.p.options.hiddenTabBits,otherTab|((!unhide&&hiddenTab)?tabBit:0));
   assert.equal(f.p.options.hiddenSubtabBits[4],otherSub|((!unhide&&hiddenSub)?subBit:0));
   assert.equal(f.p.options.hiddenSubtabBits[9],4);
   assert.equal(f.p.antimatter.n,value);
   assert.deepEqual([f.p.records.thisInfinity.maxAM.n,f.p.records.thisEternity.maxAM.n,f.p.records.thisReality.maxAM.n],[Math.max(5,value),Math.max(11,value),Math.max(1,value)]);
   assert.equal(f.p.celestials.pelle.records.totalAntimatter.n,doomed?Math.max(7,value):7);
   assert.equal(f.p.records.totalAntimatter.n,100);assert.equal(f.p.requirementChecks.reality.noAM,true);
  }catch(e){throw Error("matrix "+JSON.stringify({...args,value})+" "+e.message,{cause:e});}
  matrix++;
 }
function check(name,fn){fn();extra++;console.log("CASE PASS "+name);}
check("B01 same balance repeatedly re-evaluates, no deduplication",()=>{
 const f=fixture();f.set(10);f.trace.length=0;f.set(10);
 assert.deepEqual(f.trace,["clear","try","tab","sub","tab","assign"]);assert.equal(f.p.tabNotifications.has(key),true);
});
check("B02 entering/exiting target changes highlighting on next setter",()=>{
 const f=fixture();f.set(10);f.c.ui.view.tab="automation";f.set(10);assert(!f.p.tabNotifications.has(key));assert(f.p.triggeredTabNotificationBits&mask);
 f.c.ui.view.tab="other";f.set(10);assert(f.p.tabNotifications.has(key));
});
check("B03 falling below threshold preserves preexisting trigger and record maxima",()=>{
 const f=fixture();f.set(11);f.trace.length=0;f.set(2);assert.deepEqual(f.trace,["assign"]);assert(f.p.tabNotifications.has(key));assert.equal(f.p.records.thisInfinity.maxAM.n,11);assert.equal(f.p.antimatter.n,2);
});
check("B04 IC exception prevents all subsequent writes",()=>{
 const f=fixture({ic:true});f.c.InfinityChallenges.notifyICUnlock=()=>{throw Error("IC sentinel");};
 assert.throws(()=>f.set(10),/IC sentinel/);assert.deepEqual(f.trace,[]);assert.equal(f.p.antimatter.n,4);
});
check("B05 clear exception prevents retrigger and balance assignment",()=>{
 const f=fixture();f.n.clearTrigger=()=>{throw Error("clear sentinel");};
 assert.throws(()=>f.set(10),/clear sentinel/);assert.deepEqual(f.trace,[]);assert.equal(f.p.antimatter.n,4);
});
check("B06 try exception preserves clearing side effect and stops balance assignment",()=>{
 const f=fixture({priorBit:true,priorHighlight:true});f.n.tryTrigger=()=>{throw Error("try sentinel");};
 assert.throws(()=>f.set(10),/try sentinel/);assert.deepEqual(f.trace,["clear"]);assert.equal(f.p.triggeredTabNotificationBits,otherBit);assert(!f.p.tabNotifications.has(key));assert.equal(f.p.antimatter.n,4);
});
check("B07 positive add triggers before total record and requirement update",()=>{
 const f=fixture();f.c.Currency.antimatter.add(dec(7));assert.equal(f.p.antimatter.n,11);assert.equal(f.p.records.totalAntimatter.n,107);assert.equal(f.p.requirementChecks.reality.noAM,false);
});
check("B08 zero add at threshold re-evaluates but does not increment total",()=>{
 const f=fixture({initial:10});f.c.Currency.antimatter.add(dec(0));assert.equal(f.p.antimatter.n,10);assert.equal(f.p.records.totalAntimatter.n,100);assert.equal(f.p.requirementChecks.reality.noAM,true);assert.equal(f.p.tabNotifications.has(key),true);
});
check("B09 other subtab under automation is not the notified target",()=>{
 const f=fixture({active:true});const a=f.c.Tabs.all[0];a._currentSubtab=a.automator;f.set(10);assert(f.p.tabNotifications.has(key));assert(f.p.triggeredTabNotificationBits&mask);
});
check("B10 negative add falls below threshold but retains existing notification and total",()=>{
 const f=fixture({initial:10,priorBit:true,priorHighlight:true});f.c.Currency.antimatter.add(dec(-2));assert.deepEqual(f.trace,["assign"]);assert.equal(f.p.antimatter.n,8);assert.equal(f.p.records.totalAntimatter.n,100);assert.equal(f.p.requirementChecks.reality.noAM,true);assert(f.p.tabNotifications.has(key));
});
console.log("EC03_BASELINE "+JSON.stringify({matrix,additional:extra,total:matrix+extra,failed:0}));
