const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const read=p=>fs.readFileSync(path.join(root,"src",p),"utf8");
const ic=read("sistemas/progresion/desbloqueos/core/infinity-challenges.js"),cur=read("sistemas/economia/recursos/core/currency.js"),catalog=read("datos/dominios/progresion/core/secret-formula/challenges/infinity-challenges.js");
const thresholds=[...catalog.matchAll(/unlockAM: DC\.E(\d+)/g)].map(m=>Number(m[1]));assert.equal(thresholds.length,8);
assert.equal((ic.match(/GameUI\.notify\.infinity\(/g)||[]).length,1);
function cut(s,a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j);}
const code=cut(ic,"class InfinityChallengeRewardState","/**\n * @param {number} id")+cut(ic,"export const InfinityChallenges =","\n};").replace("export const","const")+"\n};"+cut(cur,"Currency.antimatter =","  add(amount)").replace("Currency.antimatter =","const money =")+"\n}();";
const num=x=>({n:x,gte(y){return x>=y.n;},lt(y){return x<y.n;},max(y){return num(Math.max(x,y.n));}});
const cases=[];
function run(o){
 const {record=0,value=0,completed=0,achievement=false,doomed=false,keep=false,pelle=0,auto=false,eligible=true,cost=1,fault="",direct=false}=o;
 const bit=1<<3,other=1<<7,st={am:10,i:20,e:record,r:30,p:pelle,mask:bit|other,highlight:true,completed,autoCalls:0};
 const before={...st},trace=[],sentinel=Error("E sentinel");
 const emit=(type,...args)=>{trace.push({type,args,state:{...st}});if(type===fault)throw sentinel;};
 const records={thisInfinity:{},thisEternity:{},thisReality:{}};
 for(const [k,key] of [["thisInfinity","i"],["thisEternity","e"],["thisReality","r"]])Object.defineProperty(records[k],"maxAM",{get:()=>num(st[key]),set:v=>{st[key]=v.n;}});
 const player={records,challenge:{infinity:{completedBits:completed}},celestials:{pelle:{records:{get totalAntimatter(){return num(st.p)},set totalAntimatter(v){st.p=v.n;}}}}};
 Object.defineProperty(player,"antimatter",{get:()=>num(st.am),set:v=>{st.am=v.n;}});
 class GameMechanicState{constructor(config){this.config=config;this.id=config.id;}}
 class DecimalCurrency{}
 const notify={infinity(...a){assert.equal(this,notify);emit("notice",...a);}};
 const ctx=vm.createContext({GameMechanicState,DecimalCurrency,player,InfinityChallenge:{index:{compact:()=>ctx.all}},Achievement:()=>({isUnlocked:achievement}),Pelle:{isDoomed:doomed,cel:player.celestials.pelle},PelleUpgrade:{keepInfinityChallenges:{canBeApplied:keep}},EternityMilestone:{autoIC:{isReached:auto}},GameUI:{notify},TabNotification:{ICUnlock:{clearTrigger(){emit("clear");st.mask&=~bit;st.highlight=false;},tryTrigger(){emit("try");if(eligible){st.mask|=bit;st.highlight=true;}}}},GameCache:{cheapestAntimatterAutobuyer:{value:cost?num(cost):null}},AutobuyerNotificationPresentation:{refresh(){emit("ec03");st.autoCalls++;}}});
 vm.runInContext(cut(ic,"class InfinityChallengeRewardState","/**\n * @param {number} id")+"\nthis.Class=InfinityChallengeState;",ctx);
 ctx.all=thresholds.map((n,i)=>new ctx.Class({id:i+1,unlockAM:num(n),reward:{}}));
 vm.runInContext(code.slice(code.indexOf("const InfinityChallenges ="))+"\nthis.ics=InfinityChallenges;this.money=money;",ctx);
 const unlocked=thresholds.map(n=>record>=n||(achievement&&!doomed)||(keep&&pelle>=n)),exp={...before},expected=[];
 const push=(type,...args)=>{expected.push({type,args,state:{...exp}});if(type===fault)throw sentinel;};let expThrow=false;
 try{
  if(!auto&&unlocked.includes(false)){for(let i=0;i<thresholds.length;i++){if(unlocked[i]||(completed&(1<<(i+1))))continue;if(value<thresholds[i])break;push("clear");exp.mask&=~bit;exp.highlight=false;push("notice","You have unlocked Infinity Challenge "+(i+1),7000);push("try");if(eligible){exp.mask|=bit;exp.highlight=true;}}}
  if(!direct){if(cost&&value>=cost){push("ec03");exp.autoCalls++;}exp.am=value;exp.i=Math.max(exp.i,value);exp.e=Math.max(exp.e,value);exp.r=Math.max(exp.r,value);if(doomed)exp.p=Math.max(exp.p,value);}
 }catch(e){assert.equal(e,sentinel);expThrow=true;}
 let thrown=false;try{if(direct)ctx.ics.notifyICUnlock(num(value));else ctx.money.value=num(value);}catch(e){assert.equal(e,sentinel);thrown=true;}
 assert.equal(thrown,expThrow);assert.deepEqual(st,exp);assert.deepEqual(trace,expected);
 cases.push({opt:o,before,after:st,trace,thrown});
}
for(const record of [0,...thresholds])for(const value of [0,...thresholds])run({record,value});
for(const value of thresholds.flatMap(n=>[n-1,n+1]))run({value});
for(const o of [{value:28000,completed:4|16},{value:28000,auto:true},{value:28000,achievement:true},{value:28000,achievement:true,doomed:true},{value:28000,doomed:true,keep:true,pelle:14000},{value:28000,eligible:false},{value:28000,cost:0},{value:28000,direct:true},{value:28000,direct:true,auto:true},{value:28000,record:28000}])run(o);
for(const fault of ["clear","notice","try","ec03"])for(const direct of [false,true])run({value:14000,fault,direct});
for(const c of cases)console.log("E_ISOLATED "+JSON.stringify(c));
console.log("E_ISOLATED_COUNT "+cases.length);
