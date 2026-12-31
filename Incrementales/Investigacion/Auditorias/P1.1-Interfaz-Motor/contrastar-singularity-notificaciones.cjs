const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];const src=fs.readFileSync(path.join(root,"src/sistemas/progresion/niveles/core/celestials/laitela/singularity.js"),"utf8");
const anchor="EventHub.logic.on(GAME_EVENT.GAME_LOAD";
assert.equal(src.split(anchor).length,2);
const listeners=src.slice(src.indexOf(anchor));
assert.equal((listeners.match(/VisualNotificationPresentation\.blackHole\(/g)||[]).length,2);
const cases=[];
for(const count of [0,1,2,3,12,1000])for(const fault of [false,true])for(const load of [false,true]){
 let trace=[],handlers={},last=5,value=17,newMilestones=Array.from({length:count},(_,i)=>i+6);
 const sentinel=Error("F1 sentinel"), M={get lastNotified(){return last},set lastNotified(x){trace.push(["write",x]);last=x;},get unnotifiedMilestones(){trace.push(["read",last]);return newMilestones;}};
 const notify={blackHole(...args){assert.equal(this,notify);trace.push(["notice",args,last,value]);if(fault)throw sentinel;}};
 const ctx=vm.createContext({EventHub:{logic:{on(e,cb){handlers[e]=cb;}}},GAME_EVENT:{GAME_LOAD:"load",SINGULARITY_RESET_AFTER:"reset"},SingularityMilestones:M,Currency:{singularities:{get value(){return value;}}},GameUI:{notify},formatInt:n=>String(n)});
 const read=p=>fs.readFileSync(path.join(root,p),"utf8");
 vm.runInContext(read("src/motor/comandos/core/presentation-ports.js").replaceAll("export const ","const "),ctx);
 vm.runInContext(read("src/interfaz/proyecciones/core/presentation-adapters.js").replace(/^import .*;\n/gm,""),ctx);
 vm.runInContext(listeners,ctx);
 let error=null;if(load){handlers.load();assert.equal(last,value);assert.deepEqual(trace,[["write",value]]);trace=[];}
 let before=last;
 try{handlers.reset();}catch(e){assert.equal(e,sentinel);error=e.message;}
 const expected=[["read",before]];
 if(count){expected.push(["notice",[count===1?"You reached a Singularity milestone!":"You reached "+count+" Singularity milestones!"],before,value]);if(!fault)expected.push(["write",value]);}
 assert.deepEqual(JSON.parse(JSON.stringify(trace)),expected);
 assert.equal(error,count&&fault?sentinel.message:null);
 assert.equal(last,count&&!fault?value:before);
 cases.push({count,fault,load,before,after:last,trace,error});
}
for(const c of cases)console.log("F_ISOLATED "+JSON.stringify(c));
console.log("F_ISOLATED_PASS "+cases.length);
