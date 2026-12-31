const assert=require("node:assert/strict"),test=require("node:test"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const {baseline,reverseProduction}=require("./revertir-produccion.cjs");
const {reverse7C2}=require("./revertir-7c2.cjs");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
function fixture(){
 const c=vm.createContext({wordShift:{wordCycle(){},randomCrossWords(){}},zalgo(){},FullScreenAnimationHandler:{isDisplaying:false,display(){}}});
 vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.presentation=EventPresentation;",c);return c;
}
function register(c){vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);}
test("C6B-01: exact predecessor blobs; two imports and two update invocations only",()=>{
 assert.equal(baseline.length,2);
 for(const e of baseline){
  reverseProduction(root,e.path);const s=reverse7C2(root,e.path);
  assert.equal(s.split("EventPresentation.requestUpdate();").length-1,1);
  assert.equal(s.split('import { EventPresentation } from "@/motor/comandos/core/presentation-ports.js";').length-1,1);
  assert(!/\bGameUI\b/.test(s));
 }
});
test("C6B-02: existing port resolves live UI receiver synchronously, repeated calls and return identity",()=>{
 const c=fixture(),p=c.presentation,trace=[],sentinel={};register(c);
 const a={update(){assert.equal(this,a);trace.push("old");c.GameUI=b;return sentinel;}},b={update(){assert.equal(this,b);trace.push("new");return sentinel;}};
 c.GameUI=a;assert.equal(p.requestUpdate(),sentinel);assert.equal(p.requestUpdate(),sentinel);assert.deepEqual(trace,["old","new"]);
});
test("C6B-03: missing/incomplete/duplicate registration and exceptions do not silently succeed",()=>{
 const c=fixture(),p=c.presentation;assert.throws(()=>p.requestUpdate(),/not registered/);
 assert.throws(()=>p.register({requestUpdate(){}}),/Invalid/);register(c);
 assert.throws(()=>p.register({requestUpdate(){},dispatch(){}}),/already registered/);
 assert.throws(()=>p.requestUpdate(),/GameUI/);
 const err=Error("sentinel");c.GameUI={update(){throw err;}};assert.throws(()=>p.requestUpdate(),e=>e===err);
});
