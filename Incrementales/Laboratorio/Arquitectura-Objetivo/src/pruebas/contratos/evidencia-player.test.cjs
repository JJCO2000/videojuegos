const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),Module=require("node:module");
const {manifest,reverseEvidence}=require("./revertir-evidencia-player.cjs");
const root=path.resolve(__dirname,"../../..");
const key=Object.keys(process.binding("natives")).find(k=>k.endsWith("/acorn/dist/acorn"));const m=new Module(key);m._compile(process.binding("natives")[key],key+".js");
function file(p,old=false){const s=old?reverseEvidence(root,"src/"+p):fs.readFileSync(path.join(root,"src",p),"utf8");return {s,ast:m.exports.parse(s,{ecmaVersion:"latest",sourceType:"module"})};}
function find(n,p){if(!n||typeof n!=="object")return;if(p(n))return n;for(const v of Object.values(n)){if(Array.isArray(v)){for(const x of v){const hit=find(x,p);if(hit)return hit;}}else if(v?.type){const hit=find(v,p);if(hit)return hit;}}}
const frag=(f,n)=>{assert(n);return f.s.slice(n.start,n.end);};
const fun=(f,name)=>find(f.ast,n=>n.type==="FunctionDeclaration"&&n.id.name===name);
const obj=(f,name)=>find(f.ast,n=>n.type==="VariableDeclarator"&&n.id.name===name).init;
const prop=(n,name)=>n.properties.find(p=>(p.key?.name??p.key?.value)===name);
const compile=(f,p,c)=>vm.runInContext("(function"+frag(f,p.value)+")",c);
const calc=(s,c)=>vm.runInContext(s,c);
const gamePath="motor/simulacion/game.js",ensPath="sistemas/progresion/niveles/core/celestials/enslaved.js",ecPath="sistemas/progresion/desbloqueos/core/eternity-challenge.js",dilPath="sistemas/progresion/prestigio/core/dilation.js",realPath="sistemas/progresion/prestigio/core/reality.js",autoPath="sistemas/automatizacion/ejecucion/core/automator/automator-backend.js";
const plain=v=>JSON.parse(JSON.stringify(v));
const math=Object.create(Math);math.clampMin=(a,b)=>Math.max(a,b);math.clampMax=(a,b)=>Math.min(a,b);
function gameBlock(f,needle){return frag(f,find(fun(f,"gameLoop"),n=>n.type==="IfStatement"&&frag(f,n.test).includes(needle)));}
test("EVID-01: historical patches reverse to exact predecessor blobs",()=>{for(const e of manifest.files)reverseEvidence(root,e.path);});
test("EVID-02 DW-047/061: clock coordination, storage cap and hint timing",()=>{
 const f=file(gamePath),owner=file(ensPath);
 assert.match(owner.s,/get canTickHintTimer\(\)[\s\S]*?!EnslavedProgress\.hintsUnlocked\.hasProgress/);
 const state={stored:90,hintUnlockProgress:0},events=[],E={isStoringGameTime:true,timeCap:100,canTickHintTimer:true,isRunning:false,quotes:{hintUnlock:{show:()=>events.push("quote")}}};
 const c=vm.createContext({Math:math,player:{celestials:{enslaved:state}},Enslaved:E,fixedSpeedActive:false,diff:5,realDiff:1000,speedFactor:9,
 getGameSpeedupFactor:arg=>arg?4:2,GAME_SPEED_EFFECT:{},Ra:{unlocks:{improvedStoredTime:{effects:{gameTimeAmplification:{effectOrDefault:()=>2}}}}},TimeSpan:{fromHours:h=>({totalMilliseconds:h*3600000})},
 EnslavedProgress:{hintsUnlocked:{giveProgress(){events.push("progress");E.canTickHintTimer=false;}}}});
 const store=gameBlock(f,"isStoringGameTime"),hint=gameBlock(f,"canTickHintTimer");
 calc(store,c);assert.equal(state.stored,100);assert.equal(E.currentBlackHoleStoreAmountPerMs,2);assert.equal(c.speedFactor,2);
 state.stored=5;c.fixedSpeedActive=true;calc(store,c);assert.equal(state.stored,5);
 calc(hint,c);assert.equal(state.hintUnlockProgress,400);E.isRunning=true;calc(hint,c);assert.equal(state.hintUnlockProgress,1400);
 state.hintUnlockProgress=18000000-1000;calc(hint,c);assert.deepEqual(events,["progress","quote"]);calc(hint,c);assert.equal(state.hintUnlockProgress,18000000);
});
test("EVID-03 DW-059/060: EC timer consumed in tick and free ticks never removed by production",()=>{
 const f=file(gamePath),ec=file(ecPath),owner=file("sistemas/produccion/multiplicadores/core/tickspeed.js"),reset=file("sistemas/progresion/prestigio/core/eternity.js");
 const p={reality:{lastAutoEC:700,autoEC:true},totalTickGained:4};let completions=0;
 const c=vm.createContext({Math:math,player:p,realDiff:700,Perk:{autocompleteEC1:{canBeApplied:true}},TimeDimension:()=>({amount:{gt:()=>false}}),RealityUpgrade:()=>({isLockingMechanics:false}),ImaginaryUpgrade:()=>({isLockingMechanics:false}),Pelle:{isDisabled:()=>false},Ra:{unlocks:{instantECAndRealityUpgradeAutobuyers:{canBeApplied:false}}},Currency:{timeShards:{value:1}},FreeTickspeed:{fromShards:()=>({newAmount:10})}});
 const block=gameBlock(f,"Perk.autocompleteEC1.canBeApplied");
 const tick=compile(ec,prop(prop(obj(ec,"EternityChallenges"),"autoComplete").value,"tick"),c);
 const next={addCompletion:()=>completions++};const state={interval:1000,get nextChallenge(){return next;}};
 calc(block,c);tick.call(state);assert.equal(completions,1);assert.equal(p.reality.lastAutoEC,400);
 p.reality.autoEC=false;c.realDiff=2000;calc(block,c);tick.call(state);assert.equal(p.reality.lastAutoEC,1000);assert.equal(completions,1);
 const code=frag(f,fun(f,"gameLoop"));const ticks=code.match(/const gain = Math\.clampMin\(FreeTickspeed\.fromShards[^\n]+\n\s*player\.totalTickGained \+= gain;/)[0];
 calc("{"+ticks+"}",c);assert.equal(p.totalTickGained,10);c.FreeTickspeed.fromShards=()=>({newAmount:3});calc("{"+ticks+"}",c);assert.equal(p.totalTickGained,10);
 assert(code.indexOf("lastAutoEC += realDiff")<code.indexOf("EternityChallenges.autoComplete.tick()"));
 assert.match(reset.s,/player\.totalTickGained = 0;/);assert.match(owner.s,/fromShards\(shards\)/);assert.match(owner.s,/this\.multToNext =/);
});
test("EVID-04 DW-073–076: same tick updates base, next threshold and softcapped total in order",()=>{
 const f=file(gamePath);class D{constructor(x){this.x=Number(x instanceof D?x.x:x)}dividedBy(x){return new D(this.x/x)}pow(x){return new D(this.x**x)}times(x){return new D(this.x*Number(x instanceof D?x.x:x))}static log(a,b){return Math.log(a.x)/Math.log(b)}}
 const p={dilation:{baseTachyonGalaxies:0,nextThreshold:0,totalTachyonGalaxies:0}},up={doubleGalaxies:2,galaxyMultiplier:{effectValue:3}};
 const c=vm.createContext({Math,Decimal:D,DC:{E3:new D(1000)},player:p,Effects:{max:(...a)=>Math.max(...a)},DilationUpgrade:up,getTachyonGalaxyMult:()=>2,Currency:{dilatedTime:{value:new D(1000*2**6)}}});
 const run=calc("("+frag(f,fun(f,"updateTachyonGalaxies"))+")",c);run();assert.equal(p.dilation.baseTachyonGalaxies,7);assert.equal(p.dilation.nextThreshold.x,128000);assert.equal(p.dilation.totalTachyonGalaxies,42);
 p.dilation.baseTachyonGalaxies=600;c.Currency.dilatedTime.value=new D(1000);run();assert.equal(p.dilation.baseTachyonGalaxies,600);assert.equal(p.dilation.totalTachyonGalaxies,3300);
 assert.match(file(dilPath).s,/player\.dilation\.baseTachyonGalaxies = 0;/);assert.match(file(realPath).s,/player\.dilation\.baseTachyonGalaxies = 0;/);
});
test("EVID-05 DW-439/445: bulk purchase and snapshot restoration are distinct domain transactions",()=>{
 const f=file(dilPath),p={dilation:{upgrades:new Set(),rebuyables:{2:37,3:1},baseTachyonGalaxies:9,totalTachyonGalaxies:18,nextThreshold:2000}},calls=[];
 const c=vm.createContext({Math:math,player:p,GameEnd:{creditsEverClosed:false},Currency:{dilatedTime:{value:100,lt:()=>false,subtract:x=>calls.push(["cost",x]),reset:()=>calls.push(["reset"])},tachyonParticles:{multiply:x=>calls.push(["TP",x])}},
 Decimal:{affordGeometricSeries:()=>({toNumber:()=>10}),sumGeometricSeries:(n,initial,ratio,already)=>100*n,pow:Math.pow},DC:{E3:1000},Perk:{bypassTGReset:{isBought:false},retroactiveTP1:2,retroactiveTP2:1,retroactiveTP3:1,retroactiveTP4:1},Pelle:{isDoomed:false,isDisabled:()=>false},Enslaved:{isRunning:false},Effects:{max:Math.max},RebuyableMechanicState:class{constructor(config){this.config=config;this.id=config.id;}get cost(){return 1;}}});
 const cls=find(f.ast,n=>n.type==="ClassDeclaration"&&n.id.name==="RebuyableDilationUpgradeState");
 calc("this.Upgrade="+frag(f,cls),c);const C=c.Upgrade;
 c.DilationUpgrade={galaxyThreshold:new C({id:2,purchaseCap:38,initialCost:1,increment:2}),tachyonGain:new C({id:3,purchaseCap:100,initialCost:1,increment:2})};
 const name=obj(f,"DIL_UPG_NAMES");calc("const DIL_UPG_NAMES="+frag(f,name)+";"+frag(f,fun(f,"buyDilationUpgrade")),c);
 c.DilationUpgrade.galaxyThreshold.purchase(5);assert.equal(p.dilation.rebuyables[2],38);assert.deepEqual(calls,[["cost",100],["reset"]]);assert.equal(p.dilation.totalTachyonGalaxies,0);assert.equal(p.dilation.nextThreshold,1000);
 c.DilationUpgrade.galaxyThreshold.purchase(1);assert.equal(calls.length,2);
 c.DilationUpgrade.tachyonGain.purchase(3);assert.equal(p.dilation.rebuyables[3],4);assert.deepEqual(calls.slice(2),[["cost",300],["TP",8]]);
 c.DilationUpgrade.tachyonGain.boughtAmount=1;assert.equal(p.dilation.rebuyables[3],1);assert.equal(calls.length,4);
 assert.match(file("sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js").s,/DilationUpgrades\.fromId\(id\)\.boughtAmount = undoData\.dilationRebuyables\[id\]/);
});
function automator(old){
 const f=file(autoPath,old),p={timestudy:{presets:Array.from({length:6},()=>({name:"",studies:""}))}},calls=[];
 const c=vm.createContext({player:p,GameSaveSerializer:{decodeText:x=>x},AutomatorData:{createNewScript:(...a)=>calls.push(["script",...a])}});
 if(!old){
  const owner=fs.readFileSync(path.join(root,"src/sistemas/progresion/desbloqueos/core/time-studies/time-study-presets.js"),"utf8");
  calc(owner.replace("export const TimeStudyPresets","const TimeStudyPresets"),c);
 }
 const o=obj(f,"AutomatorBackend"),b={};for(const k of ["serializeAutomatorData","deserializeAutomatorData","parseFullScriptData","importFullScriptData"])b[k]=compile(f,prop(o,k),c);
 b.initializeFromSave=()=>calls.push(["init"]);b.modifyConstant=(...a)=>calls.push(["const",...a]);
 return {p,calls,b,encode:presets=>b.serializeAutomatorData(["script",presets,"","wait 1s"])};
}
test("EVID-06 DW-124: old malformed import expands slots, fixed parser rejects before side effects",()=>{
 const old=automator(true);old.b.importFullScriptData(old.encode("6:x:1"),{presets:false,constants:false});assert.equal(old.p.timestudy.presets.length,7);
 const a=automator(false),before=plain(a.p);
 for(const invalid of ["6:x:1","-1:x:1","1.5:x:1","NaN:x:1",":x:1","0:x","0:x:1*0:y:2","0:x:1*8:y:2"]){
  assert.equal(a.b.parseFullScriptData(a.encode(invalid)),null,invalid);
  assert.equal(a.b.importFullScriptData(a.encode(invalid),{presets:false,constants:false}),false);
  assert.deepEqual(plain(a.p),before);assert.deepEqual(a.calls,[]);
 }
 for(let i=0;i<6;i++){
  const snapshot=plain(a.p.timestudy.presets);a.b.importFullScriptData(a.encode(i+":x:1"),{presets:false,constants:false});
  snapshot[i]={name:"x",studies:"1"};assert.deepEqual(plain(a.p.timestudy.presets),snapshot);
 }
 const snapshot=plain(a.p);a.b.importFullScriptData(a.encode("2:y:2"),{presets:true,constants:false});assert.deepEqual(plain(a.p),snapshot);
});
function batch(old,low,toGenerate=8){
 const f=file(realPath,old),cache=file("motor/estado/core/cache.js"),glyph=file("sistemas/produccion/multiplicadores/core/glyphs/glyph-purge-handler.js");
 const sac={power:1,time:3,effarig:9},p={reality:{glyphs:{sac}}};
 const c=vm.createContext({Math:math,player:p,BASIC_GLYPH_TYPES:["power","time","effarig"],generatedTypes:["power","time","effarig"],EffarigUnlock:{reality:{isUnlocked:false}},AutoGlyphProcessor:{scoreMode:low?0:1},AUTO_GLYPH_SCORE:{LOWEST_SACRIFICE:0},glyphSample:{toGenerate,totalStats:{count:8},sampleStats:[{type:"power",count:2},{type:"time",count:6}]},glyphsToSample:8,sampleFromStats:(stats,n)=>stats===c.glyphSample.totalStats?n:n});
 const lazy=find(cache.ast,n=>n.type==="ClassDeclaration"&&n.id.name==="Lazy");calc("this.Lazy="+frag(cache,lazy),c);
 const getter=prop(obj(glyph,"GlyphSacrificeHandler"),"logTotalSacrifice");const get=compile(glyph,getter,c);
 let calls=0;const L=new c.Lazy(()=>get());const orig=L.invalidate.bind(L);L.invalidate=()=>{calls++;orig();};c.GameCache={logTotalGlyphSacrifice:L};const prior=L.value;
 const cb=find(fun(f,"beginProcessReality"),n=>n.type==="Property"&&n.key?.name==="then");calc("("+frag(f,cb.value)+")",c)();
 return {sac,prior,current:L.value,fresh:get(),calls};
}
test("EVID-07 DW-515/516: both sampled branches retain allocation and invalidate a primed cache once",()=>{
 for(const low of [true,false]){
  const old=batch(true,low),now=batch(false,low);
  assert.deepEqual(now.sac,old.sac);assert.notEqual(old.current,old.fresh);assert.equal(now.current,now.fresh);assert.equal(now.calls,1);
  assert.deepEqual(now.sac,low?{power:6,time:6,effarig:9}:{power:3,time:9,effarig:9});
 }
 const skip=batch(false,true,0);assert.equal(skip.calls,0);assert.equal(skip.current,skip.prior);
});
