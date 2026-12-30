const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path"),child=require("node:child_process");
const root=path.resolve(__dirname,"../../..");
const {baseline,reverseEventPresentation}=require("./revertir-eventos-economia.cjs");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js",bootstrap="src/motor/simulacion/merge-globals.js";
function fixture(extra={}){const c=vm.createContext({wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}},...extra});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.eventPort=EventPresentation;",c);return c;}
function register(c){vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);}
test("C5-01: exact predecessor reconstruction, three former GameUI consumers and single registration",()=>{
 assert.equal(baseline.length,5);for(const e of baseline)reverseEventPresentation(root,e.path);
 for(const e of baseline.filter(e=>e.path.endsWith("event-hub.js")||e.path.includes("/game-mechanics/")))assert(!/\bGameUI\b/.test(read(e.path)),e.path);
 assert.equal(read(adapter).split("EventPresentation.register(").length-1,1);
 assert.equal(read(bootstrap).split('import "@/interfaz/proyecciones/core/presentation-adapters.js";').length-1,1);
});
test("C5-02: missing, invalid and duplicate providers rejected; exact argument and return forwarding",()=>{
 const c=fixture(),p=c.eventPort,args=[{}],sentinel={};assert.throws(()=>p.dispatch("event",args),/not registered/);assert.throws(()=>p.requestUpdate(),/not registered/);
 assert.throws(()=>p.register({dispatch(){}}),/Invalid/);p.register({dispatch(event,a){assert.equal(event,"event");assert.equal(a,args);return sentinel;},requestUpdate(){return sentinel;}});
 assert.equal(p.dispatch("event",args),sentinel);assert.equal(p.requestUpdate(),sentinel);assert.throws(()=>p.register({dispatch(){},requestUpdate(){}}),/already registered/);
});
test("C5-03: real adapter resolves GameUI lazily, preserves receiver, argument identity, result and exception",()=>{
 const c=fixture(),p=c.eventPort;register(c);const args=[{}],sentinel={},calls=[];const authority={dispatch(event,a){assert.equal(this,authority);assert.equal(a,args);calls.push(event);return sentinel;},update(){assert.equal(this,authority);throw Error("sentinel");}};c.GameUI=authority;
 assert.equal(p.dispatch("event",args),sentinel);assert.throws(()=>p.requestUpdate(),/sentinel/);assert.deepEqual(calls,["event"]);
 c.GameUI={update:()=>sentinel};assert.equal(p.requestUpdate(),sentinel);
});
