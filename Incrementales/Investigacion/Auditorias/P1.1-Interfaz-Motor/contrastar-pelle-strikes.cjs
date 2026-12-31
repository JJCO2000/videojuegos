const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2],read=p=>fs.readFileSync(path.join(root,"src",p),"utf8"),strip=s=>s.replace(/^import .*;\n/gm,"").replaceAll("export class ","class ").replaceAll("export const ","const ");
const strike=read("sistemas/progresion/niveles/core/celestials/pelle/strikes.js"),base=read("sistemas/progresion/desbloqueos/core/game-mechanics/bit-upgrade-state.js"),catalog=read("datos/dominios/progresion/core/secret-formula/celestials/strikes.js");
assert.equal((strike.match(/VisualNotificationPresentation\.strike\(/g)||[]).length,1);
const cases=[];
for(const id of [1,2,3,4,5])for(const doomed of [false,true])for(const already of [false,true])for(const fault of ["","notice","reset","tab","event"]){
 let bits=(1<<7)|(already?1<<id:0),collapsed=true,resource=123,trace=[];
 const sentinel=Error("G1 sentinel"),state=()=>({bits,collapsed,resource});
 const mark=(stage,args=[])=>{trace.push({stage,args,state:state()});if(stage===fault)throw sentinel;};
 const cell={get progressBits(){return bits},set progressBits(x){bits=x;mark("bit");},collapsed:{get rifts(){return collapsed},set rifts(x){collapsed=x;mark("expand");}}};
 const notify={strike(...a){assert.equal(this,notify);mark("notice",a);}};
 const ctx=vm.createContext({player:{celestials:{pelle:cell}},Pelle:{isDoomed:doomed,resetResourcesForDilation(){mark("reset");resource=0;}},GameUI:{notify},Tab:{celestials:{pelle:{show(){mark("tab");}}}},EventHub:{dispatch(...a){mark("event",a);}},GAME_EVENT:{PELLE_STRIKE_UNLOCKED:"PELLE_STRIKE_UNLOCKED"},domainPresentation:key=>()=>key,GameMechanicState:class{constructor(config){this.config=config;this.id=config.id;}},mapGameDataToObject:(data,fn)=>Object.fromEntries(Object.entries(data).map(([k,v])=>[k,fn(v)]))});
 vm.runInContext(strip(read("motor/comandos/core/presentation-ports.js")),ctx);
 vm.runInContext(strip(read("interfaz/proyecciones/core/presentation-adapters.js")),ctx);
 vm.runInContext(strip(base)+"\n"+strip(catalog)+"\nthis.data=pelleStrikes;",ctx);
 ctx.GameDatabase={celestials:{pelle:{strikes:ctx.data}}};
 vm.runInContext(strip(strike)+"\nthis.strikes=PelleStrikes;",ctx);
 const actor=Object.values(ctx.strikes).find(x=>x.id===id),before=state(),req=actor.requirement,eligible=doomed&&!already;
 assert.equal(actor.canBeUnlocked,eligible);
 let error=null;try{actor.trigger();}catch(e){assert.equal(e,sentinel);error=e.message;}
 const expected=[];let exp={...before};let expectedError=null;
 const push=(stage,args=[])=>{expected.push({stage,args,state:{...exp}});if(stage===fault)throw sentinel;};
 try{if(eligible){exp.bits|=1<<id;push("bit");push("notice",["You encountered a Pelle Strike: "+req]);exp.collapsed=false;push("expand");if(id===5){push("reset");exp.resource=0;}push("tab");push("event",["PELLE_STRIKE_UNLOCKED"]);}}catch(e){assert.equal(e,sentinel);expectedError=e.message;}
 assert.deepEqual(JSON.parse(JSON.stringify(trace)),expected);assert.deepEqual(state(),exp);assert.equal(error,expectedError);
 const first={before,after:state(),trace:[...trace],error};trace=[];actor.trigger();assert.deepEqual(trace,[]);assert.deepEqual(state(),exp);
 cases.push({id,doomed,already,fault,requirement:req,eligible,...first,retry:{after:state(),trace}});
}
for(const c of cases)console.log("G_ISOLATED "+JSON.stringify(c));
console.log("G_ISOLATED_PASS "+cases.length);
