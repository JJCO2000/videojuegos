// C6C.5: execute original RiftState.toggle in VM with all five real keys; synthetic state only.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const source=fs.readFileSync(path.join(root,"src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js"),"utf8");
const code=source.slice(source.indexOf("class RiftState extends GameMechanicState"),source.indexOf("export const PelleRifts ="));
const direct=code.includes("GameUI.notify.error("),routed=code.includes("VisualNotificationPresentation.error(");
assert.notEqual(direct,routed,"exactly one notification route");
const port=fs.readFileSync(path.join(root,"src/motor/comandos/core/presentation-ports.js"),"utf8");
const adapter=fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/presentation-adapters.js"),"utf8");
const keys=["vacuum","decay","chaos","recursion","paradox"];
const message="You can only have 2 rifts active at the same time!";
const count=mask=>keys.filter((_,i)=>mask&(1<<i)).length;
function setup(mask,{fail,absent=false}={}){
 const states=Object.fromEntries(keys.map((key,i)=>[key,{fill:i+17,reducedTo:.8,active:Boolean(mask&(1<<i)),...(key==="decay"?{percentageSpent:.1}:{})}]));
 const player={celestials:{pelle:{rifts:states,progressBits:0}},currency:1234},trace=[];
 const notifier={error(...args){assert.equal(this,notifier);trace.push({args,flags:keys.map(k=>states[k].active)});if(fail)throw fail;return {ignored:true};}};
 const context={GameMechanicState:class{constructor(config){this.config=config;}},player,PelleRifts:{all:[]},...(absent?{}:{GameUI:{notify:notifier}})};
 const sandbox=vm.createContext(context);
 if(routed){
  sandbox.wordShift={wordCycle(){},randomCrossWords(){}};sandbox.zalgo=()=>{};sandbox.FullScreenAnimationHandler={isDisplaying:false,display(){}};
  vm.runInContext(port.replaceAll("export const ","const "),sandbox);
  vm.runInContext(adapter.replace(/^import .*;\n/gm,""),sandbox);
 }
 const Cls=vm.runInContext(code+"\nRiftState",sandbox);
 context.PelleRifts.all=keys.map(key=>new Cls({key,milestones:[]}));
 const snapshot=()=>JSON.stringify(player);
 return {states,player,trace,all:context.PelleRifts.all,snapshot};
}
let matrix=0,rejected=0,activated=0,deactivated=0,aboveLimit=0,exceptions=0,noProvider=0,uiCases=0;
for(let mask=0;mask<32;mask++)for(let i=0;i<5;i++){
 const f=setup(mask),before=f.snapshot(),expected=JSON.parse(before),old=Boolean(mask&(1<<i)),block=!old&&count(mask)===2;
 const out=f.all[i].toggle();assert.equal(out,undefined);
 if(block){rejected++;assert.deepEqual(f.trace,[{args:[message],flags:keys.map((_,j)=>Boolean(mask&(1<<j)))}]);}
 else{expected.celestials.pelle.rifts[keys[i]].active=!old;assert.deepEqual(f.trace,[]);if(old)deactivated++;else{activated++;if(count(mask)>2)aboveLimit++;}}
 assert.equal(f.snapshot(),JSON.stringify(expected));matrix++;
}
for(let i=0;i<5;i++){
 const other=keys.map((_,j)=>j).filter(j=>j!==i),mask=(1<<other[0])|(1<<other[1]),err=Error("N19 sentinel");
 const f=setup(mask,{fail:err}),before=f.snapshot();
 assert.throws(()=>f.all[i].toggle(),e=>e===err);assert.equal(f.snapshot(),before);assert.equal(f.trace.length,1);exceptions++;
 const a=setup(mask,{absent:true}),same=a.snapshot();assert.throws(()=>a.all[i].toggle(),/GameUI/);assert.equal(a.snapshot(),same);noProvider++;
 const b=setup(0,{absent:true});assert.equal(b.all[i].toggle(),undefined);assert.equal(b.states[keys[i]].active,true);noProvider++;
}
const vue=fs.readFileSync(path.join(root,"src/interfaz/componentes/tabs/celestial-pelle/PelleRiftBar.vue"),"utf8");
const method=vue.match(/    toggle\(\) \{[\s\S]*?\n    \},/);assert(method);
const uiToggle=vm.runInNewContext("({"+method[0]+"}).toggle");
for(const isMaxed of [true,false]){const trace=[],rift={toggle(){assert.equal(this,rift);trace.push("delegate");return 123;}};assert.equal(uiToggle.call({isMaxed,rift}),undefined);assert.deepEqual(trace,isMaxed?[]:["delegate"]);uiCases++;}
assert.deepEqual([matrix,rejected,activated,deactivated,aboveLimit,exceptions,noProvider,uiCases],[160,30,50,80,25,5,10,2]);
console.log("N19_ISOLATED",JSON.stringify({cases:matrix+exceptions+noProvider+uiCases,matrix,rejected,activated,deactivated,aboveLimit,exceptions,noProvider,uiCases,failed:0}));
