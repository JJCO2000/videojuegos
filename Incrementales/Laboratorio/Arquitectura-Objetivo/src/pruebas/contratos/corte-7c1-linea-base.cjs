"use strict";
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const root=process.env.P11N_ROOT||path.resolve(__dirname,"../../..");
const candidateMode=process.argv.includes("--candidate");
const coverageMode=candidateMode||process.argv.includes("--coverage");
const candidateMap=candidateMode?JSON.parse(fs.readFileSync(process.env.P11N_CANDIDATE_MAP||path.join(__dirname,"corte-7c2-mapa.json"),"utf8")):null;
const baselineForCoverage=coverageMode?JSON.parse(fs.readFileSync(process.env.P11N_BASELINE||path.join(__dirname,"corte-7c1-linea-base.json"),"utf8")):null;
const hitMap=new Map(),expectedSites=new Set();let currentScenario;
const rawRead=p=>fs.readFileSync(path.join(root,p),"utf8");
function instrument(p,source){
 if(!coverageMode)return source;
 const lines=source.split("\n");
 if(candidateMode){
  const targets=candidateMap.mapping.filter(r=>r.source===p);
  for(const line of new Set(targets.map(r=>r.line))){
   const original=lines[line-1],changes=[];
   for(const r of targets.filter(r=>r.line===line)){
    const matches=[...original.matchAll(new RegExp("\\b"+r.symbol.replace(".","\\.")+"\\b","g"))];assert.equal(matches.length,r.count,r.id);
    matches.forEach((m,i)=>{const key=r.id+":"+r.oldLine+":"+(i+1);const owner=r.symbol.split(".")[0];expectedSites.add(key);changes.push({at:m.index,len:owner.length,replacement:"(globalThis.__hit("+JSON.stringify(key)+"),"+owner+")"});});
   }
   for(const c of changes.sort((a,b)=>b.at-a.at))lines[line-1]=lines[line-1].slice(0,c.at)+c.replacement+lines[line-1].slice(c.at+c.len);
  }
  return lines.join("\n");
 }
 const targets=baselineForCoverage.rows.filter(r=>r.source===p);
 for(const line of new Set(targets.flatMap(r=>r.sites.map(s=>s.line)))){
  const original=lines[line-1],changes=[];
  for(const r of targets){
   const site=r.sites.find(x=>x.line===line);if(!site)continue;
   const matches=[...original.matchAll(new RegExp("\\b"+r.symbol+"\\b","g"))];assert.equal(matches.length,site.count,r.id);
   matches.forEach((m,i)=>{const key=r.id+":"+line+":"+(i+1);expectedSites.add(key);changes.push({at:m.index,len:m[0].length,replacement:"(globalThis.__hit("+JSON.stringify(key)+"),"+m[0]+")"});});
  }
  for(const c of changes.sort((a,b)=>b.at-a.at))lines[line-1]=lines[line-1].slice(0,c.at)+c.replacement+lines[line-1].slice(c.at+c.len);
 }
 return lines.join("\n");
}
const read=p=>instrument(p,rawRead(p)), U="src/interfaz/proyecciones/core/", P="src/sistemas/produccion/multiplicadores/core/", R="src/sistemas/progresion/prestigio/core/", D="src/sistemas/progresion/desbloqueos/core/";
const clean=v=>JSON.parse(JSON.stringify(v));
const results=[];
function scenario(name,fn){currentScenario=name;const value=fn();results.push({name,observed:clean(value)});}
function fixture(initialized=true){
 const log=[],listeners=[],state={queue:[],current:undefined,cloudConflict:[]};
 const ev=new Proxy({}, {get:(_o,k)=>String(k)});
 const globals={__hit:key=>{if(!hitMap.has(key))hitMap.set(key,new Set());hitMap.get(key).add(currentScenario);},GameUI:{initialized},ui:{view:{modal:state}},GAME_EVENT:ev,EventHub:{ui:{
   on:(e,f,owner)=>listeners.push({e,f,owner}),offAll:owner=>{for(let i=listeners.length-1;i>=0;i--)if(listeners[i].owner===owner)listeners.splice(i,1);}
 },dispatch:e=>log.push(e)}};
 const source=read(U+"modal.js");
 for(const m of source.matchAll(/^import (\w+) from /gm))globals[m[1]]=m[1];
 const c=vm.createContext(globals);
 vm.runInContext(source.replace(/^import .*;$/gm,"").replace(/^export /gm,"")+"\nthis.M=Modal;",c);
 if(candidateMode){
  // Install only the two real boundary implementations under test; unrelated historical
  // fixture doubles remain unchanged. Use the real module bodies, not recreated port stubs.
  const ports=rawRead("src/motor/comandos/core/presentation-ports.js").replace(/^export /gm,"");
  vm.runInContext("Object.assign(this,(()=>{"+ports+"\nreturn {TextPresentation,ModalPresentation};})())",c);
  const adapters=rawRead(U+"presentation-adapters.js");
  for(const name of ["TextPresentation","ModalPresentation"]){
   const a=adapters.indexOf(name+".register({"),b=adapters.indexOf("\n});",a);
   assert.ok(a>=0&&b>a,name);
   vm.runInContext(adapters.slice(a,b+4),c);
  }
 }
 const M=c.M;
 const snap=()=>({queue:state.queue.map(m=>[m.component,m.priority,clean(m.props??{})]),current:state.current?.component??null,messagePriority:M.message.currPriority??null,message:M.message.message??null,events:listeners.map(x=>[x.e,x.owner])});
 const dispatch=e=>{for(const l of [...listeners])if(l.e===e)l.f();};
 return {M,c,snap,dispatch,log,state};
}
scenario("provider:not initialized",()=>{const f=fixture(false);f.M.message.show("probe",{},3);f.M.glyphDelete.show({idx:7});f.M.hideAll();assert.equal(f.snap().queue.length,0);return f.snap();});
scenario("provider:priority dedup and payload",()=>{const f=fixture();let a={idx:1};f.M.glyphDelete.show(a);a.idx=99;assert.equal(f.M.glyphDelete.props.idx,1);f.M.dimensionBoost.show({bulk:true});f.M.glyphDelete.show({idx:2});f.M.message.show("probe",{},2);let s=f.snap();assert.deepEqual(clean(s.queue.map(x=>x[0])),["MessageModal","DeleteGlyphModal","DimensionBoostModal"]);assert.equal(s.queue[1][2].idx,2);return s;});
scenario("provider:message priority legacy behavior",()=>{const f=fixture();f.M.message.show("first",{},1);f.M.message.show("lower",{},0);assert.equal(f.M.message.message,"first");f.M.message.show("higher",{},3);assert.equal(f.M.message.currPriority,1);f.M.message.show("middle",{},2);assert.equal(f.M.message.message,"middle");const before=f.snap();f.M.message.hide();assert.equal(f.M.message.currPriority,undefined);return {before,after:f.snap()};});
scenario("provider:numeric second argument legacy",()=>{const f=fixture();f.M.message.show("probe",1);assert.equal(f.M.message.currPriority,0);assert.equal(f.M.message.closeButton,false);return f.snap();});
scenario("provider:prestige closure while underneath",()=>{const f=fixture();f.M.dimensionBoost.show({bulk:false});f.M.message.show("probe",{},3);f.dispatch("ETERNITY_RESET_AFTER");assert.deepEqual(clean(f.snap().queue.map(x=>x[0])),["MessageModal"]);return f.snap();});
scenario("provider:nonprestige event closure",()=>{const f=fixture();f.M.glyphDelete.show({idx:1});f.M.glyphReplace.show({targetSlot:2,inventoryIndex:3});f.dispatch("GLYPHS_CHANGED");assert.deepEqual(clean(f.snap().queue.map(x=>x[0])),["ReplaceGlyphModal"]);return f.snap();});
scenario("provider:challenge id transformation",()=>{const f=fixture();f.M.startEternityChallenge.show(12);assert.equal(f.M.startEternityChallenge.props.id,12);return f.snap();});
scenario("provider:hide all",()=>{const f=fixture();f.M.glyphSacrifice.show({idx:2,gain:5});f.M.message.show("probe",{},3);f.M.hideAll();assert.equal(f.snap().queue.length,0);assert.equal(f.M.message.currPriority,undefined);return f.snap();});
function operation(p,name,g,invoke){
 const f=fixture();Object.assign(f.c,g);let s=read(p),a=s.indexOf("function "+name+"(");assert.ok(a>=0,name);let b=s.indexOf("\n}",a);assert.ok(b>a,name);
 vm.runInContext(s.slice(a,b+2)+"\nthis.op="+name+";",f.c,{filename:p});invoke(f);return f.snap();
}
function request(name,p,fun,make,cases){
 for(const [label,opts,expected] of cases)scenario(name+":"+label,()=>{
  let actions=[];let g=make(opts,actions);let actual=operation(p,fun,g,f=>f.c.op(...(opts.args??[])));
  assert.deepEqual(clean([actual.current,actions]),expected);return {modal:actual,actions};
 });
}
request("G027",P+"dimboost.js","manualRequestDimensionBoost",(o,a)=>({Currency:{antimatter:{gt:()=>!!o.limit}},Player:{infinityLimit:1},DimBoost:{requirement:{isSatisfied:!o.missing},canBeBought:!o.blocked},GameEnd:{creditsEverClosed:!!o.closed},player:{options:{confirmations:{dimensionBoost:!!o.confirm}}},requestDimensionBoost:(...x)=>a.push(["boost",...x])}),[
 ["confirm",{confirm:true,args:[true]},["DimensionBoostModal",[]]],["direct",{args:[false]},[null,[["boost",false]]]],["guard",{missing:true,confirm:true},[null,[]]],["end",{closed:true,confirm:true},[null,[]]],["limit",{limit:true,confirm:true},[null,[]]]]);
request("G030",P+"galaxy.js","manualRequestGalaxyReset",(o,a)=>({Currency:{antimatter:{gt:()=>!!o.limit}},Player:{infinityLimit:1},Galaxy:{requirement:{isSatisfied:!o.missing},canBeBought:!o.blocked},GameEnd:{creditsEverClosed:!!o.closed},RealityUpgrade:()=>({isLockingMechanics:!!o.lock,tryShowWarningModal:()=>a.push(["lock"])}),player:{galaxies:o.lock?1:0,options:{confirmations:{antimatterGalaxy:!!o.confirm}}},EternityMilestone:{autobuyMaxGalaxies:{isReached:!!o.bulk}},requestGalaxyReset:(...x)=>a.push(["galaxy",...x])}),[
 ["confirm",{confirm:true,bulk:true,args:[true]},["AntimatterGalaxyModal",[]]],["no bulk milestone",{confirm:true,args:[true]},["AntimatterGalaxyModal",[]]],["direct",{args:[false]},[null,[["galaxy",false]]]],["guard",{missing:true,confirm:true},[null,[]]],["locked",{lock:true,confirm:true},[null,[["lock"]]]]]);
request("G041",P+"replicanti.js","replicantiGalaxyRequest",(o,a)=>({Replicanti:{galaxies:{canBuyMore:!o.missing}},RealityUpgrade:()=>({isLockingMechanics:!!o.lock,tryShowWarningModal:()=>a.push(["lock"])}),player:{options:{confirmations:{replicantiGalaxy:!!o.confirm}}},replicantiGalaxy:(...x)=>a.push(["rg",...x])}),[
 ["confirm",{confirm:true},["ReplicantiGalaxyModal",[]]],["direct",{},[null,[["rg",false]]]],["locked",{lock:true,confirm:true},[null,[["lock"]]]],["guard",{missing:true,confirm:true},[null,[]]]]);
request("G099",R+"big-crunch.js","manualBigCrunchResetRequest",(o,a)=>({Player:{canCrunch:!o.missing},GameEnd:{creditsEverClosed:!!o.closed},PlayerProgress:{infinityUnlocked:()=>!!o.unlocked},player:{break:!!o.broken,options:{confirmations:{bigCrunch:!!o.confirm}}},bigCrunchResetRequest:()=>a.push(["crunch"])}),[
 ["first",{confirm:true},["BigCrunchModal",[]]],["broken",{confirm:true,unlocked:true,broken:true},["BigCrunchModal",[]]],["unlocked unbroken",{confirm:true,unlocked:true},[null,[["crunch"]]]],["direct",{},[null,[["crunch"]]]],["guard",{missing:true,confirm:true},[null,[]]],["end",{closed:true,confirm:true},[null,[]]]]);
request("G102",R+"dilation.js","startDilatedEternityRequest",(o,a)=>({PlayerProgress:{dilationUnlocked:()=>!o.missing},Pelle:{isDoomed:!!o.doomed,canDilateInPelle:!!o.allowed},player:{dilation:{active:!!o.active},options:{animations:{dilation:!!o.animate},confirmations:{dilation:!!o.confirm}}},PrestigePresentation:{isDisplaying:!!o.display},animateAndUndilate:()=>a.push(["animateExit"]),animateAndDilate:()=>a.push(["animateEnter"]),eternity:(...x)=>a.push(["eternity",...x]),startDilatedEternity:()=>a.push(["enter"])}),[
 ["confirm enter",{confirm:true},["EnterDilationModal",[]]],["confirm exit",{confirm:true,active:true},["ExitDilationModal",[]]],["animate enter",{animate:true},[null,[["animateEnter"]]]],["animate exit",{active:true,animate:true},[null,[["animateExit"]]]],["direct enter",{},[null,[["enter"]]]],["direct exit",{active:true},[null,[["eternity",false,false,{switchingDilation:true}]]]],["guard",{missing:true,confirm:true},[null,[]]],["doomed",{doomed:true,confirm:true},[null,[]]]]);
request("G103",R+"eternity.js","askEternityConfirmation",(o,a)=>({player:{dilation:{active:!!o.active},options:{confirmations:{dilation:!!o.dilation,eternity:!!o.confirm}}},animateAndEternity:()=>a.push(["eternity"])}),[
 ["exit wins",{active:true,dilation:true,confirm:true},["ExitDilationModal",[]]],["eternity",{confirm:true},["EternityModal",[]]],["direct",{},[null,[["eternity"]]]]]);
request("G123",R+"sacrifice.js","sacrificeBtnClick",(o,a)=>({Sacrifice:{isVisible:!o.hidden,canSacrifice:!o.missing},player:{options:{confirmations:{sacrifice:!!o.confirm}}},sacrificeReset:()=>a.push(["sacrifice"])}),[
 ["confirm",{confirm:true},["SacrificeModal",[]]],["direct",{},[null,[["sacrifice"]]]],["guard",{missing:true,confirm:true},[null,[]]],["hidden",{hidden:true,confirm:true},[null,[]]]]);
const glyphP=P+"glyphs/glyph-purge-handler.js";
for(const [label,method,type,confirm,force,expected] of [
 ["companion","handleSpecialGlyphTypes","companion",true,false,"DeleteCompanionGlyphModal"],
 ["cursed","handleSpecialGlyphTypes","cursed",true,false,null],
 ["delete confirm","deleteGlyph","power",true,false,"DeleteGlyphModal"],
 ["delete forced","deleteGlyph","power",true,true,null],
 ["sacrifice confirm","sacrificeGlyph","power",true,false,"SacrificeGlyphModal"],
 ["sacrifice forced","sacrificeGlyph","power",true,true,null],
 ["refine confirm","attemptRefineGlyph","power",true,false,"RefineGlyphModal"],
 ["refine forced","attemptRefineGlyph","power",true,true,null],
 ["refine disallowed","attemptRefineGlyph","reality",true,false,null]
])scenario("G040:"+label,()=>{
 const f=fixture(),actions=[],glyph={idx:7,type},sac={power:2};
 Object.assign(f.c,{player:{options:{confirmations:{glyphSacrifice:confirm,glyphRefine:confirm}},reality:{glyphs:{sac}}},Glyphs:{removeFromInventory:g=>actions.push(["remove",g.idx])},Pelle:{isDoomed:false},GameCache:{logTotalGlyphSacrifice:{invalidate:()=>actions.push(["invalidate"])}},AlchemyResource:{decoherence:{isUnlocked:false}},Ra:{unlocks:{unlockGlyphAlchemy:{canBeApplied:true}}}});
 vm.runInContext(read(glyphP).replace(/^import .*;$/gm,"").replace(/^export /gm,"")+"\nthis.H=GlyphSacrificeHandler;",f.c);
 const H=f.c.H;
 H.glyphSacrificeGain=()=>5;H.glyphRefinementGain=()=>3;H.glyphAlchemyResource=()=>({name:"probe",amount:4,cap:10});H.refineGlyph=g=>actions.push(["refine",g.idx]);
 const result=H[method](glyph,force);
 assert.equal(f.snap().current,expected);
 if(expected)assert.equal(actions.length,0);
 if(label==="cursed"||label==="delete forced") assert.deepEqual(actions,[["remove",7]]);
 if(label==="sacrifice forced"){assert.equal(sac.power,7);assert.deepEqual(actions,[["invalidate"],["remove",7]]);}
 if(label==="refine forced")assert.deepEqual(actions,[["refine",7]]);
 if(label==="refine disallowed")assert.equal(actions.length,0);
 return {modal:f.snap(),actions,sac,events:f.log,result:result??null};
});
function vueMethods(name,context){
 const f=fixture();Object.assign(f.c,context);const src=read("src/interfaz/componentes/modals/"+name+".vue").split("<script>")[1].split("</script>")[0];
 for(const m of src.matchAll(/^import (\w+) from /gm)) f.c[m[1]]=m[1];
 vm.runInContext(src.replace(/^import .*;$/gm,"").replace("export default","this.component ="),f.c);
 return {f,methods:f.c.component.methods};
}
scenario("wrapper:accept/cancel/close",()=>{
 const {f,methods}=vueMethods("ModalWrapperChoice",{}),out=[],instance={$emit:e=>out.push(e)};
 methods.doConfirm.call(instance);methods.doCancel.call(instance);methods.closeModal.call(instance);
 assert.deepEqual(out,["confirm","cancel"]);assert.deepEqual(f.log,["CLOSE_MODAL","CLOSE_MODAL","CLOSE_MODAL"]);
 return {emits:out,events:f.log};
});
scenario("wrapper:custom callbacks not automatic close",()=>{
 const {f,methods}=vueMethods("ModalWrapperChoice",{}),out=[],instance={confirmFn:()=>out.push("yes"),cancelFn:()=>out.push("no")};
 methods.doConfirm.call(instance);methods.doCancel.call(instance);assert.deepEqual(out,["yes","no"]);assert.deepEqual(f.log,[]);return {out,events:f.log};
});
scenario("G052/G062:confirm only disables requirement lock",()=>{
 const {methods}=vueMethods("UpgradeMechanicLockModal",{}),out=[];
 methods.disableLock.call({upgrade:{setMechanicLock:v=>out.push(v)}});assert.deepEqual(out,[false]);return out;
});
for(const [label,valid,points,expected] of [["valid",true,0,null],["refund",false,0,"MessageModal"],["rebuy",false,5,"MessageModal"]])scenario("G061:"+label,()=>{
 let actions=[];const snap=operation(D+"perks.js","checkPerkValidity",{player:{reality:{perks:[1]}},Perks:{find:()=>valid?{}:undefined,all:[1,2]},dev:{respecPerks:()=>actions.push("respec"),buyAllPerks:()=>actions.push("buyAll")},Currency:{perkPoints:{gte:x=>points>=x}}},f=>f.c.op());
 assert.equal(snap.current,expected);assert.deepEqual(actions,valid?[]:points?["respec","buyAll"]:["respec"]);return {snap,actions};
});
for(const disabledDim of [1,2,3,4,8])scenario("G002-A/G003:report suffix "+disabledDim,()=>{
 const f=fixture(),formats=[];f.c.formatX=(...a)=>{formats.push(["formatX",...a]);return "<X>";};f.c.formatInt=(...a)=>{formats.push(["formatInt",...a]);return "<I>";};
 const p="src/motor/simulacion/game.js",s=read(p),a=s.indexOf("function laitelaBeatText("),b=s.indexOf("\n}",a);assert.ok(a>=0&&b>a);
 vm.runInContext(s.slice(a,b+2)+"\nthis.op=laitelaBeatText;",f.c);let result=f.c.op(disabledDim);assert.ok(typeof result==="string");return {formats,result};
});
for(const [label,existing] of [["new",false],["already",true]])scenario("G001:"+label,()=>{
 const f=fixture(),player={speedrun:{isUnlocked:existing}};f.c.player=player;const s=read("src/motor/estado/core/speedrun.js"),a=s.indexOf("  unlock() {"),b=s.indexOf("\n  },",a);assert.ok(a>=0&&b>a);
 vm.runInContext("this.op={"+s.slice(a,b+4)+"}",f.c);f.c.op.unlock();assert.equal(player.speedrun.isUnlocked,true);assert.equal(f.snap().current,existing?null:"MessageModal");return {state:player.speedrun,modal:f.snap()};
});
const oldCount=results.length;
if(coverageMode)require(process.env.P11N_EXTENSION||"./corte-7c1-escenarios-adicionales.cjs")({fixture,scenario,read,operation,clean,assert,vm,P,R,D,U});
const output={scenarios:results.length,results};
if(coverageMode){
 assert.deepEqual({scenarios:oldCount,results:results.slice(0,oldCount)},baselineForCoverage.isolated);
 const all=baselineForCoverage.rows.flatMap(r=>r.sites.flatMap(s=>Array.from({length:s.count},(_,i)=>({id:r.id,key:r.id+":"+s.line+":"+(i+1),package:r.package,source:r.source,line:s.line,occurrence:i+1}))));
 assert.equal(new Set(all.map(s=>s.key)).size,75);
 output.coverage=all.map(s=>({...s,scenarios:[...(hitMap.get(s.key)||[])]}));
 output.covered=output.coverage.filter(s=>s.scenarios.length).length;
 assert.equal(output.covered,75,JSON.stringify(output.coverage.filter(s=>!s.scenarios.length)));
 if(candidateMode){
  const expected=JSON.parse(fs.readFileSync(process.env.P11N_COVERAGE||path.join(__dirname,"corte-7c1-cobertura.json"),"utf8"));
  assert.deepEqual(output.results.slice(65),expected.additionalResults);
  assert.deepEqual(output.coverage,expected.coverage);
 }
}
const flags=new Set(process.argv.slice(2));
if(flags.has("--verify-base")||flags.has("--compare")){
 const baseline=JSON.parse(fs.readFileSync(process.env.P11N_BASELINE||path.join(__dirname,"corte-7c1-linea-base.json"),"utf8"));
 assert.deepEqual(output,baseline.isolated);
 if(flags.has("--verify-base")){
  const crypto=require("node:crypto");
  for(const [p,sha] of Object.entries(baseline.blobs)){
   const data=fs.readFileSync(path.join(root,p));
   const actual=crypto.createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");
   assert.equal(actual,sha,p);
  }
  const counts={},ids=new Set();let total=0;
  for(const r of baseline.rows){
   assert.ok(!ids.has(r.id),r.id);ids.add(r.id);
   let count=0;
   for(const site of r.sites){
    const line=rawRead(r.source).split("\n")[site.line-1];
    const matches=[...line.matchAll(new RegExp("\\b"+r.symbol+"\\b","g"))].length;
    assert.equal(matches,site.count,r.id+":"+site.line);count+=matches;
   }
   assert.equal(count,r.refs);total+=count;counts[r.package]=(counts[r.package]||0)+count;
  }
  assert.equal(ids.size,38);assert.equal(total,75);assert.deepEqual(counts,baseline.counts);
 }
}
console.log(JSON.stringify(output,null,2));
