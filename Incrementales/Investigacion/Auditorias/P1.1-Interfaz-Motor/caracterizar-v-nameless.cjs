const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const read=p=>fs.readFileSync(path.join(root,"src",p),"utf8");
const v=read("sistemas/progresion/niveles/core/celestials/V.js"),e=read("sistemas/progresion/niveles/core/celestials/enslaved.js"),bit=read("sistemas/progresion/desbloqueos/core/game-mechanics/bit-upgrade-state.js");
assert.equal((v.match(/GameUI\.notify\.success\(/g)||[]).length,3);
assert.equal((e.match(/GameUI\.notify\.(success|error)\(/g)||[]).length,2);
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j);};
const code=slice(v,"class VRunUnlockState","/**\n * @param {number} id")+slice(v,"export const V =","EventHub.logic.on").replace("export const","const")+slice(e,"export const Enslaved =","export const EnslavedProgress").replace("export const","const");
const cases=[];
function run(kind,opt={}){
 const {value=0,record=0,tiers=0,hard=false,condition=true,bits=0,eligible=true,hint=false,progress=false,mode=1,errors=0,fault=""}=opt;
 const vd={runUnlocks:Array(9).fill(0),goalReductionSteps:Array(9).fill(0),runRecords:Array(9).fill(0),runGlyphs:Array.from({length:9},()=>[]),unlockBits:bits,run:true},idx=hard?7:1;vd.runUnlocks[idx]=tiers;vd.runRecords[idx]=record;
 const ed={run:false,hasSecretStudy:true,feltEternity:true,hintBits:hint?4:0,progressBits:progress?4:0,zeroHintTime:864000000},state={v:vd,e:ed,space:vd.runUnlocks[idx]*(hard?2:1),mode};
 const before=JSON.parse(JSON.stringify(state)),trace=[],sentinel=Error("D sentinel");
 const snap=()=>JSON.parse(JSON.stringify(state));const emit=(type,...args)=>{trace.push({type,args,state:snap()});if(type===fault)throw sentinel;};
 const notify={success(...a){assert.equal(this,notify);emit("success",...a);},error(...a){assert.equal(this,notify);emit("error",...a);}};
 class GameMechanicState{constructor(config){this.config=config;this.id=config.id;}}
 const modelQuotes={v:{all:[{requirement:true,show(){emit("tierQuote");}},{requirement:false,show(){emit("unexpectedQuote");}}],unlock:{show(){emit("unlockQuote");}}},enslaved:{startRun:{show(){emit("startQuote");}}}};
 const ctx=vm.createContext({GameMechanicState,player:{celestials:{v:vd,enslaved:ed}},Quotes:modelQuotes,GameUI:{notify},Decimal:{gte:(x,y)=>x>=y},Glyphs:{active:[{id:7},null],copyForRecords(a){emit("copy",a.map(g=>g.id));return a.map(g=>({id:g.id}));}},Pelle:{isDoomed:false},Ra:{unlocks:{unlockHardV:{isUnlocked:hard}}},VUnlocks:{vAchievementUnlock:{id:0},shardReduction:{canBeApplied:false}},TimeSpan:{fromDays:n=>({totalMilliseconds:n*86400000})},GameDatabase:{},clearCelestialRuns(){emit("clear");ed.run=false;vd.run=false;},AutomatorData:{recalculateErrors(){emit("recalc");},currentErrors(){emit("errors");return Array(errors).fill("test");}},AutomatorBackend:{state:{get mode(){return state.mode;}},stop(){emit("stop");state.mode=0;}},AUTOMATOR_MODE:{RUN:1},formatInt(n){emit("format",n);return String(n);}});
 vm.runInContext("Math.clamp=(x,l,h)=>Math.min(Math.max(x,l),h);"+bit.replace(/^import .*;\n/gm,"").replace("export class","class")+code+"\nthis.V=V;this.Enslaved=Enslaved;this.VRunUnlockState=VRunUnlockState;this.VUnlockState=VUnlockState;this.EnslavedProgressState=EnslavedProgressState;",ctx);
 Object.defineProperty(ctx.V,"spaceTheorems",{get:()=>state.space,set:n=>{state.space=n;}});
 let thrown=false;try{
  if(kind==="N12")new ctx.VRunUnlockState({id:idx,name:"fixture",values:[10,20,30],currentValue:()=>value,condition:()=>condition,shardReduction:()=>0,maxShardReduction:()=>0,isHard:hard}).tryComplete();
  if(kind==="N13")new ctx.VUnlockState({id:1,description:()=>{emit("description");return "fixture unlock";},requirement:()=>eligible}).unlock();
  if(kind==="N14")ctx.V.unlockCelestial();
  if(kind==="N15")ctx.Enslaved.initializeRun();
  if(kind==="N16")new ctx.EnslavedProgressState({id:2}).giveProgress();
 }catch(err){assert.equal(err,sentinel);thrown=true;}
 const actual=snap(),expected=JSON.parse(JSON.stringify(before)),tr=[];
 const push=(type,...args)=>{tr.push({type,args,state:JSON.parse(JSON.stringify(expected))});if(type===fault)throw sentinel;};let expThrow=false;
 try{
  if(kind==="N12"){if(condition&&value>=record){expected.v.runRecords[idx]=value;push("copy",[7]);expected.v.runGlyphs[idx]=[{id:7}];}while(expected.v.runUnlocks[idx]<3&&expected.v.runRecords[idx]>=[10,20,30][expected.v.runUnlocks[idx]]){let n=++expected.v.runUnlocks[idx];push("format",n);push("success","You have unlocked V-Achievement\n        'fixture' tier "+n);expected.space=n*(hard?2:1);push("tierQuote");}}
  if(kind==="N13"&&eligible&&!(bits&2)){expected.v.unlockBits|=2;push("description");push("success","fixture unlock");}
  if(kind==="N14"){expected.v.unlockBits|=1;push("success","You have unlocked V, The Celestial Of Achievements!",10000);push("unlockQuote");}
  if(kind==="N15"){push("clear");expected.e.run=false;expected.v.run=false;expected.e.run=true;expected.e.hasSecretStudy=false;expected.e.feltEternity=false;push("recalc");if(mode===1){push("errors");if(errors){push("stop");expected.mode=0;push("error","This Reality forbids Black Holes! (Automator stopped)");}}push("startQuote");}
  if(kind==="N16"){if(hint&&!progress){expected.e.zeroHintTime-=Math.log(2)/Math.log(3)*86400000;push("success","You found a crack in The Nameless Ones' Reality!",10000);}expected.e.progressBits|=4;}
 }catch(err){assert.equal(err,sentinel);expThrow=true;}
 assert.equal(thrown,expThrow);assert.deepEqual(actual,expected);assert.deepEqual(trace,tr);
 cases.push({kind,opt,before,after:actual,trace,thrown});
}
for(const value of [0,9,10,20,30,40])for(const condition of [false,true])run("N12",{value,condition});
for(const opt of [{record:20,value:10},{record:20,value:20,tiers:1},{value:30,hard:true},{value:30,fault:"success"},{value:30,fault:"tierQuote"},{value:30,fault:"copy"},{value:30,fault:"format"},{record:30,tiers:3,value:30}])run("N12",opt);
for(const eligible of [false,true])for(const bits of [0,2])run("N13",{eligible,bits});
for(const fault of ["description","success"])run("N13",{fault});
for(const bits of [0,1])for(const fault of ["","success","unlockQuote"])run("N14",{bits,fault});
for(const mode of [0,1,2])for(const errors of [0,1,2])run("N15",{mode,errors});
for(const fault of ["clear","recalc","errors","stop","error","startQuote"])run("N15",{mode:1,errors:1,fault});
for(const hint of [false,true])for(const progress of [false,true])run("N16",{hint,progress});
run("N16",{hint:true,fault:"success"});
for(const c of cases)console.log("D_ISOLATED "+JSON.stringify(c));
console.log("D_ISOLATED_COUNT "+cases.length);
