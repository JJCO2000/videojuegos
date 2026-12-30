// C6C.4: execute real notify.js in deterministic DOM/timer fixture. No game code altered.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=process.argv[2];assert(root);
const source=fs.readFileSync(path.join(root,"src/interfaz/proyecciones/core/notify.js"),"utf8");
const methods={success:"success",error:"error",info:"info",infinity:"infinity",eternity:"eternity",reality:"reality",automator:"automator",blackHole:"black-hole",strike:"strike"};
function setup(initialized=true){
 let now=0,sequence=0,containerPresent=true,appendFault;
 const children=[],tasks=[],trace=[];
 const denied=new Proxy({}, {get(){throw Error("Domain read forbidden");},set(){throw Error("Domain write forbidden");}});
 const node=()=>{const classes=new Set();return {classes,classList:{add(...names){for(const name of names)classes.add(name);},remove(name){classes.delete(name);}},textContent:"",
  cloneNode(){const child=node();child.classList.add(...classes);return child;},remove(){const i=children.indexOf(this);if(i>=0)children.splice(i,1);trace.push(["remove",now]);}};};
 const container={appendChild(el){if(appendFault)throw appendFault;children.push(el);trace.push(["append",now,el.textContent,[...el.classes]]);}};
 const GameUI={initialized,update(){throw Error("Unexpected update");},dispatch(){throw Error("Unexpected dispatch");}};
 const document={createElement(tag){assert.equal(tag,"div");return node();},getElementById(id){assert.equal(id,"notification-container");trace.push(["lookup",now]);return containerPresent?container:null;}};
 const context={document,GameUI,player:denied,Currency:denied,EventHub:denied,setTimeout(fn,delay,...args){assert.equal(typeof fn,"function");trace.push(["schedule",now,delay]);tasks.push({fn,args,at:now+Number(delay),sequence:sequence++});}};
 const notify=vm.runInNewContext(source.replace("export const notify","const notify")+"\nnotify",context);
 function advance(to){assert(to>=now);while(true){tasks.sort((a,b)=>a.at-b.at||a.sequence-b.sequence);if(!tasks.length||tasks[0].at>to)break;const t=tasks.shift();now=t.at;t.fn(...t.args);}now=to;}
 return {notify,GameUI,children,trace,tasks,advance,hide(){containerPresent=false;},fault(e){appendFault=e;}};
}
const names=Object.keys(methods);let total=0;
const classes=(n,...extra)=>["o-notification","o-notification--"+methods[n],...extra];
for(const name of names)for(const duration of [undefined,0,25,500,2000,7000,10000]){
 const f=setup(),d=duration??2000;
 assert.deepEqual(Object.keys(f.notify),[...names,"showBlackHoles"]);assert.equal(f.notify.showBlackHoles,true);
 assert.equal(f.notify[name]("plain <b> &",duration),undefined);
 assert.equal(f.children.length,1);const el=f.children[0];assert.equal(el.textContent,"plain <b> &");
 assert.deepEqual([...el.classes],classes(name,"a-notification--enter"));
 assert.deepEqual(f.trace.filter(x=>x[0]==="schedule").map(x=>x[2]),[500,d]);
 if(d>500){f.advance(500);assert.deepEqual([...el.classes],classes(name));}
 f.advance(d);assert.deepEqual([...el.classes],classes(name,"a-notification--leave"));
 assert.equal(f.children.length,1);f.advance(d+499);assert.equal(f.children.length,1);f.advance(d+500);assert.equal(f.children.length,0);
 f.advance(d+1000);assert.equal(f.trace.filter(x=>x[0]==="remove").length,1);total++;
}
for(const name of names){
 const f=setup();f.notify[name]("click",10000);const el=f.children[0];f.advance(100);
 assert.equal(el.onclick(),undefined);el.onclick();assert.deepEqual([...el.classes],classes(name,"a-notification--leave"));
 f.advance(599);assert.equal(f.children.length,1);f.advance(600);assert.equal(f.children.length,0);f.advance(20000);
 assert.equal(f.trace.filter(x=>x[0]==="remove").length,1);total++;
}
// Uninitialized notification retries rather than touching DOM; duration begins on actual append.
for(const retries of [1,2,4]){
 const f=setup(false);assert.equal(f.notify.error("delayed",7000),undefined);assert.equal(f.children.length,0);
 for(let i=1;i<retries;i++){f.advance(i*500);assert.equal(f.children.length,0);}
 f.GameUI.initialized=true;f.advance(retries*500);assert.equal(f.children.length,1);
 const el=f.children[0];assert.equal(el.textContent,"delayed");assert.deepEqual([...el.classes],classes("error","a-notification--enter"));
 assert.equal(f.trace.filter(x=>x[0]==="lookup").length,1);
 assert.equal(f.trace.filter(x=>x[0]==="append")[0][1],retries*500);
 f.advance(retries*500+7000);assert.deepEqual([...el.classes],classes("error","a-notification--leave"));f.advance(retries*500+7500);assert.equal(f.children.length,0);total++;
}
{
 const f=setup(false);f.notify.error("same",25);f.notify.error("same",25);f.notify.success("third",500);
 f.GameUI.initialized=true;f.advance(500);assert.deepEqual(f.children.map(x=>x.textContent),["same","same","third"]);
 assert.notEqual(f.children[0],f.children[1]);f.advance(1025);assert.deepEqual(f.children.map(x=>x.textContent),["third"]);f.advance(1500);assert.equal(f.children.length,0);total++;
}
{
 const f=setup();f.hide();assert.throws(()=>f.notify.error("missing"),/appendChild/);assert.equal(f.tasks.length,0);assert.equal(f.children.length,0);total++;
}
{
 const f=setup();const err=Error("append sentinel");f.fault(err);assert.throws(()=>f.notify.success("fault"),e=>e===err);assert.equal(f.tasks.length,0);total++;
}
{
 const f=setup(false);f.notify.error("later");f.hide();f.GameUI.initialized=true;assert.throws(()=>f.advance(500),/appendChild/);assert.equal(f.tasks.length,0);total++;
}
console.log("VISUAL_NOTIFY_ISOLATED",JSON.stringify({cases:total,methods:names.length,durationCases:63,clickCases:9,retryCases:3,duplicateCases:1,faultCases:3,failed:0}));
