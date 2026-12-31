const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const {baseline,reverseK2,blob}=require("./revertir-k2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const port="src/motor/comandos/core/presentation-ports.js",adapter="src/interfaz/proyecciones/core/presentation-adapters.js";
test("K2-01: exact source, port and adapter predecessor blobs",()=>{
 for(const [p,h] of Object.entries(baseline))assert.equal(blob(reverseK2(root,p)),h);
});
test("K2-02: automator and error preserve live receiver, arguments, return and synchronous exception",()=>{
 const c=vm.createContext({});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.p=VisualNotificationPresentation;",c);
 const p=c.p;assert.throws(()=>p.automator("x"),/not registered/);
 assert.throws(()=>p.register({error(){},success(){},reality(){},infinity(){},blackHole(){},strike(){}}),/Invalid/);
 vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);
 const marker={},failure=Error("K2 sentinel"),args=["'x'",7000,undefined],calls=[];
 for(const op of ["automator","error"]){
  const first={[op](...a){assert.equal(this,first);calls.push([op,a]);return marker;}};
  c.GameUI={notify:first};assert.equal(p[op](...args),marker);
  const second={[op](...a){assert.equal(this,second);calls.push([op,a]);throw failure;}};
  c.GameUI={notify:second};assert.throws(()=>p[op]("y"),e=>e===failure);
 }
 assert.deepEqual(calls,[["automator",args],["automator",["y"]],["error",args],["error",["y"]]]);
 assert.throws(()=>p.register({}),/already registered/);
});
