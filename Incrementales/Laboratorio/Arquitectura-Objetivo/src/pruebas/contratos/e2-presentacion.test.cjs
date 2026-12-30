const assert=require("node:assert/strict"),test=require("node:test"),path=require("node:path"),fs=require("node:fs"),vm=require("node:vm");
const {target,port,adapter,baseline,reverseE2,blob}=require("./revertir-e2.cjs");
const root=path.resolve(__dirname,"../../.."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
test("E2-01: exact source, port and adapter predecessor blobs",()=>{for(const [p,hash] of Object.entries(baseline))assert.equal(blob(reverseE2(root,p)),hash);});
test("E2-02: infinity route forwards exact receiver, arguments, return and synchronous exception",()=>{
 const c=vm.createContext({});vm.runInContext(read(port).replaceAll("export const ","const ")+"\nthis.p=VisualNotificationPresentation;",c);
 const p=c.p;assert.throws(()=>p.infinity("x"),/not registered/);assert.throws(()=>p.register({error(){},success(){},reality(){}}),/Invalid/);
 vm.runInContext(read(adapter).replace(/^import .*;\n/gm,""),c);
 const marker={},failure=Error("E2 sentinel"),args=["x",7000,undefined],calls=[];
 const first={infinity(...a){assert.equal(this,first);calls.push(a);return marker;}};c.GameUI={notify:first};assert.equal(p.infinity(...args),marker);
 const second={infinity(...a){assert.equal(this,second);calls.push(a);throw failure;}};c.GameUI={notify:second};assert.throws(()=>p.infinity("y",7000),e=>e===failure);assert.deepEqual(calls,[args,["y",7000]]);
 assert.throws(()=>p.register({error(){},success(){},reality(){},infinity(){}}),/already registered/);
});
