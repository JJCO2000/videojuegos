const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=process.argv[2], read=p=>fs.readFileSync(path.join(root,"src",p),"utf8");
const get=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);};
const out={scope:"Controlled execution of original source excerpts; not real browser, Decimal or notation engine; no source writes."};
const sac=read("sistemas/progresion/prestigio/core/sacrifice.js");
let flags={},triad=1,exp;
const studySource=read("datos/dominios/progresion/core/secret-formula/eternity/time-studies/normal-time-studies.js"),triadText=get(studySource,"    id: 304,","\n];");
assert.match(triadText,/effect: 2,/);
const achievementSource=read("datos/dominios/progresion/core/secret-formula/achievements/normal-achievements.js");
const achEffects=Object.fromEntries([32,57,88].map(id=>{const part=get(achievementSource,"    id: "+id+",","    id: ");const result=part.match(/effect: (0\.\d+)/);assert(result,id);return [id,Number(result[1])]}));
assert.deepEqual(achEffects,{32:.1,57:.1,88:.1});
assert.match(get(studySource,"    id: 228,","    id: 231,"),/effect: 0.2/);
const ach=n=>({isEffectActive:!!flags[n],config:{effect:achEffects[n]}});
const study=n=>n===304?{effectOrDefault:()=>triad}:{isEffectActive:!!flags[n],config:{effect:.2}};
const ctx=vm.createContext({NormalChallenge:()=>({isRunning:!!flags.c8}),InfinityChallenge:()=>({isCompleted:!!flags.ic2}),Achievement:ach,TimeStudy:study,Effects:{sum:(...e)=>e.reduce((s,x)=>s+(x.isEffectActive?x.config.effect:0),0)},formatInt:String,formatPow:x=>{exp=x;return "^"+x}});
vm.runInContext("class Sacrifice {"+get(sac,"  static getSacrificeDescription(changes)","  static get nextBoost()")+"};this.S=Sacrifice;",ctx);
let matched=0,doubled=0;const examples=[];
for(const mode of ["normal","C8","IC2"])for(let mask=0;mask<16;mask++) {
 flags={c8:mode==="C8",ic2:mode==="IC2",32:!!(mask&1),57:!!(mask&2),88:!!(mask&4),228:!!(mask&8)};
 for(triad of [1,2]){
  exp=1;const text=ctx.S.getSacrificeDescription({}),actual=ctx.S.sacrificeExponent,shown=exp;
  assert(Math.abs(actual-shown*triad)<1e-9);
  assert(triad===1?Math.abs(actual-shown)<1e-9:Math.abs(actual-shown)>1e-12);
  if(triad===1)matched++;else doubled++;
  if(mask===0)examples.push({mode,triad,description:text,displayedExponent:shown,effectiveExponent:actual});
 }
}
flags={};triad=1;exp=1;const no=ctx.S.getSacrificeDescription({Achievement32:false});exp=1;const yes=ctx.S.getSacrificeDescription({Achievement32:true});assert.notEqual(no,yes);assert.equal(ctx.S.sacrificeExponent,2);
out.sacrifice={cases:matched+doubled,matchedWithoutTriad:matched,differWithTriad:doubled,examples,hypothetical:{before:no,after:yes,effectiveExponent:ctx.S.sacrificeExponent},fixtureEffects:achEffects,actualDataTriadFactor:2};
const D=n=>({n,plus(x){return D(n+x)},pow(x){return D(n**x)},max(x){return D(Math.max(n,x))}});
const num=x=>typeof x==="number"?x:x.n;let args=[];
const pctx=vm.createContext({DC:{D1:D(1)},Currency:{infinityPoints:{value:D(99)},eternityPoints:{value:D(999)}},PelleRifts:{chaos:{milestones:[null,{canBeApplied:true}]},vacuum:{percentage:.25,name:"vacuum"}},player:{challenge:{eternity:{current:0}},dilation:{totalTachyonGalaxies:4}},Decimal:{pow:(n,p)=>D(n**p)},TextPresentation:{wordCycle:s=>s},formatX:x=>{args.push(num(x));return String(num(x))},formatPercents:x=>{args.push(x);return String(x)}});
const pelle=read("sistemas/progresion/niveles/core/celestials/pelle/pelle.js");
vm.runInContext("this.P={isDoomed:true,activeGlyphType:null,"+get(pelle,"  get specialGlyphEffect()","  get remnantRequirementForDilation()")+"};",pctx);
let comparisons=[];for(const type of ["infinity","time","replication","dilation","power","companion"]){pctx.P.activeGlyphType=type;args=[];const effect=pctx.P.specialGlyphEffect;const shown=args[0],applied=num(effect[type]);assert(Math.abs((["power","companion"].includes(type)?1+shown:shown)-applied)<1e-9);comparisons.push({type,shown,applied});}
pctx.P.activeGlyphType="infinity";pctx.player.challenge.eternity.current=9;args=[];assert.equal(num(pctx.P.specialGlyphEffect.infinity),1);assert.equal(args[0],1);
pctx.player.challenge.eternity.current=0;pctx.P.activeGlyphType="time";args=[];pctx.P.getSpecialGlyphEffectDescription("infinity");assert(args[0]>1);assert.equal(num(pctx.P.specialGlyphEffect.infinity),1);
pctx.P.isDoomed=false;pctx.P.activeGlyphType="power";args=[];assert.equal(pctx.P.specialGlyphEffect.power,1);assert.equal(args[0],.02);
out.pelle={active:comparisons,ecAbove8:"identity in description and effect",hypotheticalInactive:"potential description differs from applied identity",locked:"description still shows potential",differentIntent:true};
const game=read("motor/simulacion/game.js"),format=read("interfaz/proyecciones/core/format.js");
const mc={player:{challenge:{eternity:{current:1}},dilation:{active:false},celestials:{pelle:{doomed:false}},records:{recentEternities:Array.from({length:10},()=>[]) }},EternityChallenge:()=>({completions:2,maxCompletions:5}),DC:{D0:0},getTachyonGain:()=>7,GameCache:{averageRealTimePerEternity:{invalidate:()=>invalidations++}},GameEnd:{endState:0},END_STATE_MARKERS:{END_NUMBERS:4.2,FADE_AWAY:2.5},Notations:{current:{name:"Standard",isPainful:true,format:v=>"N"+v}}};
let invalidations=0;mc.window=mc;const mctx=vm.createContext(mc);vm.runInContext(format+"\n"+get(game,"export function addEternityTime","export function resetEternityRuns").replace("export function","function"),mctx);
const records=[];for(const [ec,dil,name,doomed,end,expected] of [[1,false,"Standard",false,0,"Eternity Challenge 1 (2/5)"],[1,true,"Standard",false,0,"Dilated EC 1 (2/5)"],[0,true,"Standard",false,0,"Time Dilation"],[0,false,"Standard",false,0,""],[1,false,"FixturePainful",false,0,"Eternity Challenge 1 (N2/N5)"],[1,false,"Standard",true,5,"Eternity Challenge 1 (END/END)"]]){
 mc.player.challenge.eternity.current=ec;mc.player.dilation.active=dil;mc.Notations.current.name=name;mc.player.celestials.pelle.doomed=doomed;mc.GameEnd.endState=end;
 mctx.addEternityTime(11,12,13,14);const r=JSON.parse(JSON.stringify(mc.player.records.recentEternities[0]));assert.deepEqual(r,[11,12,13,14,expected,dil?7:0]);assert.equal(mc.player.records.recentEternities.length,10);records.push({ec,dil,name,doomed,end,row:r});
}
assert.equal(invalidations,6);out.history={rows:records,invalidations,roundTrip:"JSON only, not real storage serializer"};
const reality=read("sistemas/progresion/prestigio/core/reality.js"),entry=get(reality,"      asyncEntry: doneSoFar => {","      then: () => {");
const end=read("sistemas/progresion/niveles/core/celestials/pelle/game-end.js");
const jc=vm.createContext({ui:{$viewModel:{modal:{progressBar:undefined}}},GameIntervals:{stop:()=>jtrace.push("stop"),start:()=>jtrace.push("start")},formatInt:String,Ra:{unlocks:{unlockGlyphAlchemy:{canBeApplied:true}}},player:{isGameEnd:false}});
const jtrace=[];vm.runInContext("const glyphsToProcess=20002,glyphsToSample=10000;const progress={maxIter:glyphsToProcess,remaining:20000};const glyphSample={toGenerate:0};let fastToggle=false;this.cfg={"+entry+"};this.snapshot=()=>({progress:{...progress},fastToggle,glyphSample:{...glyphSample}});"+end.replace(/^export /gm,"")+";this.G=GameEnd;",jc);
Object.defineProperty(jc.G,"endState",{get:()=>1});
jc.cfg.asyncEntry(2);const bar=jc.ui.$viewModel.modal.progressBar;assert.equal(bar.max,20002);assert.equal(bar.current,2);
jc.G.gameLoop(1000);assert.equal(jc.player.isGameEnd,false);assert.equal(jc.G.additionalEnd,0);
const normal={max:bar.max,current:bar.current,quick:bar.buttons[0].condition(2,20002),infoHasBothCounts:bar.info().includes("20002")&&bar.info().includes("10000")};assert(normal.quick&&normal.infoHasBothCounts);
assert.equal(bar.buttons[0].condition(10002,20002),false);
bar.buttons[0].click();const quick=JSON.parse(JSON.stringify(jc.snapshot()));assert.equal(quick.progress.remaining,10000);assert.equal(bar.max,10002);assert(quick.fastToggle);
jc.cfg.asyncProgress(3000);assert.equal(bar.current,3000);bar.buttons[1].click();const skip=JSON.parse(JSON.stringify(jc.snapshot()));assert.equal(skip.progress.remaining,0);assert.equal(skip.progress.maxIter,2);
jc.cfg.asyncExit();assert.equal(jc.ui.$viewModel.modal.progressBar,undefined);jc.G.gameLoop(1000);assert(jc.player.isGameEnd);assert.equal(jc.G.additionalEnd,.05);assert.deepEqual(jtrace,["stop","start"]);
out.progress={normal,quick,skip,intervals:jtrace,endPausedWhileBar:true,endResumesAfterExit:true,scope:"Actual callbacks and GameEnd method; controlled iteration/progress, not actual Async sampling, real modal or RNG"};
const ra=read("sistemas/progresion/niveles/core/celestials/ra/ra.js");
let theme=false,black=false,unlock=false;
const colors=vm.createContext({Theme:{current:()=>({isDark:()=>theme})},CosmeticGlyphTypes:{time:{get currentColor(){return {bg:black?"black":"white"}}}}});
vm.runInContext("this.G={isAdded:()=>"+ "false" +",isEmpowered:()=>false,isBoosted:()=>false,"+get(ra,"  baseAdditionColor(","\n};")+"};",colors);
Object.assign(colors.G,{isAdded:()=>unlock,isEmpowered:()=>unlock,isBoosted:()=>unlock});
const colorCases=[];for(theme of [false,true])for(black of [false,true])for(unlock of [false,true]){
 const base=[colors.G.baseAdditionColor(),colors.G.baseEmpowermentColor(),colors.G.baseBoostColor()];
 const glyph=[colors.G.getAdditionColor("time"),colors.G.getEmpowermentColor("time"),colors.G.getBoostColor("time")];
 assert.deepEqual(base,theme?["#CCCCCC","#EEEE30","#60DDDD"]:["black","#C6C610","#28BDBD"]);
 assert.deepEqual(glyph,unlock?(black?["#CCCCCC","#EEEE30","#60DDDD"]:["black","#C6C610","#28BDBD"]):[undefined,undefined,undefined]);
 colorCases.push({theme,black,unlock,base,glyph});
}out.colors={cases:colorCases,scope:"Controlled theme, glyph palette and unlock guards; actual six accessor bodies."};
console.log(JSON.stringify(out,null,2));
