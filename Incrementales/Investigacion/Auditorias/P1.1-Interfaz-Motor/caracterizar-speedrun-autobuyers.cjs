// H/J baseline: loads the original three source modules into an isolated VM; doubles only external authorities.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2],read=p=>fs.readFileSync(path.join(root,"src",p),"utf8");
const strip=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export class ","class ").replaceAll("export const ","const ");
const speeds=read("motor/estado/core/speedrun.js");
const auto=read("sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js");
const ad=read("sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js");
const plain=x=>JSON.parse(JSON.stringify(x));
const cases=[];
for(const active of [false,true])for(const record of [0,777])for(const requirement of [false,true])for(const time of [0.49,0.5,1234.875])for(const fault of [false,true]){
 const trace=[],records=[0,record,99],sentinel=Error("HJ sentinel");
 const notify={success(...args){assert.equal(this,notify);trace.push(["success",args,[...records]]);if(fault)throw sentinel;}};
 const config={id:1,name:"test milestone",checkRequirement(...args){trace.push(["requirement",args]);return requirement;}};
 const ctx=vm.createContext({player:{speedrun:{records,isActive:active},records:{realTimePlayed:time}},GameUI:{notify},GameDatabase:{speedrunMilestones:[config]},GameMechanicState:class{constructor(c){this.config=c}registerEvents(){}static createAccessor(d){return new this(d[0])}}});
 vm.runInContext(strip(speeds)+"\nthis.subject=SpeedrunMilestones;",ctx);
 const step=()=>{let error=null;try{ctx.subject.tryComplete("fixture");}catch(e){assert.equal(e,sentinel);error=e.message;}return {after:[...records],trace:plain(trace.splice(0)),error};};
 const first=step(),retry=step();
 let exp=record;
 const expected=()=>{const events=[["requirement",["fixture"]]];let error=null;if(requirement&&active&&exp===0){exp=Math.round(time);events.push(["success",["Speedrun Milestone Reached: test milestone"],[0,exp,99]]);if(fault)error=sentinel.message;}return {after:[0,exp,99],trace:events,error};};
 assert.deepEqual(first,expected());assert.deepEqual(retry,expected());
 cases.push({kind:"speedrun",active,record,requirement,time,fault,first,retry});
}
for(const kind of ["bulk","interval"])for(const value of (kind==="bulk"?[1,300,512]:[100,101,1000]))for(const balance0 of [2,3,20])for(const mode of (kind==="bulk"?["normal","unlimited"]:["paid","free","speedUpgrade"]))for(const fault of ["none","purchase","achievement","update"]){
 const trace=[],sentinel=Error("HJ sentinel");let balance=balance0;
 const data={bulk:kind==="bulk"?value:1,interval:kind==="interval"?value:1000,cost:3};
 const state=()=>({balance,...data});
 const mark=(name,args=[])=>{trace.push({name,args,state:state()});if(name===fault)throw sentinel;};
 const currency={purchase(cost){assert.equal(this,currency);mark("purchase",[cost]);if(balance<cost)return false;balance-=cost;return true;}};
 const ui={update(){assert.equal(this,ui);mark("update");}};
 const ctx=vm.createContext({player:{auto:{antimatterDims:{all:[data]}}},Currency:{infinityPoints:currency},GameUI:ui,Achievement:id=>({isUnlocked:id===61&&mode==="unlimited",tryUnlock(){mark("achievement",[id]);}}),BreakInfinityUpgrade:{autobuyerSpeed:{isBought:mode==="speedUpgrade"}},STANDARD_DIMENSION_COUNT:8,DC:{}});
 vm.runInContext("Math.clampMax=(a,b)=>Math.min(a,b);Math.clampMin=(a,b)=>Math.max(a,b);\n"+strip(auto)+"\n"+strip(ad)+"\nthis.subject=new AntimatterDimensionAutobuyerState(1);",ctx);
 const before=state();const effectiveBefore=ctx.subject.interval;
 let error=null;try{kind==="bulk"?ctx.subject.upgradeBulk():ctx.subject.upgradeInterval(mode==="free");}catch(e){assert.equal(e,sentinel);error=e.message;}
 const expected=[],exp={...before};let err=null;
 const push=(name,args=[])=>{expected.push({name,args,state:{...exp}});if(name===fault)throw sentinel;};
 const capped=kind==="bulk"?(value>=512||mode==="unlimited"):value<=100;
 try{if(!capped){let allowed=true;if(mode!=="free"){push("purchase",[3]);allowed=exp.balance>=3;if(allowed)exp.balance-=3;}if(allowed){if(kind==="bulk"){exp.bulk=Math.min(value*2,512);exp.cost=Math.ceil(2.4*3);push("achievement",[61]);}else{exp.cost*=2;exp.interval=Math.max(value*0.6,100);push("achievement",[52]);push("achievement",[53]);}push("update");}}}catch(e){assert.equal(e,sentinel);err=e.message;}
 assert.deepEqual(plain(trace),expected);assert.deepEqual(state(),exp);assert.equal(error,err);assert.equal(effectiveBefore,before.interval/(mode==="speedUpgrade"?2:1));assert.equal(ctx.subject.interval,exp.interval/(mode==="speedUpgrade"?2:1));
 cases.push({kind,value,balance0,mode,fault,before,after:state(),effectiveBefore,effectiveAfter:ctx.subject.interval,trace:plain(trace),error});
}
for(const c of cases)console.log("HJ_ISOLATED "+JSON.stringify(c));
console.log("HJ_ISOLATED_PASS "+cases.length);
